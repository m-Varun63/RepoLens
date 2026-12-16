# RepoLens

Open index.html in Chrome. No installation or API key is required. Start with the Taskboard demo, paste a public repository such as sindresorhus/is, or choose a local folder.

Click a file to see what imports it on the left and what it imports on the right. Source shows the selected file. Onboarding suggests a reading order and a test idea. Download the Markdown guide to keep it.

## Scope

The browser reads up to 100 JS/TS source files of up to 250,000 bytes each. GitHub mode sends the repository name to GitHub and retrieves a single revision. Public API rate limits apply. Folder analysis runs locally. RepoLens displays source as text and never runs imported code.

The map shows one hop at a time. Pattern matching can miss aliases, generated imports and nonstandard resolution or match text inside strings. External packages are omitted. Entry points and test ideas are heuristics. There is no AI service connected.

## Development

Use Node 22 or newer. Run `node --test` and `node --check app.js`. Generate a standalone interaction test with `node smoke.cjs > check.html` and open it in Chrome. The title changes to BROWSER PASS on success. See .github/workflows/check.yml for automation.
