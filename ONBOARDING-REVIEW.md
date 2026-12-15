# Ovela mobile onboarding review

Approved welcome: `http://localhost:4282/public/prototypes/welcome/direction-b.html`
Screen sequence and error-state gallery: `http://localhost:4282/public/prototypes/onboarding/index.html`
Direct asset setup: `http://localhost:4282/#onboarding/assets`

## Active sequence
1. Bring your wealth together: Connect wallet, Track wallet address, Add manually, or Skip for now.
2. Optional setup branch. Each branch returns to the method screen or continues to currency.
3. Make it familiar: searchable USD (default), EUR, GBP and NGN. Continue opens the existing Home screen.

Name, financial focus, avatar/theme personalization and introductory sheet are not part of the active onboarding. Legacy components remain available in source; Home/Protect/Grow/Goals and the approved Direction B HTML/CSS/JS were not edited.

## Functional boundary
- Manual holdings: asset and positive quantity validation; add/remove; saved in sessionStorage in this tab. No live prices, valuations or portfolio rendering have been added to Home.
- Public address: base58 decoded-length validation (32 bytes), asynchronous lookup loading, timeout/failure and explicit save-for-later. The `/api/holdings` service is NOT implemented. No balances or successful live tracking are simulated. Saved addresses are a local watchlist only. A production implementation needs a validated Solana RPC/indexer adapter, endpoint response contract, retry/rate-limit behavior and holdings reconciliation before enabling live success.
- Wallet: real injected Phantom provider `connect()` is requested only on tap. Requires the browser extension or Phantom in-app browser and user approval. Missing provider, rejection and failure are explicit. No signing or transaction requests. The connection stores the returned public address; holdings sync is not connected. Mobile universal links and additional wallets are not implemented. Reference: https://docs.phantom.com/solana/integrating-phantom
- Currency: display preference only; no exchange-rate integration or conversion.
- No compulsory name, account, authentication, KYC, payment or deposit step.
- Still the existing standalone HTML/CSS/JavaScript app, not Next.js/TypeScript/Tailwind. No architecture migration in this scoped refinement.

## Validation
Reviewed all mobile screens at 390 × 844, plus 320px/375px overflow checks. Verified branch navigation, invalid/valid inputs, loading/error states, local persistence and reload, holding removal, search/empty results, currency selection, skip, completion without a name and navigation to unchanged Home. Wallet approval/rejection tests use a test double; a real user-approved wallet connection was not exercised. Confirmed protected welcome files, shared styles/components and shell view source hashes unchanged.

## Run locally
From `outputs/ovela`: `node public/prototypes/welcome/server.mjs` (port 4282).
The standalone `Ovela.html` export is historical; use the live server for this updated flow.

## Motion
Reused existing 160ms button press feedback. New selection rows use the same token for pointer feedback, with keyboard and reduced-motion gating. Functional data and input screens do not animate in.

## Asset and wallet screen refinement
The asset-choice and connection screens now use the supplied stacked-card composition and official-source logos. Review: http://localhost:4282/public/prototypes/onboarding/refined.html

Phantom's injected provider fallback is retained. Phantom, Solflare and Backpack are supported through detected Solana-compatible Wallet Standard providers using the unmodified, vendored @wallet-standard/app 1.1.0 registry (Apache-2.0 license included). A wallet must register `standard:connect` and Solana chains before that connection path is available. Missing-provider and rejected-approval states remain explicit; no successful connection is simulated. Real approval still requires a compatible extension or wallet browser. Live holdings sync remains unimplemented. Tests use provider test doubles; installed user wallets have not been exercised.

Official logo downloads, preserved without redrawing/recoloring:
- Phantom: https://phantom.com/_web_platform_assets/favicon.svg
- Solflare: https://www.solflare.com/wp-content/uploads/2024/11/App-Icon.svg
- Backpack: https://backpack.exchange/marketing/brand/assets/symbol/backpack-symbol-color.svg
- Registry source: https://unpkg.com/@wallet-standard/app@1.1.0/lib/esm/wallets.js

The hero currencies USD/EUR/GBP/ZAR are illustrative; this scoped change does not modify supported currency selection. Only asset-choice and connection styling/markup were refined; public address, manual holdings and currency screens are visually regression-checked against their previous render.
