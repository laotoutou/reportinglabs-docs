import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

// Common blocks reused across per-language sidebars. Features / Reference / CI /
// Compare describe the report itself — they are language-agnostic, so every
// language sidebar shows the same set.
const commonAfterGetStarted = [
  {
    type: 'category' as const,
    label: 'Features',
    collapsed: false,
    items: [
      'features/overview',
      'features/report-tour',
      'features/meta',
      'features/meta-comments',
      'features/failure-clusters',
      'features/bug-report',
      'features/history-trend',
      'features/run-again',
      'features/browser-and-video',
      'features/sharding',
      'features/graphs',
      'features/pdf-export',
      'features/plain-language-errors',
    ],
  },
  {
    type: 'category' as const,
    label: 'Reference',
    items: ['reference/options', 'reference/api'],
  },
  {
    type: 'category' as const,
    label: 'CI recipes',
    items: ['ci/github-actions', 'ci/jenkins', 'ci/gitlab', 'ci/azure-pipelines'],
  },
  {
    type: 'category' as const,
    label: 'Compare',
    items: ['compare/allure-playwright'],
  },
  {
    type: 'category' as const,
    label: 'About',
    items: ['intro', 'release-notes', 'security-privacy'],
  },
];

// Each language sidebar starts with its OWN Get started page so the navbar's
// docSidebar entries resolve to distinct URLs and switching between tabs
// actually navigates. intro is shared under 'About' at the bottom of every
// sidebar so it's still reachable, and the homepage links to it too.
const sidebars: SidebarsConfig = {
  nodejs: [
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      items: ['get-started/nodejs', 'get-started/webdriverio', 'get-started/cypress'],
    },
    ...commonAfterGetStarted,
  ],
  java: [
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      items: [
        'get-started/java',
        'get-started/java/playwright',
        'get-started/java/selenium',
        'get-started/java/rest-assured',
        'get-started/java/cucumber',
        'get-started/java/other-tools',
      ],
    },
    {
      type: 'category',
      label: 'Java guides',
      collapsed: false,
      items: [
        'get-started/java/annotations',
        'get-started/java/data-driven',
        'get-started/java/configuration',
      ],
    },
    ...commonAfterGetStarted,
  ],
  python: [
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      items: [
        'get-started/python',
        'get-started/python/pytest',
        'get-started/python/playwright',
        'get-started/python/selenium',
        'get-started/python/robot',
        'get-started/python/behave',
      ],
    },
    {
      type: 'category',
      label: 'Python guides',
      collapsed: false,
      items: ['get-started/python/configuration'],
    },
    ...commonAfterGetStarted,
  ],
};

export default sidebars;
