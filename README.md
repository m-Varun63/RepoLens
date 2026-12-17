# RepoLens v1.0

[Open RepoLens](https://m-varun63.github.io/RepoLens/) · [Challenge evidence](EVIDENCE.md)

## Try the guided demo

[Open the Python ledger](https://m-varun63.github.io/RepoLens/?demo=python), select **Trace rounding**, then press Next twice. Choose **Check impact** to see the three files that depend on the rounding function. Use the sample links for [Java](https://m-varun63.github.io/RepoLens/?demo=java) or [TypeScript](https://m-varun63.github.io/RepoLens/?demo=typescript). The examples run without AI or an account.

## Java and dependency complexity

Choose **Java** under Explore a sample, then open **Complexity**. Cart.java has four distinct neighbors. Sort by affected files to see how changes in Tax.java or Discount.java could reach Cart.java, Main.java and CartTest.java. Select a result to inspect direct and indirect dependents. Use the cycle filter to isolate modules that import one another directly or through other files.

The ranking describes dependency structure. It does not measure control-flow complexity, code quality or runtime cost. Each neighbor counts once even if two files import each other.

For a public example, paste spring-projects/spring-petclinic. RepoLens indexes .java files by declared package and filename. It recognizes explicit and static imports and estimates same-package and wildcard references from identifiers. Ambiguous duplicate types, generated code, reflection, nested declarations and build-specific classpaths can produce incomplete or inaccurate results. No Java compiler or project code runs.

## Python and mixed projects

Choose **Python** under Explore a sample and open Tour to follow main.py → ledger/summary.py → ledger/money.py. Use Open folder to inspect a local project or paste psf/requests for a public example. The file counts show the languages detected across the project.

RepoLens recognizes common static Python imports, aliases, multiline lists and package-relative imports. It looks for local modules under the selected root and src/. It ignores unknown absolute imports, which may be installed packages, and reports missing explicit relative references. Virtual environments named venv or .venv and site-packages are excluded. Dynamic imports, custom Python paths, package re-exports and runtime initialization can produce different results. Python files are never executed.

[Two-minute demo outline](DEMO.md)

Use **Find file** or Cmd/Ctrl + K from any view. Filter by path, move with the arrow keys and press Enter. In Graph, the selected file is centered at 100% zoom. Use Fit to restore the full graph. On narrow screens, the dependency map stacks related files vertically.

Open index.html in Chrome. No installation or API key is required. Start with the Taskboard demo, paste a public repository such as sindresorhus/is, or choose a local folder.

Click a file to see what imports it on the left and what it imports on the right. Source shows the selected file. Onboarding suggests a reading order and a test idea. Download the Markdown guide to keep it.

## Compare projects and export results

Open Reports and choose Set baseline. Import a second public GitHub repository or local folder. The report compares counts and exact paths, without diffing file contents. Baseline counts and paths remain in this tab until you clear or replace the baseline or reload the page.

Download HTML report creates a standalone document with no application scripts. Review names and paths before sharing. Contribution ideas prioritize modules imported by other source files without a detected direct import from a test file. This naming-based heuristic cannot measure coverage.

In Graph, Export SVG saves the full diagram with the active link filter and highlighted file. It includes file paths. Zoom and pan affect the browser view only.

## Take a tour

Choose **Start tour** on Overview. In the demo, choose src/main.ts as the start and src/utils/format.ts as the destination. Follow Next through src/board.ts and inspect how the board formats tasks. Each step shows the source of the selected file. The route follows a shortest chain of detected imports. It does not predict runtime execution order.

In Folder connections, select a folder on either side to list the file pairs behind the arrows. Choose a pair to walk through that connection. Recommended checks highlight unresolved paths, cycle groups and a module with the most dependents. Select a file there to see Change impact. Treat suggestions as review prompts.

## Overview and Explain

Open Overview to see cross-folder imports, unresolved paths and cycle groups. Expand a folder to trace individual imports. An arrow points to the imported folder and the number counts file-to-file connections. Internal means both files have the same parent directory. Select a ranked file to inspect its dependents.

Choose Explain and select a file. The dependency summary works offline. On compatible Chrome installations, ask a question in English or leave it blank for a walkthrough. Chrome may offer a large one-time model download. Review the [Chrome Prompt API requirements](https://developer.chrome.com/docs/ai/prompt-api) before downloading. No API key is required.

Only the selected file's first 6,000 characters, its path and the question are used for the on-device prompt. Source text may contain misleading instructions. Check generated answers against Source. Switching files or tabs cancels the request.

## Scope

The browser reads up to 1,000 Java, Python, JavaScript or TypeScript source files of up to 2,000,000 bytes each and 50,000,000 bytes combined. Both import modes validate the supported files before reading their contents and read up to six at once. GitHub mode sends the repository name to GitHub and retrieves a single revision. Public API rate limits apply. Folder analysis runs locally. RepoLens displays source as text and never runs imported code.

The Dependency map shows one hop at a time. Graph shows the whole repository. Pattern matching can miss aliases, generated imports and nonstandard resolution or match text inside strings. External packages are omitted. Entry points and test ideas are heuristics. AI explanations are optional and run on-device.

## Development

Use Node 22 or newer. Run `node --test` and `node --check app.js`. Generate a standalone interaction test with `node smoke.cjs > check.html` and open it in Chrome. The title changes to BROWSER PASS on success. See .github/workflows/check.yml for automation.

## Change impact

Open Change impact and choose a file. Direct dependents import it themselves. Indirect dependents reach it through other files. These are review candidates, not a prediction of runtime behavior. The repository checks group circular dependencies and show unresolved relative paths. Click a file to explore its impact. Try src/store.ts in the demo to trace a change through src/board.ts to both entry points.

Run `node browser-check.mjs` with Node 22+ and Chrome to exercise the folder input and impact view using a generated project. Set CHROME to the Chrome executable if needed. Add `--live` to test a public GitHub import over the network. This optional check depends on GitHub availability and rate limits.

## Graph and reports

Choose Graph to see every analyzed file. Drag the background to pan. Use +, − or Fit to change the scale. Select a file to highlight incoming links in green and outgoing links in violet. The selected-links filter starts enabled above 30 files to reduce clutter. Arrows point to imported files.

On Overview, select Dependency health to see the calculation. Each file with a detected cycle or an unresolved local import counts once against the score. The percentage of remaining files is rounded to the nearest integer. This measures detected import issues only. A perfect score says nothing about tests, runtime errors or security.

Download README.md generates a Markdown overview with possible entry points, folder relationships and import issues. It contains paths and repository metadata. Review the file before sharing or replacing an existing README. The header theme control saves your preference locally when storage is available.

## Static hosting

Run `node build.mjs` from this directory with Node 22+. Publish the contents of dist/ at a static HTTPS host with index.html at the root. No server runtime or credentials are required. The deployment ZIP uses that same layout.

Run `node preview-check.mjs` to build, serve on a temporary loopback port, run Chrome tests and stop the server. Add `--live` to exercise GitHub. Automated checks simulate AI responses when a model is unavailable.
