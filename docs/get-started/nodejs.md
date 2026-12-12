---
title: Node.js — JavaScript & TypeScript
sidebar_label: Playwright
sidebar_position: 1
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Get started: Node.js — JavaScript & TypeScript

reportingLabs ships one npm package that works with **both plain JavaScript and TypeScript Playwright projects** on Node.js. Same install, same reporter entry, same helpers. Every code snippet on this page shows the TypeScript form and the JavaScript form side by side — pick the tab that matches your project.

Two commands to install, one line in your Playwright config, done.

## Step 1. Install

```bash
npm i -D reporting-labs@latest
npx reporting-labs init
```

`init` writes a `reporting-labs.config.ts` (or `reporting-labs.config.js` if your project is plain JS) with every option commented out.

Works with Playwright 1.40 and later, tested up to 1.64. On Playwright 1.63 and later, Playwright keeps a step's target
apart from its title; the report puts it back next to the action, as before: `Click getByRole('button', { name: 'Sign in' })`,
`Navigate /login`, `POST /api/login`. A `test.step()` with `subtitle` and `params` shows them too:
`Open product · SKU 42 (id: 42, currency: USD)`. This needs npm `reporting-labs` 0.6.20+.

## Step 2. Add the reporter to your Playwright config

Open your Playwright config and add the reporter.

<Tabs groupId="js-ts">
<TabItem value="ts" label="TypeScript" default>

```ts title="playwright.config.ts"
import { defineConfig } from '@playwright/test';
import reportingLabs from './reporting-labs.config';

export default defineConfig({
  reporter: [
    ['list'],
    ['reporting-labs', reportingLabs],
  ],
});
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js title="playwright.config.js"
const { defineConfig } = require('@playwright/test');
const reportingLabs = require('./reporting-labs.config');

module.exports = defineConfig({
  reporter: [
    ['list'],
    ['reporting-labs', reportingLabs],
  ],
});
```

</TabItem>
</Tabs>

That is the whole setup.

## Step 3. Run and open the report

```bash
npx playwright test
open reporting-labs/index.html    # macOS
# xdg-open reporting-labs/index.html   # Linux
# start   reporting-labs\index.html    # Windows
```

The report is one self-contained HTML file. No server, no login, no expiry. You can email it, attach it to a Jira ticket, or drop it in Slack.

![Overview tab of the report](/img/screenshots/01-overview-light.png)

## Compare local and remote Chrome in one report

Run the same smoke tests as separate Playwright projects when you want to see whether a failure also occurs in a remotely hosted browser. The project names distinguish the results in **Graphs → Outcomes by project**.

```ts title="playwright.config.ts"
import { defineConfig } from '@playwright/test';

export default defineConfig({
  reporter: [
    ['list'],
    ['reporting-labs', { open: 'never' }],
  ],
  projects: [{ name: 'local-chrome' }, { name: 'remote-chrome' }],
});
```

For a dedicated Chromium instance with a browser-level CDP endpoint, use a worker fixture. Playwright's built-in `page` fixture still creates a fresh test context in either project.

```ts title="tests/browser-project.ts"
import { chromium, test as base, expect } from '@playwright/test';

export const test = base.extend({
  browser: [async ({}, use, workerInfo) => {
    const remote = workerInfo.project.name === 'remote-chrome';
    const endpoint = process.env.CHROMIUM_CDP_ENDPOINT;
    if (remote && !endpoint) throw new Error('Set CHROMIUM_CDP_ENDPOINT for remote-chrome');

    const browser = remote
      ? await chromium.connectOverCDP(endpoint!, { timeout: 15_000 }).catch(() => {
          throw new Error('Could not attach to remote Chromium. Check the endpoint and browser status.');
        })
      : await chromium.launch({ channel: 'chrome' });

    try {
      await use(browser);
    } finally {
      await browser.close();
    }
  }, { scope: 'worker' }],
});

export { expect };
```

Import `test` and `expect` from `./browser-project` in the smoke tests. Install Chrome wherever you run the local project. Set `CHROMIUM_CDP_ENDPOINT` as a CI secret before running `npx playwright test` to compare both projects. Run `npx playwright test --project=local-chrome` for the local result alone.

