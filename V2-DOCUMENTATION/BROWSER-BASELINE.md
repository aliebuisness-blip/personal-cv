# Browser baseline

On 2026-12-02, the V1 source at `22c1d2c` rendered all six direct routes using isolated synthetic projects, services and contact information. The admin view was signed out. Edge ran headless through the existing Playwright Core installation. Chrome DevTools MCP could not start because Google Chrome was absent.

Each route was loaded at 375 × 812, 768 × 900 and 1440 × 900 CSS pixels. All 18 visits reached an h1. The browser recorded zero console errors, uncaught exceptions, failed HTTP statuses or external-host attempts. Every page's document width equaled its viewport width. V1 contains overflow masking that can hide clipped children. Each public route had one main landmark. The admin sign-in route had zero. The mobile hero screenshot shows the portrait beginning below the three vertically stacked calls to action.

The [measurements](evidence/baseline/results.json) and [18 viewport captures](evidence/baseline/) form the V1 comparison set. DOMContentLoaded was 60–179 ms on a loopback development server. Field Web Vitals, authenticated CRUD, keyboard journeys and screen-reader behavior are outside these initial measurements.

## Repeat locally

The capture uses a strict loopback Vite server, synthetic configuration, a read-only REST fixture and a browser context that denies requests to other hosts. Run from the project root with the installed dependencies and a local copy of Playwright Core and Edge.

```powershell
$env:PLAYWRIGHT_CORE = "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core"
node tests/browser/capture.mjs V2-DOCUMENTATION/evidence/current 375,768,1440
```

On another workstation, point `PLAYWRIGHT_CORE` at its Playwright Core installation. The default browser channel is `msedge`. Set `BROWSER_CHANNEL=chrome` to use installed Google Chrome. The final parameter accepts comma-separated viewport widths.
