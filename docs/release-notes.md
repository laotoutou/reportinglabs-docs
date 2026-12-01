---
title: Release notes
---

# Release notes

What changed in recent releases. The report is the same across the three packages: a release of the npm package that changes the report is followed by PyPI and Maven releases with the same template. Every version, with its full notes: [Node.js](https://github.com/naveenautomationlabs/reporting-labs/releases) · [Java](https://github.com/naveenautomationlabs/reporting-labs-java/releases) · [Python](https://github.com/naveenautomationlabs/reporting-labs-python/releases).

## December 1, 2026 · npm 0.6.26 · PyPI 0.1.17 · Maven 0.1.37

- **[Since last run](./features/history-trend.md#since-last-run): every test is compared with the last run it was in.** The line no longer picks one earlier run to compare the whole run with. A test that ran in a debug run is compared with that run, the others with the run before, so the line and the Failed tile ("4 new · 2 known") always agree, whatever mix of full and debug runs is in the history.
- **The pass rate names the run it compares with:** "Down 15 pts from ci-4286 (16 tests)" instead of "from last run". With no run of a similar size, it shows no change.

## December 1, 2026 · npm 0.6.25 · PyPI 0.1.16 · Maven 0.1.36

- **[Since last run](./features/history-trend.md#since-last-run) compares with the right run.** It now compares with the latest earlier run that ran at least half of this run's tests. Before, when small debug runs came between two full runs, a full run could be compared with a debug run of a few specs, and show hundreds of "new tests" and new failures counted against tests that did not run last time. A re-run of the failed tests is still compared with the full run before it.
- **Every test in the list.** Clicking a number lists every test it counts (before, the list stopped at 12 with "and N more"); a long list scrolls inside its card, and long test titles no longer push it past the card's edge.
- **"From last run"** on the pass-rate tile compares only with a run of a similar size (between half and twice as many tests), so a full run is not compared with a debug run.

## November 25, 2026 · PyPI 0.1.15

- **[Behave](./get-started/python/behave.md):** the report for Behave suites, from Behave's own hooks in `features/environment.py`, no pytest needed. One row per scenario at its `.feature` line, Given / When / Then steps with the Playwright and Selenium actions of each step inside them, data tables, doc strings and Examples rows, tags as priority, severity and owner, undefined steps and hook failures explained, and `behave features/x.feature:12` to run a scenario again. On failure: a screenshot of every open page, the Playwright trace, and the video in step with the steps. See [`examples/behave-playwright`](https://github.com/naveenautomationlabs/reporting-labs-python/tree/main/examples/behave-playwright).

## November 2, 2026 · npm 0.6.24 · PyPI 0.1.14 · Maven 0.1.35

- **[Popups and second tabs in step](./features/browser-and-video.md#popups-and-second-tabs):** each page's video follows the steps. ▶ on a step done in a popup plays the popup's recording from that moment; a player whose page was not open yet waits and joins when it opens.
- Java: attaching a page also attaches the pages it opens (popup, new tab), so each gets its own video, screenshot and browser events.

## November 1, 2026 · npm 0.6.23 · PyPI 0.1.13 · Maven 0.1.34

- **[What the browser saw](./features/browser-and-video.md#what-the-browser-saw):** on a failed Playwright test, the uncaught JavaScript errors, `console.error` messages and failed or 4xx/5xx requests from the browser, each timed against the failure ("HTTP 500 · POST /api/cart/coupon · 3.0s before the failure").
- **[Video in step with the test](./features/browser-and-video.md#video-in-step-with-the-test):** the video sits above the steps. ▶ on a step plays that moment, **Watch the failure** plays the 5 seconds before it, and the step playing lights up.

## October 2026 · npm 0.6.22 · PyPI 0.1.12 · Maven 0.1.33

- **Reports read well on a phone.** A long URL, path or token with no spaces (an OAuth redirect in a step error, a long spec path, an annotation value, a console line) now wraps inside the test detail. Before, one such line made the whole page several times wider than the screen, so a phone showed the report zoomed out to a fraction of its width.
- **Star on GitHub** link in the report footer.
- After a local run, at most once a week and never in CI, one line asking for a GitHub star. `REPORTING_LABS_NO_STAR=1` turns it off. See [options](./reference/options.md). In Java it prints when the JUnit 5, TestNG or Cucumber run finishes.

## October 17–18, 2026 · npm 0.6.21 · PyPI 0.1.11 · Maven 0.1.32

- **[Since last run](./features/history-trend.md#since-last-run):** one line under the tiles with new failures, fixed, still failing, got slower and new tests against the previous run. Click a number to see those tests.
- **[Run again](./features/run-again.md):** every test shows the command that runs just that test (`npx playwright test file:line`, `pytest "node id"`, `mvn test -Dtest=…`, `robot --test …`), and **Copy re-run command** gives one command for every failed test.
- Masking: format placeholders (`password={password}`, `password={}`) and type names (`password: string`) are code, not secrets.

## October 16, 2026 · npm 0.6.20 · PyPI 0.1.10 · Maven 0.1.31

- **Playwright BDD (playwright-bdd):** scenarios at their `.feature` file line, under their Feature and Rule, with Background steps, unrun steps greyed out, Outline rows named after their values, data tables and doc strings. See [Get started: Node.js](./get-started/nodejs.md#playwright-bdd).
- **Playwright 1.63 and 1.64:** steps show their target again (`Click getByRole('button')`, `Navigate /login`), plus a `test.step`'s own subtitle and params. The Browsers row lists only the projects that ran.
- Masking: a secret key followed by code (`token = await login()`, `password: user.password`) is code, not a secret, and `PWD` is no longer learned as a password, so code snippets and stack traces stay readable. See [Security & privacy](./security-privacy.md).

## October 13, 2026 · npm 0.6.18

- **Cypress + Cucumber** (`@badeball/cypress-cucumber-preprocessor`): each scenario at its line in the `.feature` file, with Given / When / Then steps and the Cypress commands each ran, hooks, Outline rows with an Examples table, tags as meta and plain-language "Step not defined" errors. See [Get started: Cypress](./get-started/cypress.md).