Use a browser reserved for this test job. The fixture attaches over CDP and releases the connection at worker teardown. Browser provisioning and shutdown remain with the operator. A remote Chromium instance can be self-hosted or provided by a service that supplies a browser-level CDP URL, such as the [Cloudbrowser virtual browser](https://cloudbrowser.tv/virtual-browser#virtual-browser-automation). Keep the endpoint out of reporter metadata and test attachments, and check screenshots and traces before sharing a report.

## Step 4. Tag your tests (optional)

Three tiny helpers add the details the report needs. Import them from `reporting-labs`.

<Tabs groupId="js-ts">
<TabItem value="ts" label="TypeScript" default>

```ts title="tests/checkout.spec.ts"
import { test, expect } from '@playwright/test';
import { meta, log, testData } from 'reporting-labs';

test('places an order with a saved card', async ({ page }) => {
  meta({
    priority: 'P0',
    owner: 'naveen',
    feature: 'checkout',
    story: 'SHOP-231',
  });

  await testData({ user: 'demo@shop.io', card: '4242…', total: 99 }, 'Cart');
  await log('opening checkout');

  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Thank you')).toBeVisible();
});
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js title="tests/checkout.spec.js"
const { test, expect } = require('@playwright/test');
const { meta, log, testData } = require('reporting-labs');

test('places an order with a saved card', async ({ page }) => {
  meta({
    priority: 'P0',
    owner: 'naveen',
    feature: 'checkout',
    story: 'SHOP-231',
  });

  await testData({ user: 'demo@shop.io', card: '4242…', total: 99 }, 'Cart');
  await log('opening checkout');

  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Thank you')).toBeVisible();
});
```

</TabItem>
</Tabs>

- **`meta({ ... })`** — sets priority, owner, feature and any custom keys. The report uses these for filters, the Owner leaderboard and the Failure by owner chart.
- **`log('opening checkout')`** — a step message shown inline in the test detail view.
- **`testData({ user, card, total }, 'Cart')`** — pinned JSON block, sensitive values masked automatically.

All three are optional. A test with no `meta()` still shows up — the report just cannot rank it by priority.

### Or write meta as a comment

Full rules, every framework and the editor snippets: [Meta from comments](../features/meta-comments.md).

`meta()` stays the main way. If your team prefers not to add calls to the tests, put the same values in a comment right above the test (or above `test.describe`, for every test inside it):

```ts
/**
 * Places an order with a saved card.
 * @priority P0  @owner naveen  @feature checkout  @story SHOP-231
 * @smoke
 */
test('places an order with a saved card', async ({ page }) => {
  // no meta() call needed
});
```

`@key value` pairs become meta and a line of bare `@words` becomes tags (`@P0` and `@critical` still set priority and severity); a mention inside a sentence ("reported by @naveen") is ignored. If a test has both, `meta()` wins. Only a comment that touches the test line counts, so a file header separated by a blank line is ignored; JSDoc tags like `@param` are ignored too. Turn it off with `commentMeta: false`.

**Type it once, not every time.** `npx reporting-labs init` (or `npx reporting-labs snippets` in an existing project) adds VS Code snippets to `.vscode/`:

| Type | Then Tab | You get |
|---|---|---|
| `rlmeta` | the comment | `/** @priority P0 @owner name @feature area @story SHOP-123 */`, priority as a dropdown |
| `rltest` | comment + test | the comment and an empty `test('...', async ({ page }) => {})` |
| `rlit` | comment + `it()` | the same for WebdriverIO / Mocha |
| `rldescribe` | describe + comment | meta for every test inside |

Tab moves from field to field. Commit `.vscode/reporting-labs.code-snippets` and the whole team gets them. Step-by-step for VS Code, IntelliJ / WebStorm and Eclipse, and what to check when a snippet doesn't show up: [Install the editor snippets](../features/meta-comments.md#install-the-editor-snippets).

## Step 5. Auto-capture API calls (already on)

The config file that `init` created starts with this import, so API capture is already on.
If you did not use `init`, add it to the top of your Playwright config:

<Tabs groupId="js-ts">
<TabItem value="ts" label="TypeScript" default>

```ts title="playwright.config.ts"
import 'reporting-labs/auto';
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js title="playwright.config.js"
require('reporting-labs/auto');
```

</TabItem>
</Tabs>

Every `request.get / post / put / delete / ...` call your tests make is recorded automatically — method, URL, status, response body, timing. Nothing else to change.

![API tab with captured requests](/img/screenshots/05-api-light.png)

## Playwright BDD (Cucumber feature files) {#playwright-bdd}

[playwright-bdd](https://github.com/vitalets/playwright-bdd) runs `.feature` files on the Playwright test runner, so your
`playwright.config.ts`, fixtures, projects, retries and sharding all stay. Add the reporter as in Step 2; nothing else to
set up. Needs npm `reporting-labs` 0.6.20+.

```ts title="playwright.config.ts"
import 'reporting-labs/auto';
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({ features: 'features/**/*.feature', steps: 'steps/**/*.ts' });

export default defineConfig({
  testDir,
  reporter: [['list'], ['reporting-labs', { title: 'Checkout regression' }]],
});
```

```bash
npx bddgen && npx playwright test
```

Each scenario is a report row:

- **Where it is:** at its line in the `.feature` file (not the generated `.features-gen` spec), under its Feature and Rule, with a Scenario badge. Editor links and history follow the feature file.
- **Steps:** Given / When / Then with the Playwright calls each one made. Background steps sit next to the scenario's own, and the steps a failure left unrun are greyed out ("not run").
- **Scenario Outline:** each row named after its values, e.g. `Sign in as meera (meera, ****, Hello meera)`, with the row as an **Examples** table. Data tables and doc strings show as test data. A password column is masked.
- **Tags:** `@P0` to `@P4` set the priority, `@blocker` / `@critical` / `@major` / `@minor` / `@trivial` the severity, `@owner:asha`, `@story:SHOP-12`, `@feature:checkout` (any meta key) the meta. Any other tag is a tag you can filter on. Feature and Rule tags count for every scenario under them.
- **Errors:** the line in your step definition, or the step in the feature file. A step with no definition (`Missing step`) is explained as "Step not defined", one matched twice as "Step defined twice".

![A failed playwright-bdd scenario: Gherkin steps, the failing step and the error in plain words](/img/screenshots/pw-bdd-light.png)

![A Scenario Outline row with its Examples table, the password masked](/img/screenshots/pw-bdd-outline-light.png)

playwright-bdd 8 and 9 give all of the above. With playwright-bdd 7, the scenario's location, Feature / Rule and Outline
rows are right; data tables, doc strings and the steps left unrun need 8+.

A runnable example (two feature files, a Background, an Outline, Rules, a data table, a doc string, a step with no
definition): [`examples-playwright-bdd/`](https://github.com/naveenautomationlabs/reporting-labs/tree/main/examples-playwright-bdd).

## JavaScript vs TypeScript — anything different?

Nothing that changes what you write against the reporter.

|  | TypeScript | JavaScript |
|---|---|---|
| Install command | `npm i -D reporting-labs@latest` | `npm i -D reporting-labs@latest` |
| Config filename | `playwright.config.ts` | `playwright.config.js` |
| Reporter config | `reporting-labs.config.ts` | `reporting-labs.config.js` |
| Import style | `import { meta } from 'reporting-labs'` | `const { meta } = require('reporting-labs')` |
| Auto-capture | `import 'reporting-labs/auto'` | `require('reporting-labs/auto')` |
| Type hints for options | ✅ shipped as `.d.ts` | – (still works, just no autocomplete) |
| ESM projects (`"type": "module"`) | ✅ | ✅ (use `import` in `.mjs` too) |
| Runtime helpers (`meta`, `log`, `testData`, `api`) | Same signature | Same signature |
| Report output | Identical HTML | Identical HTML |

The package ships both compiled JavaScript (`dist/*.js`, CommonJS) and TypeScript declarations (`dist/*.d.ts`). Node picks the JavaScript at runtime; your editor uses the declarations when writing TypeScript.

## What you get out of the box

Open the report and click through the top tabs.

### Overview

Header shows the run: build, environment, worker count, wall-clock time, plus a **Needs attention** list ranked by priority.

![Overview tab](/img/screenshots/01-overview-light.png)

### Tests

Every test as a row. Filter by outcome, priority, owner, feature or free text. Click any row to open the full detail.

![Tests list with filters](/img/screenshots/02-tests-light.png)

### Test detail

Click a row and you see the whole story — logs, pinned data, API calls, steps with timings, screenshots, video and trace attachments.

![Test detail with logs, data and API calls](/img/screenshots/03-test-detail-light.png)

### Failures

Similar errors are clustered. Thirty red tests that share one selector read as one problem.

![Failures grouped by root cause](/img/screenshots/04-failures-light.png)

### Graphs

Up to six charts on one tab: outcomes by priority, outcomes by project (browser), failure categories, duration distribution, pass-rate trend, and the owner leaderboard.

![Graphs tab](/img/screenshots/06-graphs-light.png)

### Timeline

A Gantt-style view of what every worker was doing when. Great for spotting slow tests and idle workers.

![Timeline of workers](/img/screenshots/07-timeline-light.png)

## Dark mode

The whole report reads in dark mode too. Viewers switch it from the header — the choice is remembered per browser.

![Overview tab in dark mode](/img/screenshots/01-overview-dark.png)

## Common next steps

- **Add history** — run the suite twice. reportingLabs writes `reporting-labs.history.json` next to your config; the trend chart and "new vs known" markers use it automatically.
- **Shard across CI machines** — split your run across N shards, then `npx reporting-labs merge` joins the JSON shards into one HTML report. See [Sharding + merge](/features/sharding).
- **Customize the header** — logo, accent color, project block, custom sections. See [All options](/reference/options).

Full reference: [All options](/reference/options) · [Runtime API](/reference/api).
