// One page per business list and country, /lists/<list>/<country>, from
// src/data/country-lists.json. The page component reads the same data.
const data = require('../src/data/country-lists.json');

module.exports = function countryListPages() {
  return {
    name: 'country-list-pages',
    async contentLoaded({ actions }) {
      for (const [list, rows] of Object.entries(data)) {
        for (const row of rows) {
          actions.addRoute({
            path: `/lists/${list}/${row.slug}`,
            component: '@site/src/components/CountryListPage',
            exact: true,
            props: { list, country: row.country },
          });
        }
      }
    },
  };
};
