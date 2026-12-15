# Token validation receipt

Draft 0.1.0. The same validation function was executed in the connector's JavaScript runtime against the authored tokens, before commit. 7 contrast pairs passed; a planted white-ink defect was rejected. Formula: WCAG relative luminance and contrast ratio; 4.5:1 minimum for listed text pairs. This is not a whole-interface accessibility certification.

| Foreground / background | Ratio |
|---|---:|
| ink / paper | 13.189:1 |
| secondary / paper | 5.985:1 |
| action / paper | 8.389:1 |
| onAction / action | 8.914:1 |
| ink / white | 14.016:1 |
| ink / dustyBlue | 7.704:1 |
| ink / cream | 12.87:1 |

Node replay: `node tools/check-tokens.mjs`. Wrapper not run on a checkout. CSS generated from same tokens during preparation; independent drift check pending. Browser rendering, typography availability, print, CVD, keyboard and mobile QA pending. No CI added yet. No third-party assets or fonts.
