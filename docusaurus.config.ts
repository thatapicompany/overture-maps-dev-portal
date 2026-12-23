import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type * as Redocusaurus from 'redocusaurus';

// Holiday hackathon offer: the banner and the pricing note stop showing in
// builds after the code expires (end of 12 January 2027, UTC).
const HOLIDAY_HACK_ENDS = Date.UTC(2027, 0, 13);
const holidayHackOn = Date.now() < HOLIDAY_HACK_ENDS;

const config: Config = {
  title: 'OpenSource Overture Maps API',
  tagline: 'API for the phenomenal Overture Maps Foundation datasets',
  favicon: 'img/favicon.ico',

  // Set the production url of your site here.
  // The site serves on www (apex 308-redirects to www), so canonical URLs,
  // the sitemap and og:url must use www to match the served host — otherwise
  // Google crawls both hosts and splits ranking signals.
  url: 'https://www.overturemapsapi.com',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'thatapicompany', // Usually your GitHub org/user name.
  projectName: 'overture-maps-api', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        gtag: {
          trackingID: 'GTM-5SGMH8HZ',
          anonymizeIP: true,
        },
        docs: {
          sidebarPath: './sidebars.ts',
        },
        sitemap: {
          // Keep thin auto-generated blog archive pages out of the sitemap so
          // crawl budget goes to real content (these were the bulk of the
          // "crawled - currently not indexed" pages in Search Console).
          ignorePatterns: [
            '/blog/tags/**',
            '/blog/authors/**',
            '/blog/archive',
            '/blog/page/**',
            // Old demo path; redirects to /explorer.
            '/demo-map',
          ],
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
    [
      'redocusaurus',
      {
        // Plugin Options for loading OpenAPI files
        specs: [
          // Pass it a path to a local OpenAPI YAML file\
          // You can also pass it a OpenAPI spec URL
          {
            spec: 'openapi/overture-maps-api-openapi.json',
            route: '/reference',
          },
        ],
        // Theme Options for modifying how redoc renders them
        theme: {
          // Change with your site colors
          primaryColor: '#1890ff',
        },
      },
    ] satisfies Redocusaurus.PresetEntry,
  ],
  themes: [
    'docusaurus-theme-redoc',
  ],

  // Markdown copies of the docs, llms-full.txt and openapi.json for AI tools.
  plugins: ['./plugins/llms-txt.js', './plugins/country-list-pages.js', './plugins/chain-list-pages.js'],

  // Remembers the visitor's first source for sign-up attribution.
  clientModules: ['./src/clientModules/firstTouch.ts'],

  themeConfig: {
    ...(holidayHackOn
      ? {
          announcementBar: {
            id: 'holiday-hack-2026',
            content:
              'Holiday hackathon: 25% off Premium or Growth for your first three months with code <strong>HOLIDAYHACK</strong>, until 12 January. <a href="/blog/2026/12/16/holiday-hackathon">Ideas to build</a>',
            backgroundColor: '#1d4ed8',
            textColor: '#ffffff',
            isCloseable: true,
          },
        }
      : {}),
    redoc: {
      tryItOutEnabled: true, // Enables the "Try it out" button
      hideDownloadButton: false, // Optional: show/hide the download button for the spec
      expandResponses: "all", // Optional: expand responses by default
    },
    // Replace with your project's social card
    image: 'img/OvertureMapsAPI.com-Social.png',
    navbar: {
      title: 'Overture Maps API',
      logo: {
        alt: 'ThatAPICompany Logo',
        src: 'img/api-sq.png',
      },
      items: [
        {to: '/explorer', label: 'Explorer', position: 'left'},
        {
          to: '/docs/category/guides',
          label: 'Guides',
          position: 'left',
          activeBaseRegex: '^/docs/(category/guides|guides/)',
        },
        {
          to: '/docs/intro',
          label: 'Docs',
          position: 'left',
          // Every docs page except the guides, which have their own item.
          activeBaseRegex: '^/docs/(?!category/guides|guides/)',
        },
        {href: '/reference', label: 'API Reference', position: 'left'},
        {
          type: 'dropdown',
          label: 'Use cases',
          position: 'left',
          items: [
            {to: '/building-footprints-api', label: 'Look up a property'},
            {to: '/roof-area-api', label: 'Roofing: roof area'},
            {to: '/solar-building-data-api', label: 'Solar: roof size and panels'},
            {to: '/poi-data-api', label: 'Places in your product'},
            {to: '/google-places-api-alternative', label: 'Google Places alternative'},
            {to: '/business-listings-api', label: 'Business lists'},
            {to: '/lists/chains', label: 'US chain store lists'},
          ],
        },
        {to: '/pricing', label: 'Pricing', position: 'left'},
        {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://discord.com/invite/SRaRFcQ7Yw',
          position: 'right',
          className: 'navbar-icon-link navbar-icon-link--discord',
          'aria-label': 'Discord community',
          html: '<span class="navbar-icon-link__label">Discord</span>',
        },
        {
          href: 'https://github.com/thatapicompany/overture-maps-api',
          position: 'right',
          className: 'navbar-icon-link navbar-icon-link--github',
          'aria-label': 'API source code on GitHub',
          html: '<span class="navbar-icon-link__label">GitHub</span>',
        },
        {
          href: 'https://app.overturemapsapi.com',
          label: 'Sign in',
          position: 'right',
          className: 'navbar-signin',
        },
        {
          href: 'https://app.overturemapsapi.com',
          label: 'Get API key',
          position: 'right',
          className: 'button button--primary navbar-cta',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Intro Guide',
              to: '/docs/intro',
            },
            {
              label: 'Guides',
              to: '/docs/category/guides',
            },
          ],
        },
        {
          title: 'Use cases',
          items: [
            {label: 'Look up a property', to: '/building-footprints-api'},
            {label: 'Roofing', to: '/roof-area-api'},
            {label: 'Solar', to: '/solar-building-data-api'},
            {label: 'Places in your product', to: '/poi-data-api'},
            {label: 'Google Places alternative', to: '/google-places-api-alternative'},
            {label: 'Business lists', to: '/business-listings-api'},
            {label: 'US chain store lists', to: '/lists/chains'},
            {label: 'Use with AI tools', to: '/docs/use-with-ai-tools'},
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Discord',
              href: 'https://discord.com/invite/SRaRFcQ7Yw',
            },
            {
              label: 'Overture Maps Foundation',
              href: 'https://overturemaps.org/',
            },
            {
              label: 'Overture Maps Foundation Docs',
              href: 'https://docs.overturemaps.org/',
            },
            {
              label: 'ThatAPICompany',
              href: 'https://thatapicompany.com/api-services/',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Sign in',
              href: 'https://app.overturemapsapi.com',
            },
            {
              label: 'Pricing',
              to: '/pricing',
            },
            {
              label: 'Blog',
              to: '/blog',
            },
            {
              label: 'Contact',
              to: '/contact',
            },
            {
              label: 'Demo',
              href: 'https://demo.overturemapsapi.com',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/thatapicompany/overture-maps-api',
            },
          ],
        },
        {
          title: 'Legal',
          items: [
            {
              label: 'Terms and Data Licence',
              to: '/terms',
            },
            {
              label: 'Privacy Policy',
              to: '/privacy-policy',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} ThatAPICompany. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
