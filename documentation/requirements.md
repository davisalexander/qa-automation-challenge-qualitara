Take-Home QA Automation Prompt
Overview

Using AI tools to solve this is encouraged.
This role involves daily AI-assisted development, and AI fluency is one of the competencies we evaluate. You are expected to use whatever tools you rely on — Claude, ChatGPT, Cursor, GitHub Copilot, or anything else. There is no penalty for AI usage. What we care about is how you use it.
Document your usage in your README.md and include your session logs in the ai-sessions/ folder (see Submission section for export instructions).

What to Build

Using Playwright + TypeScript, create a test suite that covers the following scenarios against the publicly available demo app at https://the-internet.herokuapp.com:

Required scenarios

Scenario 1 — Login (data-driven)
Test the login page (/login) with at least three credential sets:
One valid login (username: tomsmith, password: SuperSecretPassword!)
One invalid username
One invalid password
For each case, assert the correct outcome. Parameterize the test — don't copy-paste.

Scenario 2 — Dynamic content
Test the dynamic loading page (/dynamic_loading/1). Click the Start button and assert that the finish text appears correctly. This scenario is intentionally tricky in CI — handle it properly.

Scenario 3 — Form inputs
Test the checkboxes page. Demonstrate that you can interact with form elements and assert state changes.

Also required
Screenshot captured on test failure (automatic)
A playwright.config.ts that is clean and production-like
A GitHub Actions workflow (.github/workflows/tests.yml) that:
Runs on push and pull request
Runs with no more than 3 workers in parallel
Uploads the Playwright report and traces as artifacts on failure
Caches node_modules and Playwright browser binaries
An ai-sessions/ folder committed to your repository containing exported logs from any AI tools you used during this project (see export instructions in the Submission section below)

What We're Looking For
Code quality: Is your TypeScript idiomatic? Is the suite structured for extension?
Reliability: Do your tests pass consistently, including Scenario 2?
CI pipeline: Is the GitHub Actions workflow correct, with correct parallelism awareness?
AI usage: You are welcome — and encouraged — to use AI tools. We'll ask about it in the follow-up.
Submission

Include a short README.md with:
How to run the tests locally
Design decisions or trade-offs you made
How you used AI tools during the project

Including your AI session logs:
Create a folder called ai-sessions/ at the root of your repo and commit any AI conversation logs there.