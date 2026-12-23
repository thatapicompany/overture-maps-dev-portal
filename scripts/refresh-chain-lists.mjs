// Takes the catalogue of chain lists on sale from the account app and saves it
// for the site's build. Refuses one that looks broken: the pages would vanish.
//   node scripts/refresh-chain-lists.mjs
import fs from 'node:fs';

const URL_ = process.env.CHAIN_CATALOGUE_URL ?? 'https://app.overturemapsapi.com/lists/catalogue.json';
const FILE = 'src/data/chain-lists.json';

const response = await fetch(URL_);
if (!response.ok) throw new Error(`${URL_} answered ${response.status}`);
const next = await response.json();
const now = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const chains = next.chains ?? [];
if (chains.length < now.chains.length * 0.8) throw new Error(`Only ${chains.length} chains, against ${now.chains.length} now. Not saving.`);
const wrong = chains.filter((c) => !/^[a-z0-9-]+$/.test(c.slug) || !c.name || !(c.stores > 0) || !c.states?.length || !c.preview?.length || !c.checked);
if (wrong.length) throw new Error(`Incomplete chains: ${wrong.map((c) => c.slug).join(', ')}`);

const old = new Map(now.chains.map((c) => [c.slug, c.stores]));
for (const c of chains) if (old.get(c.slug) !== c.stores) console.log(`${c.slug}: ${old.get(c.slug) ?? 'new'} -> ${c.stores}`);
for (const slug of old.keys()) if (!chains.some((c) => c.slug === slug)) console.log(`${slug}: no longer on sale`);
fs.writeFileSync(FILE, `${JSON.stringify({ chains }, null, 1)}\n`);
