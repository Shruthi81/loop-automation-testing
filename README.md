# Project Board Tests

[![Playwright tests](https://github.com/Shruthi81/loop-automation-testing/actions/workflows/playwright.yml/badge.svg)](https://github.com/Shruthi81/loop-automation-testing/actions/workflows/playwright.yml)

Data-driven end-to-end tests for a [demo project board](https://create-asana-like-pr-39y5.bolt.host/), written in TypeScript with [Playwright](https://playwright.dev/).

There is **one test and six rows of data**. Each row in [`testCases.json`](tests/data/testCases.json) says which project to open, which task to find, which column it belongs in and which tags it should have.

## Quick start

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm ci
npx playwright install chromium
npm test
```

| Command | What it does |
|---|---|
| `npm test` | Runs all the tests |
| `npm run test:headed` | Runs them in a visible browser |
| `npm run report` | Opens the report from the last run |
| `npm run typecheck` | Checks the TypeScript types |

## What is tested

| # | Project | Task | Column | Tags |
|---|---|---|---|---|
| 1 | Web Application | Implement user authentication | To Do | Feature, High Priority |
| 2 | Web Application | Fix navigation bug | To Do | Bug |
| 3 | Web Application | Design system updates | In Progress | Design |
| 4 | Mobile Application | Push notification system | To Do | Feature |
| 5 | Mobile Application | Offline mode | In Progress | Feature, High Priority |
| 6 | Mobile Application | App icon design | Done | Design |

Every test follows the same four steps:

1. Log in
2. Open the project
3. Verify the column
4. Verify the tags

## Add a test case

Add a row to `tests/data/testCases.json`. No code changes are needed.

```json
{
  "project": "Web Application",
  "task": "API integration",
  "column": "Review",
  "tags": ["Feature", "High Priority"]
}
```

## Project structure

```
tests/
  board.spec.ts          The one test, repeated for each row of data
  data/testCases.json    The test cases
  data/user.json         The demo login
  pages/LoginPage.ts     How to log in
  pages/BoardPage.ts     How to find projects, tasks and tags
reporters/
  StepsReporter.ts       Builds the simple report page
playwright.config.ts     Site address, browser, report, screenshots and traces
.github/workflows/       Runs the tests on GitHub
```

## The report

The report is one simple page. It lists each test with its four steps and how long each one took, so you can see exactly where a test stopped. A failed test also shows a screenshot of the page at that moment.

To see it for yourself, change `"High Priority"` to `"Low Priority"` in the "Offline mode" row, then run `npm test` and `npm run report`. Test 5 fails at step 4, and the other five still pass.

| All tests pass | Test 5 fails at step 4 |
|---|---|
| ![Report with all six tests passing](docs/passing-report.png) | ![Report with test 5 failing at step 4 and a screenshot of the page](docs/failing-report.png) |

For more detail, every failure also saves a trace, which replays the test action by action. `npm test` prints the command to open it.

Each of these mistakes in the data makes the matching step fail:

| Mistake | Fails at |
|---|---|
| Wrong column | Step 3 |
| Wrong tag | Step 4 |
| Expected tag is missing from the card | Step 4 |
| Card has an extra tag | Step 4 |

## Design choices

- **Column first, then card, then tags.** Tags such as "Feature" appear on several cards. Narrowing the search this way means a test can't pass by matching a tag on the wrong card.
- **The full tag list is compared.** Missing, wrong and extra tags all fail. Tags must also be in the order shown on the card.
- **Selectors live in page objects.** If the site changes, there is one place to fix.
- **Selectors use what a user sees.** Labels, buttons and headings come first. Tags are the exception: the app has no test IDs, so they are found by their CSS class. A `data-testid` on each tag would be sturdier.
- **The report is a small custom reporter.** Playwright's built-in HTML report also lists every click and code snippet. This one keeps only the named steps, so anyone can read it.
- **The login is in the repository on purpose.** It is a shared demo account. Real credentials would go in environment variables and GitHub secrets.

## Continuous integration

[GitHub Actions](.github/workflows/playwright.yml) runs the tests on every push to `main` and on every pull request. The report is attached to each run under **Artifacts**, whether the tests pass or fail. If a test fails, its trace is there too.
