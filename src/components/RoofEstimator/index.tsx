import {useId, useState} from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';

import SAMPLES from './samples.json';
import styles from './styles.module.css';

const API = 'https://api.overturemapsapi.com/buildings';
const APP_URL = 'https://app.overturemapsapi.com';

type Ring = number[][];
type Building = {
  name: string;
  lat: number;
  lng: number;
  sqft: number;
  m2: number;
  height: number | null;
  floors: number | null;
  rings: Ring[];
  note?: string;
  pitch?: number;
};
type Feature = {
  geometry: {type: 'Polygon'; coordinates: Ring[]} | {type: 'MultiPolygon'; coordinates: Ring[][]};
  properties: {
    names?: {primary?: string} | null;
    height?: number | null;
    num_floors?: number | null;
    ext_footprint_area_sqft: number | null;
    ext_footprint_area_m2: number | null;
  };
};

const PITCHES = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
const number = (n: number) => new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(n);

// Metres east and north of a point, close enough at the size of a building.
const toMetres = (ring: Ring, lat: number, lng: number) => {
  const east = 111_320 * Math.cos((lat * Math.PI) / 180);
  return ring.map(([x, y]) => [(x - lng) * east, (y - lat) * 110_574]);
};

const contains = (ring: Ring) => {
  let inside = false;
  for (let i = 1; i < ring.length; i++) {
    const [x1, y1] = ring[i - 1];
    const [x2, y2] = ring[i];
    if (y1 > 0 !== y2 > 0 && 0 < ((x2 - x1) * -y1) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
};

const distance = (ring: Ring) => {
  let best = Infinity;
  for (let i = 1; i < ring.length; i++) {
    const [x1, y1] = ring[i - 1];
    const dx = ring[i][0] - x1;
    const dy = ring[i][1] - y1;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / length)) : 0;
    best = Math.min(best, Math.hypot(x1 + t * dx, y1 + t * dy));
  }
  return best;
};

// The building that contains the point, or the nearest within 25 metres. A
// second, wider request covers buildings too big to fit in the first circle.
async function findBuilding(lat: number, lng: number): Promise<Building | null> {
  let nearest: {building: Building; metres: number} | null = null;
  for (const radius of [150, 500]) {
    const url = new URL(API);
    url.search = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      radius: String(radius),
      limit: '100',
      format: 'geojson',
      includes: 'names,height,num_floors,ext_footprint_area_sqft,ext_footprint_area_m2',
    }).toString();
    const response = await fetch(url, {headers: {'x-api-key': 'DEMO-API-KEY'}});
    if (response.status === 429) throw new Error('The demo is busy. Try again in a minute.');
    if (!response.ok) throw new Error('outside');
    const {features} = (await response.json()) as {features: Feature[]};
    for (const {geometry, properties} of features) {
      if (!properties.ext_footprint_area_sqft || !properties.ext_footprint_area_m2) continue;
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      for (const rings of polygons) {
        const [outer, ...holes] = rings.map((ring) => toMetres(ring, lat, lng));
        const building: Building = {
          name: properties.names?.primary ?? 'Building at your point',
          lat,
          lng,
          sqft: properties.ext_footprint_area_sqft,
          m2: properties.ext_footprint_area_m2,
          height: properties.height ?? null,
          floors: properties.num_floors ?? null,
          rings,
        };
        if (contains(outer) && !holes.some(contains)) return building;
        const metres = distance(outer);
        if (metres <= 25 && (!nearest || metres < nearest.metres)) nearest = {building, metres};
      }
    }
  }
  return nearest
    ? {...nearest.building, note: `Your point is ${Math.round(nearest.metres)} m outside this building, the nearest one.`}
    : null;
}

