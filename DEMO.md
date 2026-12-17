# RepoLens · two-minute demo

**0–15 seconds · The problem**

Open the [live app](https://m-varun63.github.io/RepoLens/?demo=python) in a fresh tab. “I need to change how a ledger rounds amounts. Where does that happen, and what else could break?”

**15–45 seconds · Find the implementation**

Select Trace rounding, then press Next twice. Follow main.py to ledger/summary.py and ledger/money.py. Point to the Decimal quantization call. The arrows show static import relationships. The app never executes the ledger.

**45–75 seconds · Estimate impact**

With ledger/money.py selected, choose Change impact. The summary module imports it directly. The entry point and the summary test depend on it indirectly. Try two amounts of 0.005. Under half-even rounding, rounding each amount first gives 0.00, while rounding their sum gives 0.01. Confirm the intended behavior before changing the test.

**75–105 seconds · Share a review**

Open Graph and export the SVG. Open Reports and download the HTML review. Show the test suggestion for ledger/money.py. Indirect tests might already cover rounding, so inspect them first.

**105–120 seconds · Reproduce**

Show the [automated checks](https://github.com/m-Varun63/RepoLens/actions) and the [evidence log](EVIDENCE.md). Invite the audience to paste psf/requests or try a local folder. Local analysis needs no API key.
