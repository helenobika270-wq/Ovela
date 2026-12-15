# Onboarding cleanup and remaining steps — 12 December 2026

Production: https://ovela-tau.vercel.app
Vercel deployment: dpl_8tUVG4d5p4RpGUYAGZHatDVtzP1R
Existing project: prj_K2A2rD4Kl1jgyZsWX12uDLaUzEMk

## Completed
- Get started is the only welcome entry. The former secondary action was removed without moving the approved logo, illustration, headline or primary button.
- Root and retired dashboard routes enter the approved welcome; old onboarding paths fall back to asset selection. Obsolete prototype HTML routes redirect to the approved welcome. Reusable legacy functions and assets remain local, disconnected from the active journey.
- Working wallet providers, official logos and mobile handoff generation remain unchanged. Success retains the actual public wallet address and continues to the newly refined display-currency screen.
- Track wallet address: format validation, checking/error/saved states, protection against continuing with an edited unsaved address, explicit live-holdings limitation.
- Add manually: existing asset choices, positive decimal quantities, save/remove holdings and persistence in the current tab.
- Choose display currency: USD default, searchable global currencies including ZAR, selected currency persistence, accessible native radio controls.
- Completion saves preferences and remains in onboarding. Home and all dashboard modules are still disconnected.

## Verification
Mobile visual inspection at 390 × 844; viewport checks at 320 and 430px. Approved asset and wallet screens pixel-identical; welcome element positions unchanged after removing Explore. Automated wallet state tests use isolated test doubles only. Validation, save/edit/remove, search, reload persistence, unavailable-wallet sheets, obsolete-route guards and production handoff links tested. Deployed files verified against local SHA-256 hashes.

## Limits
Public addresses are checked for valid Solana address format, not blockchain existence or asset ownership. Live holdings, prices and currency conversion are not integrated; no balances are fabricated. Data remains in the current browser tab (session storage), with in-memory fallback if storage is unavailable. A backend and market-data integration remain outstanding. User has confirmed physical-phone opening for Phantom and Solflare; this update leaves that provider/handoff code unchanged.

## Review links
- Welcome: https://ovela-tau.vercel.app/welcome.html
- Methods: https://ovela-tau.vercel.app/#onboarding/assets
- Wallet: https://ovela-tau.vercel.app/#onboarding/connect
- Address: https://ovela-tau.vercel.app/#onboarding/track-address
- Manual: https://ovela-tau.vercel.app/#onboarding/manual-assets
- Currency: https://ovela-tau.vercel.app/#onboarding/display-currency

## Four-journey update
Connect Wallet, Track Address, Manual Assets and “I’m new to crypto” all lead to preferred currency, then a minimal Home handoff. This is not the old dashboard or a redesigned dashboard: it confirms saved setup and explicitly states that the Home dashboard is not available in this preview. Manage your setup lets users add or connect a wallet later. A future approved Home implementation can replace this boundary.
The new-user path has no wallet requirement. Currency rows include country/region identifiers and searchable names. USD, EUR, GBP, NGN and ZAR are included along with CAD, AUD, JPY, CHF and INR. Preferred currency and journey choice persist in the tab. Provider and handoff modules are unchanged.
All four journeys, validation, currency selection, no-wallet entry and reload persistence were tested, alongside all three wallet state paths using isolated test doubles. Reviewed mobile composition at 390px; checked 320px and 430px for overflow. Existing market-data and persistence limitations still apply; no investments or balances are simulated as real.
Production deployment: dpl_pQ8JbFh1brVaz49xHF7GLSvb8G86 at https://ovela-tau.vercel.app.

## Home dashboard implementation
Approved Home hierarchy now replaces the setup-only handoff. Two states share the same indigo/Geist system: saved assets/wallet sources show an honest portfolio/data-unavailable overview; users without assets receive discovery and introductory guidance, without zero balances. Manual quantities are shown as user-entered, never as priced wallet data. No chart series, returns or risk scores are invented. Performance time filters have an empty-history state until a historical-data provider is configured.
Home has currency preference editing, privacy toggle, notifications/settings panels, existing Add Assets navigation, asset list/View all, factual stablecoin identification (without exposure calculations), Protect and Grow entry panels, and locally saved goals. Protect/Grow remain lightweight panels, not full experiences. Full Goals allocation/progress is also deferred.
Currency completion uses a sticky safe-area-aware footer and dynamic viewport sizing. Development-only wording was removed from active input copy. Necessary data-availability notices and the welcome's illustrative-UI accessibility label remain.
Verified onboarding-to-Home, both states, manual quantities, visibility, goal save/reload, currency persistence, section panels, time filters, footer bounds, and 320/390/768px widths. Wallet state regressions continue to use isolated provider test doubles; production contains no success mocks.
Blockers: no live holdings/pricing/history feed, verified investment catalog, risk engine, notification service or server persistence. Home intentionally reports missing data. Saved onboarding and goals remain in browser session storage.

## Home refinement: balances, history and feature carousel
Portfolio totals use two-decimal currency formatting. An empty locally tracked portfolio displays zero; a wallet/address/manual holding without a complete valuation displays a compact unavailable state. Loading and failed data states remain explicit. No live zero is inferred from missing data or a currency mismatch.
`mountHome` accepts optional `portfolioData`: `{status:'ready', complete:true, currency, total, asOf, empty?, history:[{time,value}]}`. Values must be finite, nonnegative and in the selected currency. `empty:true` with a confirmed zero enables an empty-wallet reference chart; actual history takes precedence. `status:'loading'` and `status:'error'` support pending/error UI. No production sample-data mode or feed is enabled.
The SVG chart has a subtle indigo fill, filtered actual timestamps, pointer/keyboard tooltips, period performance from available points, and privacy handling. A flat zero line is an empty-portfolio reference, not fabricated historical observations. Populated screenshots use clearly labelled isolated test data.
Grow/Protect cards appear immediately after primary actions, with approved coins/star assets, native swipe/scroll snapping, manual indicators and approximately five-second auto rotation. Auto rotation pauses on focus, pointer interaction, hover, open dialogs, hidden/offscreen pages, explicit Pause and reduced motion. Timers/listeners clean up on rerender/unmount.
Your wallets uses matching provider logos and shortened addresses. Goals have a single clear first-goal CTA. All existing sheet close controls are transparent, neutral grey, 22px icons with 44px touch targets; dismissal behavior is preserved.
Tested known/empty/unavailable/loading/currency mismatch, chart tooltips/ranges/privacy, carousel automatic/manual/pause/reduced-motion behavior, wallet logo matching, close-button appearance/touch size, 320/390/768px layouts, wallet connection regressions and existing goals/currency persistence. The local timestamped history contract still needs an actual server-side portfolio/pricing/history integration.