function Outline({building}: {building: Building}) {
  const rings = building.rings.map((ring) => toMetres(ring, building.lat, building.lng));
  const xs = rings[0].map(([x]) => x);
  const ys = rings[0].map(([, y]) => -y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
  const pad = Math.max(width, height) * 0.08;
  const path = rings.map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(2)} ${(-y).toFixed(2)}`).join('L')}Z`).join('');
  return (
    <svg
      className={styles.outline}
      viewBox={`${left - pad} ${top - pad} ${width + pad * 2} ${height + pad * 2}`}
      role="img"
      aria-label={`Outline of ${building.name} seen from above`}>
      <path d={path} fillRule="evenodd" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Footprint area from the API, then the arithmetic a roofer or a solar
 * installer does with it. The samples are saved responses, so the page makes
 * no request until someone looks up a point of their own.
 */
export default function RoofEstimator({trade}: {trade: 'roofing' | 'solar'}): JSX.Element {
  const id = useId();
  const samples = SAMPLES as Building[];
  const [building, setBuilding] = useState<Building>(samples[0]);
  const [point, setPoint] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading'>('idle');
  const [problem, setProblem] = useState<React.ReactNode>(null);
  const [pitch, setPitch] = useState(6);
  const [waste, setWaste] = useState(10);
  const [share, setShare] = useState(50);
  const [watts, setWatts] = useState(430);
  const [panel, setPanel] = useState(21);

  const factor = Math.sqrt(pitch * pitch + 144) / 12;
  const roof = building.sqft * factor;
  const squares = (roof * (1 + waste / 100)) / 100;
  const panels = panel > 0 ? Math.floor((roof * share) / 100 / panel) : 0;

  const lookUp = async (event: React.FormEvent) => {
    event.preventDefault();
    const match = point.trim().match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
    const [lat, lng] = match ? [Number(match[1]), Number(match[2])] : [NaN, NaN];
    if (!match || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setProblem('Enter a latitude and longitude, such as 40.6730, -73.9846.');
      return;
    }
    setProblem(null);
    setStatus('loading');
    try {
      const found = await findBuilding(lat, lng);
      if (found) setBuilding(found);
      else setProblem('There is no building within 25 metres of that point.');
    } catch (error) {
      setProblem(
        error instanceof Error && error.message.startsWith('The demo is busy') ? (
          error.message
        ) : (
          <>
            This demo works within 10 km of central New York, London, Paris and Bondi Beach.{' '}
            <Link href={APP_URL}>Get a free key</Link> to look up buildings anywhere.
          </>
        ),
      );
    } finally {
      setStatus('idle');
    }
  };

  const field = (label: string, value: number, set: (n: number) => void, max: number, unit: string) => (
    <label>
      {label}
      <span className={styles.unit}>
        <input
          type="number"
          min={0}
          max={max}
          value={value}
          onChange={(e) => set(Math.max(0, Math.min(max, Number(e.target.value))))}
        />
        {unit}
      </span>
    </label>
  );

  return (
    <section className={styles.estimator} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{trade === 'roofing' ? 'Try it: roofing squares from a point' : 'Try it: panels from a point'}</h2>
      <div className={styles.samples} role="group" aria-label="Example buildings">
        {samples.map((sample) => (
          <button
            key={sample.name}
            type="button"
            aria-pressed={building.name === sample.name}
            className={clsx(styles.sample, building.name === sample.name && styles.sampleActive)}
            onClick={() => {
              setBuilding(sample);
              setPitch(sample.pitch ?? 6);
              setProblem(null);
            }}>
            {sample.name}
          </button>
        ))}
      </div>
      <form className={styles.lookup} onSubmit={lookUp}>
        <label htmlFor={`${id}-point`}>Or your own point in New York, London, Paris or Bondi Beach</label>
        <div>
          <input
            id={`${id}-point`}
            value={point}
            onChange={(e) => setPoint(e.target.value)}
            placeholder="latitude, longitude"
            autoComplete="off"
          />
          <button type="submit" className="button button--primary" disabled={status === 'loading'}>
            {status === 'loading' ? (
              <>
                <span className={styles.spinner} aria-hidden="true" /> Looking
              </>
            ) : (
              'Look up'
            )}
          </button>
        </div>
      </form>
      {problem && (
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      )}

      <div className={clsx(styles.result, status === 'loading' && styles.busy)} aria-busy={status === 'loading'}>
        <figure>
          <Outline building={building} />
          <figcaption>
            {building.name}. Footprint from the API. © OpenStreetMap contributors, Overture Maps Foundation
          </figcaption>
        </figure>
        <div>
          <p className={styles.stage}>From the API</p>
          <dl>
            <div>
              <dt>Footprint</dt>
              <dd>
                {number(building.sqft)} sq ft <small>({number(building.m2)} m²)</small>
              </dd>
            </div>
            <div>
              <dt>Height</dt>
              <dd>{building.height ? `${number(building.height * 3.28084)} ft` : 'Not recorded'}</dd>
            </div>
          </dl>
          {building.note && <p className={styles.note}>{building.note}</p>}

          <p className={styles.stage}>From you</p>
          <div className={styles.inputs}>
            <label>
              Roof pitch
              <select value={pitch} onChange={(e) => setPitch(Number(e.target.value))}>
                {PITCHES.map((p) => (
                  <option key={p} value={p}>
                    {p === 0 ? 'Flat' : `${p}/12`}
                  </option>
                ))}
              </select>
            </label>
            {trade === 'roofing' ? (
              field('Waste', waste, setWaste, 50, '%')
            ) : (
              <>
                {field('Roof you can use', share, setShare, 100, '%')}
                {field('Panel', watts, setWatts, 1000, 'W')}
                {field('Panel size', panel, setPanel, 60, 'sq ft')}
              </>
            )}
          </div>

          <p className={styles.stage}>Estimate</p>
          <dl aria-live="polite">
            <div>
              <dt>Roof area</dt>
              <dd>{number(roof)} sq ft</dd>
            </div>
            {trade === 'roofing' ? (
              <div className={styles.headline}>
                <dt>Squares, with waste</dt>
                <dd>{squares.toFixed(1)}</dd>
              </div>
            ) : (
              <>
                <div>
                  <dt>Panels that fit</dt>
                  <dd>{number(panels)}</dd>
                </div>
                <div className={styles.headline}>
                  <dt>System size</dt>
                  <dd>{((panels * watts) / 1000).toFixed(1)} kW</dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </div>
      <p className={styles.note}>
        {trade === 'roofing'
          ? 'Roof area is the footprint times the pitch factor. A square is 100 sq ft. This is a figure to start a quote from, not to order materials by: measure before you buy.'
          : 'Roof area is the footprint times the pitch factor. Half the roof is a starting point for a simple gable with one good side. Shading, setbacks and obstructions bring it down.'}
      </p>
    </section>
  );
}
