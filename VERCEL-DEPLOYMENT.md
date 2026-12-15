# Vercel deployment

Stable app: https://ovela-tau.vercel.app
Connect Wallet: https://ovela-tau.vercel.app/#onboarding/connect
Approved welcome: https://ovela-tau.vercel.app/public/prototypes/welcome/direction-b.html

Project: ovela (`prj_K2A2rD4Kl1jgyZsWX12uDLaUzEMk`)
Team: helenobika270-8308s-projects
Deployment: `dpl_EoQ46fqoHPQErEq7Nk54SfP1wHAQ` — production, READY.

All 50 static files were verified against local SHA-256 hashes. No approved screen or client functionality changed. External headed Chrome verified public access without Vercel login at 390 × 844. Mobile emulation verified official Phantom, Solflare and Backpack browse links target this deployment's Connect Wallet route. No API keys or environment files were deployed; build scripts and manifest are not served.

## Test
Mobile: install the chosen wallet, open the Connect Wallet URL in Safari or Chrome, select the wallet and tap Open [wallet]. In the wallet browser, select the wallet and approve the connection. Confirm the real shortened public address and tap Continue. If OS app linking does not open the wallet, paste the same URL into its built-in browser.
Desktop: enable and unlock the chosen wallet extension in Chrome, open the Connect Wallet URL, select it and approve. Also try rejecting or cancelling to verify recovery.

Connections request public account access only. No transaction, seed phrase, private key or message signature is needed. CoinGecko is not required. Real approval and physical-device OS handoff have not been performed by the agent.

Mobile handoff derives its destination and referrer from the current HTTPS origin. The supported browse mechanism opens Ovela in the wallet's browser; provider responses resolve there, so it does not require a separate external redirect callback endpoint.

## Hosting and future deployment
Vercel stores the complete built static artifact; hosting does not depend on this computer or a tunnel. The first deployment imported a checksum-verified snapshot during its build. For subsequent deployments, `vercel.json` and `vercel-build.mjs` build directly from these local sources. From this directory, link the existing ovela project in the above team and run `vercel --prod` with an authenticated CLI. Do not create a replacement project.

Latest production update: dpl_8tUVG4d5p4RpGUYAGZHatDVtzP1R, same https://ovela-tau.vercel.app. See ONBOARDING-CURRENT-REVIEW.md for the current active routes and verification; obsolete prototype HTML URLs now redirect to /welcome.html.

Home production deployment: dpl_FcpbDkMqrszfqPuQ7fVKyKR7RHrt at the existing https://ovela-tau.vercel.app project. Home module uses scoped h-* styles; approved onboarding untouched except currency safe-area footer and removal of obsolete limit-copy wording. Token logos are unchanged cryptocurrency-icons 0.18.1 assets; provenance/license are stored under public/assets/tokens.

Home refinement production: dpl_4AWMijtjy3XyR33uLr1EmHLAbzAH — existing https://ovela-tau.vercel.app project. Chart and portfolio data contract are in src/portfolio-chart.js; carousel lifecycle in src/home-carousel.js. No live data source or demo snapshot is wired into production. See ONBOARDING-CURRENT-REVIEW.md for tests and remaining integrations.
