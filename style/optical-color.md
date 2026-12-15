# Optical color — light as material

[Light as material](../studies/light-as-material.html) is an original interactive study of three idealized optical mechanisms. Unlike the artistic HSL and palette rules, the display colors begin with wavelength-dependent intensity.

## Models

- **Single film:** air / dielectric film / dielectric substrate (index 1.52). Snell's law gives the internal angle. The complex reflection amplitude uses interface Fresnel coefficients and the round-trip phase 4πnd cos(θfilm)/λ, including repeated reflections. The model averages s- and p-polarized power reflectances. Film index 1.2–2.1; thickness 0–1000 nm.
- **Multilayer:** 1–8 alternating high (2.1) and low (1.45) index quarter-wave pairs on the same substrate; layer thickness λ₀/(4n). The same reflection recursion accounts for multiple coherent interfaces. Design wavelength 420–700 nm; this is a generic dielectric stack, not a measured nacre or butterfly structure.
- **Diffraction:** eight uniform slits, pitch 700–1600 nm, slit width 0.35 times pitch. Normal illumination, scalar Fraunhofer array factor multiplied by the slit envelope; intensity relative to the zero-order peak. It does not predict diffraction efficiency or polarization effects.

Each plate samples 36 horizontal parameter values and 20 external angles from 0° to 65°. The spectrum uses 81 wavelengths at 5 nm intervals from 380 to 780 nm. The outline marks the nearest grid cell; the displayed spectrum and swatch use the exact slider values.

## Spectrum to display color

Integrate intensity times relative Planck spectral radiance against the asymmetric Gaussian CIE 1931 observer approximation from Wyman, Sloan & Shirley (2013), using trapezoid endpoint weights. Normalize by the illuminant's Y integral (unit-reflectance reference); apply an explicitly labeled exposure multiplier, then the standard XYZ-to-linear-sRGB matrix and sRGB transfer function. Clamp out-of-gamut channels and report the clipping flag and number of affected plate cells. No per-cell intensity normalization or arbitrary hue mapping.

The illuminant is a blackbody, **not D65**, even at 6500 K. There is no chromatic adaptation. Observer fits, truncated sampling, nondispersive refractive indices, ideal interfaces, and display gamut all limit accuracy. The result is a model-derived artistic preview, not a measured spectrum, calibrated reproduction, physical pigment model, or inference about biological structure. For quantitative use, compare against tabulated CIE functions and measured optical constants/illumination, run convergence checks, and compare reflectance against an independent solver or measurements.

## Sources

- [OpenStax, Interference in Thin Films](https://openstax.org/books/university-physics-volume-3/pages/3-4-interference-in-thin-films).
- [OpenStax, Diffraction Gratings](https://openstax.org/books/university-physics-volume-3/pages/4-4-diffraction-gratings).
- [Structural color generation: from layered thin films to optical metasurfaces](https://pmc.ncbi.nlm.nih.gov/articles/PMC11501295/) — broader material context and spectral color calculation.
- [Color Simulation of Multilayered Thin Films Using Python](https://www.mdpi.com/2076-3417/15/9/4814) — coherent thin-film reflection formulation.
- [Wyman, Sloan & Shirley, Simple Analytic Approximations to the CIE XYZ Color Matching Functions (2013)](https://jcgt.org/published/0002/02/01/) — Eq. 4 observer approximation.
- [CIE official color-matching data](https://www.cie.co.at/datatable/cie-1931-colour-matching-functions-2-degree-observer) and [CIE datasets](https://www.cie.co.at/data-tables) — future higher-fidelity integration.

Next possibilities: calibrated CIE-table integration, dispersive materials, comparison with spectra from a real optical sample, spatial thickness gradients and editable art export. Keep artistic exposure independent of scientific reflectance plots.
