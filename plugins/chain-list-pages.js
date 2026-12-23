// The chain lists: an index at /lists/chains and one page per chain, from
// src/data/chain-lists.json. That file is refreshed each month by the
// "Refresh chain lists" workflow. Each page gets only its own chain's data.
const data = require('../src/data/chain-lists.json');
const kinds = require('../src/data/chain-kinds.json');
const logos = require('../src/data/chain-logos.json');

/** What other pages need to name and link a chain. */
const brief = (chain) => ({
  slug: chain.slug,
  name: chain.name,
  stores: chain.stores,
  group: kinds[chain.slug] ? kinds[chain.slug].group : 'Shops',
  logo: logos[chain.slug] ? logos[chain.slug].file : null,
});

module.exports = function chainListPages() {
  return {
    name: 'chain-list-pages',
    async contentLoaded({ actions }) {
      const chains = [...data.chains].sort((a, b) => b.stores - a.stores).map(brief);
      const all = await actions.createData('chains.json', JSON.stringify(chains));
      actions.addRoute({
        path: '/lists/chains',
        component: '@site/src/components/ChainListPage/ChainIndex',
        exact: true,
        modules: { chains: all },
      });
      for (const chain of data.chains) {
        const { group } = brief(chain);
        // Others of the same kind first, then the largest of the rest.
        const others = chains.filter((c) => c.slug !== chain.slug);
        const more = [...others.filter((c) => c.group === group), ...others.filter((c) => c.group !== group)].slice(0, 12);
        const own = await actions.createData(
          `chain-${chain.slug}.json`,
          JSON.stringify({ ...chain, logo: brief(chain).logo, what: 'stores', ...kinds[chain.slug], more }),
        );
        actions.addRoute({
          path: `/lists/chains/${chain.slug}`,
          component: '@site/src/components/ChainListPage',
          exact: true,
          modules: { chain: own },
        });
      }
    },
  };
};
