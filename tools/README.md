# AZML production tools

A small, dependency-free Node 20+ CLI for the existing studio. The archive and creative experiments still work without Node. No mandatory CI or installation.

```bash
node tools/azml.mjs context --medium artistic
node tools/azml.mjs studies list
node tools/azml.mjs preview
node tools/azml.mjs export --study optical-color --out ./my-film --model film --exposure 4
node tools/azml.mjs check --project ./my-film
node tools/azml.mjs review --project ./my-film
node tools/azml.mjs check --project ./my-film --release yes
```

- Context emits the actual brief and medium-specific references. Scientific palettes are independent of artistic palettes.
- Preview serves the repository's study, kit, style and collection files on loopback only; no browser is opened automatically.
- Optical export supports the full 36 × 20 optical field (film, stack or grating). It uses the existing optical model, not a copied algorithm. The SVG is editable, has explicit millimeter dimensions, embedded settings and a companion manifest with SHA-256, source and clipping count. The default 216 × 100 mm preserves the field aspect ratio. No timestamps or random identifiers in the artwork. Output must be a new directory. The additional exporters below reuse browser geometry.
- Check inspects the explicit manifest, declared asset paths/hashes, SVG root dimensions, studio token agreement, scientific encoding declarations and optical replay. It does not run external project code. Draft gaps are notes; structural failures are errors. It does not parse general XML, verify external URLs or certify licenses or accessibility.
- Review prints the current fingerprint and human checklist. It does not approve anything or modify the manifest. After actual review, set status to release-candidate and complete review claims first, run review again, then enter the fingerprint. Release checks reject stale fingerprints and changed assets. A fingerprint binds declarations, not the identity of a reviewer or the truth of their claims.

## Research federation (optional)

The separate read-only adapter emits CSS project variables or Matplotlib rcParams JSON and checks scientific figure declarations. See [federation guide](../kit/federation.md) for the adoption contract, commands and limitations. Run `node --test tools/federation.test.mjs` locally; no additional hosted CI is introduced.

## Figure Doctor (experimental)

The [Figure Doctor](figure-doctor.md) is an optional read-only diagnostic toolkit for scientific figures (25 rules across geometry, typography, color, semantics, and CVD):
- [Core diagnostics](figure-doctor.md) — bounded Python SVG/Matplotlib inventory (`figure_doctor_inventory.py`) + Node CLI (`figure-doctor.mjs`)
- [Controlled browser rendering](figure-doctor-render.md) — optional Playwright/Chromium publication-size renderer (`figure_doctor_render.py`)
- [Scientific semantics & CVD](figure-doctor-semantics-cvd.md) — declaration-level semantic checks, Machado 2009 endpoint screening, and raster preview (`figure_doctor_cvd_preview.py`)
- [Review-only correction proposals](figure-doctor-fix.md) — reversible neutral-text font-size/contrast candidate workflow (`figure_doctor_fix.py`)

## Descriptive scientific claim pilot & external-tool evaluation

- [SCIVIS claim reconciliation](scivis.md) — dependency-free descriptive claim audit and metamorphic checks (`tools/scivis.py`, `tools/test_scivis.py`)
- [Tool Atlas & reuse governance](../collections/tool-reuse.md) — [execution receipt](../collections/tool-reuse-execution.md), synthetic Matplotlib baseline probe (`python tools/tool-reuse-probes.py`), and optional visual regression example (`tools/test_tool_reuse_visual.py`). No package installation, hosted CI or automatic adoption.

## Shared primitives & running all tests locally

Shared zero-dependency helpers live in `tools/lib/` (Node ESM: `color.mjs`, `common.mjs`) and `tools/azml_py/` (Python stdlib: `io_safe.py`, `svg_safe.py`, `color.py`) so all top-level CLI scripts stay thin and consistent.

```bash
node tools/run-tests.mjs
python -m unittest discover -s tools -p "test_*.py" -v
```

## A small project manifest

Export generates an example, initially with unresolved rights and all reviews not checked. For another project create `azml-project.json` manually: version 1, medium (editorial/scientific/artistic), status (draft/review/release-candidate), intent, assets (path, sha256, source, rights, rightsNote; attribution for licensed/public-domain/permission; widthMM and heightMM for SVG), exceptions (decision, reason), review. Rights choices: original, licensed, public-domain, permission, pending. A scientific project also declares encoding.relationship (categorical/sequential/diverging/cyclic/none), map, version, normalization, units, missing, outOfRange, center or period as relevant, redundantEncoding for categorical, reason for none. Never use the artistic hue generator as an ordered scientific scale. Optical manifests additionally bind the model digest and settings.

See [governance](governance.md) for the distinction between objective checks and human review. No fixed palette, aesthetic scoring, automatic publication or release approval.

Run the optional tests with `node --test tools/core.test.mjs`. The CLI integration test uses a temporary directory and synthetic review declarations, not real approvals.

## Editable study exports

Every command takes `--out NEW_DIRECTORY` and optionally `--width-mm`. Defaults match the browser study parameters. Outputs are artwork plates (not full web pages or chart legends), with native SVG shapes and embedded settings, companion manifests, and no external CSS. The comparison export places two fields side by side with a 20-unit gap.

| Study | Specific options (examples) |
|---|---|
| phyllotaxis | --stage 4 --angle 137.5 |
| permutation | --shift 2 |
| intervals | --increment 23 |
| branching | --angle 29 |
| fields | --wavelength 78 |
| color-context | --mode transparency --left '#294D68' --right '#FDF4E8' --target '#A395B7' --opacity 60 |
| chromatic-worlds | --left systematic --right spectral |

Phyllotaxis, permutation and fields also accept `--palette systematic|spectral|mineral|nocturnal`, `--mechanism discrete|cycle|hue|original`, `--phase 0`, `--saturation 85`, `--ground light|dark`. Chromatic worlds uses palette names in left/right (including original), shared mechanism (without original), phase and saturation. Inactive color options behave as in the browser. Interval and branching retain their original colors. Unknown options and out-of-range settings are rejected.

```bash
node tools/azml.mjs export --study fields --wavelength 78 --palette spectral --mechanism cycle --phase 25 --out ./field
node tools/azml.mjs check --project ./field
```

Replaying a generated manifest checks the combined digest of the shared engines, serializer and tokens, plus the reconstructed SVG bytes. Changing the master intentionally requires creating a new derived asset with honest provenance rather than claiming an exact generated replay. Review fingerprints remain declarations, not approval. Scientific context now includes [figure review](../style/figure-review.md).
