# Codex evidence log

## Evidence guide

[Live app](https://m-varun63.github.io/RepoLens/) · [Demo outline](DEMO.md) · [Automated runs](https://github.com/m-Varun63/RepoLens/actions)

The middle stage names below are working labels pending confirmation against the workshop materials. The dated entries preserve what was known at each milestone.

| Stage | Evidence |
| --- | --- |
| Understand | An unfamiliar repository makes it hard to find a starting file and estimate change impact. See the initial project decision below. |
| Plan | [Release plan](https://github.com/m-Varun63/RepoLens/commit/5a4476d) and browser-only design |
| Design | [Folder grouping and local explanation flow](https://github.com/m-Varun63/RepoLens/commit/a714cc7) |
| Build | [Dependency engine](core.js) and [interactive graph](explorer.js) |
| Test | [Unit tests](core.test.js) and [Chrome checks](browser-check.mjs) |
| Review | [Import accuracy fixes](https://github.com/m-Varun63/RepoLens/commit/de13a2d) and smoke harness repair below |
| Release | [Successful Pages deployment](https://github.com/m-Varun63/RepoLens/actions/runs/50010817861) |
| Automate | [Push and pull request workflow](.github/workflows/check.yml) |

The recorded Codex model was GPT-6. Reasoning settings were unavailable. Chrome's optional on-device AI is a separate application feature. Real generation was tested in a dedicated Chrome profile for v1.0. See the prompt correction below.

## 16 December 2026 · Understand

Codex (GPT-6, reasoning setting unavailable) inspected the [challenge brief](https://www.geeksforgeeks.org/build-with-codex-access-code) and the workshop directory. Used web lookup to verify the rubric and shell inspection to identify existing work. A local QA report was present, with no existing Git repository. Kept the source report outside the project.

Submission requires a public repository with history and AGENTS.md, evidence of all eight stages and models used, and a live URL or runnable release. Confirm exact intermediate stage names against workshop materials. The participant confirmed a deadline of 25 December 2026. The exact cutoff time is unknown.

## 16 December 2026 · RepoLens prototype

User chose RepoLens to help developers locate entry points and trace dependencies in unfamiliar repositories. Codex (GPT-6, effort setting unavailable) used local editing and shell tests to build a static browser app. Browser-only processing keeps local source on the device. The first release limits analysis to relative JS/TS imports so users can check results against the source.

- Core 0c7d383. Three Node tests passed. The live Node importer fetched five files from sindresorhus/is. Initial sandbox DNS failed, then approved network access worked.
- Interface fb65b8e. Headless Chrome showed seven demo files, six imports and five arrows around board.ts.
- Review and repair. The interaction test initially failed because the SVG followed the last column. Updated CSS and the test to select the third column explicitly. Chrome returned BROWSER PASS for navigation, source, guide link and filtering. Live browser GitHub and folder selection still need end-to-end checks.
- Release and automation. Packaged static files and configured GitHub Actions to repeat Node and browser tests on pushes and pull requests. Hosted CI has not run. Public release and submission are pending.

## Original schedule · planned dates in December 2026

- 17–18. Verify browser imports on public and local projects. Check graph accuracy against known examples.
- 19–20. Add a repository overview and clearer onboarding explanations. Keep AI Q&A optional so the demo works without credentials.
- 21–22. Test with an unfamiliar repository, fix navigation issues and prepare the release.
- 23. Check evidence against all eight workshop stages, review the public files and prepare GitHub publication.
- 24. Target submission after verifying the public repository and runnable release from a fresh download.
- 25. Deadline. Reserve for contingencies.

## 16 December 2026 · Import accuracy and change impact

Codex (GPT-6, reasoning setting unavailable) used Node tests for deterministic graph checks and headless Chrome for browser file handling and GitHub requests. Three new tests initially failed. Comment and string matches produced false edges, .mjs and .cjs references missed TypeScript sources, and indirect dependents were not available. Added token scanning, extension resolution and reverse graph traversal. All six Node tests passed.

Chrome loaded a temporary folder with three files and three edges, reported one circular group and one file with a missing path, and showed two dependents for a cycle member. A live import of sindresorhus/is returned five files and five local connections. Demo navigation, source, guide link and filtering passed again. This supersedes the earlier pending browser checks. Added the synthetic folder check to CI. Hosted execution remains unverified.

## 16 December 2026 · v0.3 dashboard and local explanations

Codex (GPT-6, reasoning setting unavailable) grouped existing graph edges by parent directory to preserve exact counts and permit drill-down. Used a synthetic test with nested folders, internal edges and an isolated root file. Seven Node tests passed. Headless Chrome verified folder navigation, the existing demo, a local fixture and live GitHub import (five files, five connections).

Chose Chrome's Prompt API to keep source local without a hosted secret. Chrome reported that a download was required in the temporary test profile. No download was started. The unavailable state and a simulated successful response passed. Real generation and answer quality remain unverified. Hosted CI remains pending.

## 16 December 2026 · v0.4 graph, reporting and deployment

Codex (GPT-6, reasoning setting unavailable) used an SVG graph and browser controls to keep the app usable without a server. The score measures the share of files outside detected cycles and without missing relative paths. Added tests for overlapping issues, empty input and generated Markdown.

Nine Node tests passed. Chrome verified the offline demo and built site over loopback. The demo had seven graph nodes, six connections and a 100/100 score. The three-file fixture had a cycle and one missing import covering all files, scoring 0/100. Browser checks covered zoom, fit, source navigation, theme toggle, README data, folder import and live GitHub import (five files and five connections). Chrome still required a model download. Real AI output was not evaluated. The CI workflow now tests the static build. No public deployment or hosted CI run has been performed.

## 16 December 2026 · Larger imports

Codex (GPT-6, reasoning setting unavailable) shared preflight checks and a six-reader queue between GitHub and folder imports. Node tests verified limits at 1,000 files, 2 MB each and 50 MB combined, including rejection just beyond each bound. Chrome loaded a synthetic folder of 1,000 files including one 2 MB file and displayed 1,000 graph nodes with 999 imports. A live public GitHub check passed with five files. The combined 50 MB boundary was verified with metadata, not a full browser load.

## 17 December 2026 · v0.5 navigation and usability

Codex (GPT-6, reasoning setting unavailable) used browser automation to test navigation on a large graph. Fitting all 1,000 nodes made individual filenames difficult to read. Added global file lookup and centering at 100% zoom. Chrome selected 999.ts and verified its position. Six views passed document-width checks at 390 px. These were automated checks, not user interviews. All 11 Node tests passed. Public GitHub import passed with five files. AI checks used a simulated model response because Chrome requested a model download.

## 17 December 2026 · v0.6 guided exploration

Codex (GPT-6, reasoning setting unavailable) used breadth-first traversal to find short directed import paths without revisiting cycles. Added a folder diagram with file-level drill-down and review prompts tied to missing paths, circular dependencies and shared code. No AI model is required for these features.

All 13 Node tests passed. Chrome at 390 px verified the folder drill-down, next and previous steps and the three-file demo path through board.ts. The local fixture produced three review prompts and opened the corresponding impact view. The 1,000-file graph and live GitHub import checks also passed. Automated checks do not establish that users find the walkthrough helpful.

The previous release passed [hosted checks](https://github.com/m-Varun63/RepoLens/actions/runs/50008623918) and [Pages deployment](https://github.com/m-Varun63/RepoLens/actions/runs/50008615412).

## 17 December 2026 · v0.7 comparison and exports

Codex (GPT-6, reasoning setting unavailable) used metadata snapshots for comparing two imports without retaining baseline source. Added test suggestions based on direct imports, a refreshed demo introduction, HTML reports and SVG diagrams. Node tests covered comparison semantics and heuristic limitations. Chrome compared seven demo files with three local files, verified a four-file decrease, parsed the downloaded SVG and checked the downloaded report for project names and absence of the fixture source statement. Mobile width checks and public GitHub import passed.

The standalone smoke harness initially injected its checks into the HTML report template. Anchoring the replacement to the end of the page restored BROWSER PASS. All 15 Node tests passed.

## 17 December 2026 · v0.8 Python and mixed projects

Codex (GPT-6, reasoning setting unavailable) added a static Python import scanner feeding the existing graph. Reusing the graph enabled tours, comparisons and impact analysis without running imported code. Node tests covered package paths, aliases, relative imports, multiline imports, cycles, docstrings, Python test names and mixed-language isolation.

All 17 unit tests passed. Chrome verified the Python ledger tour and a mixed folder with five files and four edges. Live psf/requests yielded 37 files and 105 detected edges. The browser check confirmed requests/api.py imports sessions.py. This spot check does not validate every edge. The TypeScript fixture, large graph, report downloads and mobile width checks also passed.

## 17 December 2026 · v0.9 Java and dependency complexity

Codex (GPT-6, reasoning setting unavailable) indexed Java package declarations and file names to support imports and same-package references without compiling the repository. Kept ranking metrics separate so a reviewer can distinguish immediate neighbors from transitive impact. A review caught a case-insensitive IT suffix matching Audit.java. Added a regression test and fixed the naming rule.

Chrome checked the Java checkout demo, sorting, filters, impact navigation, mobile width and live imports. Spring Petclinic returned 50 supported files and 91 detected links. The OwnerController.java to OwnerRepository.java edge was verified. Other links were not individually checked. The 21 Node tests passed. The prior release's [checks](https://github.com/m-Varun63/RepoLens/actions/runs/50011578670) and [deployment](https://github.com/m-Varun63/RepoLens/actions/runs/50011576333) were verified after connectivity returned.

## 17 December 2026 · v1.0 release verification

Codex (GPT-6, reasoning effort not exposed) used the existing browser test runner to exercise three sample links, an invalid sample name and the ledger impact shortcut. The first preview failed because the static server treated the query string as part of the file name. Splitting the path from the query fixed the test. All 21 unit tests passed. Browser checks covered the 390 px layout, graph navigation, comparisons, exports, 1,000 files and all three public repository examples. These are automated checks, not user interviews.

### Real model check

With permission, downloaded Chrome's on-device model in an isolated test profile. The first response correctly described Decimal rounding but incorrectly said that money.py imports summary.py. The graph showed the reverse. Removed incoming and outgoing paths from the prompt. The graph continues to display them independently. The real model then described the amount function and quantize operation correctly on the same file. This single example does not establish general answer accuracy. Automated checks also exercise the unavailable and simulated response states.

### Reproduce

1. Open the [guided Python example](https://m-varun63.github.io/RepoLens/?demo=python). Choose Trace rounding and advance twice. Expect ledger/money.py.
2. Choose Check impact. Expect three dependent files. Inspect the direct and indirect lists.
3. Run `node --test` and `node preview-check.mjs --live` from the repository with Node 22+ and Chrome. A real AI download is optional and requires an explicit click in Explain.
4. Review the [automated test history](https://github.com/m-Varun63/RepoLens/actions/workflows/check.yml). The preceding release passed [CI](https://github.com/m-Varun63/RepoLens/actions/runs/50012609636) and [deployment](https://github.com/m-Varun63/RepoLens/actions/runs/50012607741).
