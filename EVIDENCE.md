# Codex evidence log

## 16 December 2026 · Understand

Codex (GPT-6, reasoning setting unavailable) inspected the [challenge brief](https://www.geeksforgeeks.org/build-with-codex-access-code) and the workshop directory. Used web lookup to verify the rubric and shell inspection to identify existing work. A local QA report was present, with no existing Git repository. Kept the source report outside the project.

Submission requires a public repository with history and AGENTS.md, evidence of all eight stages and models used, and a live URL or runnable release. Confirm exact intermediate stage names against workshop materials. Deadline depends on attendance date.

## 16 December 2026 · RepoLens prototype

User chose RepoLens to help developers locate entry points and trace dependencies in unfamiliar repositories. Codex (GPT-6, effort setting unavailable) used local editing and shell tests to build a static browser app. Browser-only processing keeps local source on the device. The first release limits analysis to relative JS/TS imports so users can check results against the source.

- Core 0c7d383. Three Node tests passed. The live Node importer fetched five files from sindresorhus/is. Initial sandbox DNS failed, then approved network access worked.
- Interface fb65b8e. Headless Chrome showed seven demo files, six imports and five arrows around board.ts.
- Review and repair. The interaction test initially failed because the SVG followed the last column. Updated CSS and the test to select the third column explicitly. Chrome returned BROWSER PASS for navigation, source, guide link and filtering. Live browser GitHub and folder selection still need end-to-end checks.
- Release and automation. Packaged static files and configured GitHub Actions to repeat Node and browser tests on pushes and pull requests. Hosted CI has not run. Public release and submission are pending.
