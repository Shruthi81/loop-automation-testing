import fs from 'node:fs';
import path from 'node:path';
import type { FullConfig, Reporter, Suite, TestCase } from '@playwright/test/reporter';

const REPORT_FILE = path.join('playwright-report', 'index.html');

/** Writes one simple page: every test, its named steps with their times, and a screenshot where a step failed. */
export default class StepsReporter implements Reporter {
  private suite!: Suite;

  onBegin(_config: FullConfig, suite: Suite) {
    this.suite = suite;
  }

  onEnd() {
    const tests = this.suite.allTests();
    const failed = tests.filter((test) => !test.ok()).length;

    fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
    fs.writeFileSync(REPORT_FILE, page(tests.map(testCard).join(''), tests.length - failed, failed));
    console.log(`\nReport: ${REPORT_FILE}`);
  }
}

function testCard(test: TestCase): string {
  const result = test.results.at(-1); // The last try, if the test was retried.
  // Keep only the steps named with test.step(), not Playwright's own clicks and checks.
  const steps = result?.steps.filter((step) => step.category === 'test.step') ?? [];
  const screenshot = result?.attachments.find((file) => file.name === 'screenshot')?.path;

  return `
    <section>
      <h2>${icon(test.ok())} ${escapeHtml(test.title)} ${time(result?.duration)}</h2>
      <ul>${steps.map((step) => `<li>${icon(!step.error)} ${escapeHtml(step.title)} ${time(step.duration)}</li>`).join('')}</ul>
      ${test.ok() || steps.some((step) => step.error) ? '' : '<p>Stopped outside the steps. See the terminal for details.</p>'}
      ${screenshot ? `<img alt="The page when the test failed" src="data:image/png;base64,${fs.readFileSync(screenshot, 'base64')}">` : ''}
    </section>`;
}

function icon(ok: boolean): string {
  return ok ? '<b class="pass">✓</b>' : '<b class="fail">✘</b>';
}

function time(ms = 0): string {
  return `<time>${ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`}</time>`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function page(cards: string, passed: number, failed: number): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Test report</title>
  <style>
    body { max-width: 760px; margin: 40px auto; padding: 0 16px; font: 16px/1.6 system-ui, sans-serif; color: #1f2937; background: #f9fafb; }
    section { margin: 16px 0; padding: 16px 20px; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; }
    h1 { margin-bottom: 0; font-size: 26px; }
    h2 { margin: 0; font-size: 17px; }
    ul { margin: 8px 0 0; padding-left: 24px; list-style: none; }
    img { width: 100%; margin-top: 12px; border: 1px solid #e5e7eb; border-radius: 6px; }
    time { float: right; font-size: 14px; font-weight: normal; color: #6b7280; }
    .pass { color: #15803d; }
    .fail { color: #dc2626; }
  </style>
</head>
<body>
  <h1>Test report</h1>
  <p><b class="pass">${passed} passed</b> · <b class="${failed ? 'fail' : ''}">${failed} failed</b></p>
  ${cards}
</body>
</html>
`;
}
