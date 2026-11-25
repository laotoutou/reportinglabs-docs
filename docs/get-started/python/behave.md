---
title: Behave
sidebar_label: Behave (Gherkin)
description: Add reportingLabs to a Behave suite, with or without Playwright or Selenium. One line in each hook of features/environment.py, no pytest needed.
---

# Behave

**One line per hook.** Call reportingLabs from Behave's own hooks in `features/environment.py` and every
scenario is in the report, at its `.feature` file and line, with its Given / When / Then steps, the Playwright
or Selenium actions of each step inside it, and on failure a screenshot, the trace and the video. No pytest
needed, and nothing in your step definitions changes. Needs PyPI `reporting-labs` **0.1.15+** and Behave
**1.2.6+**.

## Step 1. Install

```bash
pip install -U reporting-labs behave
# plus what your steps use, e.g.
pip install playwright && playwright install chromium
```

## Step 2. Add reportingLabs to your hooks

```python title="features/environment.py"
from reporting_labs.behave import ReportingLabs


def before_all(context):
    context.rl = ReportingLabs()  # options: reporting-labs.config.json


def before_scenario(context, scenario):
    context.rl.before_scenario(scenario)
    # ...your own set-up: a browser context, a page...


def before_step(context, step):
    context.rl.before_step(step)


def after_step(context, step):
    context.rl.after_step(step)


def after_scenario(context, scenario):
    context.rl.after_scenario(scenario)  # first: the failure screenshot
    # ...then close your browser context


def after_all(context):
    context.rl.after_all()  # writes reporting-labs/index.html
```

If your hooks already do other work, keep it and add the `context.rl...` line to each. Call
`context.rl.after_scenario(scenario)` before you close the browser: a failing scenario gets a screenshot of
every page that is still open.

## Step 3. Run Behave as usual

```bash
behave
open reporting-labs/index.html    # macOS
# xdg-open reporting-labs/index.html   # Linux
# start   reporting-labs\index.html    # Windows
```

At the end of the run Behave prints `reporting-labs: report written to reporting-labs/index.html`. Run the
suite twice to see the trend, new-vs-known failures and flaky detection.

## What lands in the report

![A failed Behave scenario in the report: the plain-language error and the .feature lines around the failing step](/img/screenshots/py-behave-error-light.png)

- **A row per scenario**, at its `.feature` file and line, under its Feature (and its Rule, with Behave 1.2.7+).
  A Scenario Outline row is named after its values (`Log in as asha`; when the name has no `<placeholder>`,
  the values are added in brackets) and shows its Examples row as a data block.
- **Every Gherkin step**, Background included, with its time. The Playwright and Selenium actions and the
  `requests` / `httpx` calls of a step nest under it. A data table or doc string becomes a data block named after
  its step.
- **The failing step** carries the error, in plain language with the `.feature` lines around it; the steps after
  it show as *not run*. An exception in a step shows with its type (`ValueError: ...`), without Behave's
  `ASSERT FAILED:` / `ERROR:` prefix.
- **An undefined step** fails the scenario at its line, with the step definition to write.
- **A scenario skipped in a hook** (`scenario.skip("not ready yet")`) shows as skipped, with the reason.
- **A failure in a hook** (`before_scenario`, `before_feature` ...) fails the scenario with Behave's
  `HOOK-ERROR in ...` message, so a browser that did not start is not mistaken for a passing scenario.
- **Run again:** every scenario shows `behave features/shop.feature:19`, and **Copy re-run command** gives one
  command for every failed scenario. See [Run again](../../features/run-again.md).

![The scenario steps: the Playwright action inside the failed step, and the step after it not run](/img/screenshots/py-behave-steps-light.png)

## Tags become meta

Tags work the way they do with pytest-bdd and Cucumber:

| Tag | Becomes |
|---|---|
| `@P0` … `@P4` | priority |
| `@blocker`, `@critical`, `@major`, `@normal`, `@minor`, `@trivial` | severity |
| `@owner:asha`, `@feature:checkout`, `@story:SHOP-12` (any key the report knows) | that meta |
| anything else, e.g. `@smoke` | a tag chip and filter |

A Feature's tags apply to all its scenarios. With [`links`](./configuration.md#all-options) set, `@story:SHOP-12`
links to your tracker.

## Playwright: screenshot, trace and video

