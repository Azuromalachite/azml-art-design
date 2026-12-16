# REUSE-EXEC01–09 — execution receipt, 2026-12-16

Follow-up to [Tool reuse](tool-reuse.md), PR #26 at 6b23aa0. Local environment Python 3.13.5, Matplotlib 3.10.8, NumPy 2.3.5, Node 22.16.0, npm 10.9.2. Exact committed probe runner blob b8e1cc878f127a7cf50f2bbaffc34c1b3815e730 matched the local copy. Executed baseline and each of eight candidate Python probes in separate subprocesses. No package installation or upstream module execution succeeded.

| Work | Candidate | Execution result | Acquisition blocker |
|---|---|---|---|
| EXEC01 | dartwork-mpl | not-installed | no matching distribution at configured pip source |
| EXEC02 | journalfig | not-installed | same |
| EXEC03 | Color Buddy palette linter | not executed | npm view color-buddy-palette-lint version: EAI_AGAIN registry.npmjs.org |
| EXEC04 | Colorspacious | not-installed | no matching distribution |
| EXEC05 | DaltonLens | not-installed | same |
| EXEC06 | adjustText | not-installed | same |
| EXEC07 | textalloc | not-installed | same |
| EXEC08 | ReproFig | not-installed | same |
| EXEC09 | pytest-mpl | not-installed | same |

All eight Python no-dependency downloads attempted individually with bounded timeout/retries; none produced a wheel. Color Buddy upstream [README](https://github.com/mcnuttandrew/color-buddy) identifies reusable npm package color-buddy-palette-lint; registry lookup of that exact name failed. These are environment/acquisition failures, not claims about upstream existence, functionality or quality. No external runtime compatibility/equivalence/adoption claims. Do not bypass missing packages by copying upstream code snippets into the benchmark.

## Local baseline (actual native committed runner)

6/6 labels retained, 5 intersecting bounding-box pairs, zero outside axes, 180 mm width, unchanged scatter coordinates and limits [0,1] on both axes. Baseline is not an allocator. No speed comparison. This confirms the prior independent reproduction in #26 using the actual committed runner.

## Numerical reference check (not an external engine comparison)

Read back pinned Figure Doctor CVD module at f606ea5675a0884470eb25aaddddae191d0b5592, blob ff959fd835956323ea7c97bbe11f3c614cc3ec5e. Executed its pure simulate function in JS isolate for all seven declared original swatches and three full-severity endpoint conditions. 21/21 exact matches to EXPECTED in the committed probe. This verifies reference consistency only; it does not validate model correctness or establish agreement with external engines.

## Next execution boundary

Use a separately reviewed local environment (not shared base, production or paid CI). Resolve exact upstream release/version and license, install reviewed pinned distributions with dependencies and hashes, record package metadata and one-engine-per-process output. Run the existing documented probes against clean/defective controls, including point associations and refusal, then independently inspect figures. For Color Buddy, inspect the reusable package API and exact rule/version before adding a runnable adapter; for ReproFig inspect complete carrier and redaction behavior; for pytest-mpl compare a separately reviewed synthetic baseline. No external packages are promoted, no custom algorithms removed. Keep failure receipts and do not turn absent modules into passes. The existing full Node core suite and browser directory testing remain pending; no new hosted workflows.

Parallel distinct progress: [SCIVIS descriptive claim verification pilot](../tools/scivis.md) does not require external engines.