Every Playwright action and `expect()` in a step definition is a step in the report, with nothing to change in
your steps. "What the browser saw" lists the page's JavaScript errors, `console.error` messages and failed or
4xx/5xx requests, timed against the failure. See [What the browser saw](../../features/browser-and-video.md).

Pass the scenario's browser context to `after_scenario` to get its trace and video too:

```python title="features/environment.py"
def before_scenario(context, scenario):
    context.rl.before_scenario(scenario)
    context.browser_context = context.browser.new_context(
        record_video_dir="test-results/videos")
    # only if you want the trace:
    context.browser_context.tracing.start(screenshots=True, snapshots=True)
    context.page = context.browser_context.new_page()


def after_scenario(context, scenario):
    # screenshot, the trace if it failed, the video; then closes the context
    context.rl.after_scenario(scenario, browser_context=context.browser_context)
```

- The context is closed for you: Playwright finishes a video file only then. Do not close it yourself after this
  call.
- The video plays in step with the steps: click ▶ on a step to watch that moment, or **Watch the failure** for the
  5 seconds before it. A popup or second tab has its own video.
- `trace="retain-on-failure"` (the default) keeps the trace of failed scenarios, `trace="on"` of every scenario,
  `trace="off"` none: `context.rl.after_scenario(scenario, browser_context=context.browser_context, trace="on")`.
  Without `tracing.start(...)` there is no trace, and nothing else changes.
- Videos are copied into the report's `assets/` folder; `embedVideos: true` puts them inside the HTML.

A complete project, with a local site so it runs offline, is in
[`examples/behave-playwright`](https://github.com/naveenautomationlabs/reporting-labs-python/tree/main/examples/behave-playwright).

## Selenium

Every driver command (open, find, click, type, run script) is a step inside its Gherkin step, with the element
named by the locator that found it, and a failing scenario gets a screenshot of every open browser. Quit the
driver after `context.rl.after_scenario(scenario)`:

```python title="features/environment.py"
def after_scenario(context, scenario):
    context.rl.after_scenario(scenario)  # the screenshot, while the browser is open
    context.driver.quit()
```

## Logs, data and your own steps

The helpers you know from pytest work inside step definitions:

```python title="features/steps/login_steps.py"
from behave import when
from reporting_labs import log, test_data, step, attach


@when('I log in as "{user}"')
def log_in(context, user):
    # the password is masked in the report
    test_data({"username": user, "password": context.password}, "Login")
    with step("Fill the form"):
        context.page.fill("#user", user)
        context.page.fill("#password", context.password)  # masked too
    log("submitting the login form")
    context.page.click("#login")
```

`attach(name, body, content_type)` adds a file, and `api(...)` records a call made with a client other than
`requests` or `httpx`. See [the Python API](./pytest.md).

## Options

`ReportingLabs()` reads `reporting-labs.config.json` (or `[tool.reporting-labs]` in `pyproject.toml`) from the
folder you run `behave` in, like the pytest plugin. Keyword arguments win over the file:

```python
context.rl = ReportingLabs(title="Checkout", outputFolder="reports/rl",
                           embedVideos=True)
```

| Argument | Meaning |
|---|---|
| any option | as in `reporting-labs.config.json`, e.g. `title`, `outputFolder`, `metadata`, `open`, `pdf` |
| `config` | path to a config file somewhere else |
| `project` | the project name on every scenario (default `behave`) |

Every option, and which setting wins, is on the [Python configuration](./configuration.md) page.

## In CI

Run `behave` as usual and keep the `reporting-labs/` folder as a build artifact; Behave's exit code is not
changed. To keep the trend and the new-vs-known labels across runs, cache `reporting-labs.history.json` the
way the [CI recipes](../../ci/github-actions.md) show for pytest.

## Good to know

- **The report is written in `after_all`.** A run stopped with Ctrl+C, or a `before_all` hook that fails before
  `ReportingLabs()` is created, writes no report.
- **No screenshot on a failure?** The page was closed before `context.rl.after_scenario(scenario)` ran. Call it
  first, or pass `browser_context=` and let it close the context.
- **No video?** Create the context with `record_video_dir=...` and pass it to `after_scenario`.
- **Behave's own formatters keep working**: `-f pretty`, `--junit` and the rest are unchanged. The report path is
  printed even when Behave captures output.
- **Parallel runners** that start several Behave processes (behavex and similar) are not supported yet: each process
  writes its own report to the same folder, so the last one to finish wins. Run Behave itself, or give each process
  its own `outputFolder`.
