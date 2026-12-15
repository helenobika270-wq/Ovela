# Acceptance verification — 14 December 2026

Production: https://ovela-tau.vercel.app
Deployment: dpl_5Qd9fYtuT3UqhUJnZdLyPNLj1NGE — READY

## Implemented and functionally verified

| Requirement | Evidence |
| --- | --- |
| Dedicated Add assets sheet | Home and Protect navigation tested locally and in production; four options, origin return. |
| Neutral close controls | Touch interaction tested for transparent background, no outline and >=44px target; keyboard focus retained. |
| Explore without a wallet | Production browser with no wallet and no holdings searched Chainlink and watched it. |
| Genuine, undistorted logos | Actual CoinGecko logo images loaded; square dimensions/object-fit contain checked in discovery and Home at 375/390/430px. |
| Search beyond defaults | Actual Chainlink search, official metadata and quote verified; USDC Solana contract lookup verified. |
| Persistent watchlist additions/removals | UI save/remove, new-tab restoration, reload and real browser process restart tests passed in an isolated profile. |
| Watchlist does not affect balances | Holdings remain unchanged; watchlist never enters portfolio API payload. |
| Manual live valuation | Actual CoinGecko quote/quantity totals tested for USD/EUR/GBP/NGN/ZAR; production UI preview/save tested. |
| Stablecoin exposure | Real quotes for isolated manual USDC/SOL quantities compared with rendered total and percentage. |
| Historical chart | Production genuine USDC history rendered; regression covers all filters, keyboard tooltip and peg line. |
| Hypothetical simulator without holdings | Production zero-holdings detail view can enter quantities without adding assets. |
| 1,000 USDC / 5% | Exact $950 simulated value and $50 potential loss from intended peg asserted. |
| Dynamic scenario | 2,500 / 12% yields $2,200 value and $300 loss; baseline and target price update; invalid quantity/percentage states tested. |
| Hypothetical isolation | Setup holdings remain empty, Protect exposure remains zero, no purchase/receipt implied. |
| Wallet/Home regression | All three adapters pending/cancel/late approval/rejected/retry/success tested with isolated doubles. Production handoff URLs, Home navigation, real valuation and logos verified. |
| Mobile responsiveness | 375/390/430px rendered and inspected; no horizontal overflow; logo proportions and controls checked. |
| Ownership overlap | Duplicate connected/tracked address fetched once. Manual entries tagged to a tracked source wallet are excluded server-side; failures remain unavailable, not false zero. UI blocks already tracked source addresses and asks confirmation for separate manual holdings. |

16 domain/server tests passed. Full production static snapshot (64 files), approved welcome and retired prototype redirects verified.

## Implemented but not freshly verified on physical hardware

Fresh Phantom, Solflare and Backpack approvals on a physical phone or installed extension. Automated adapter-state tests and actual mobile handoff URL checks passed; no real connection was fabricated.

## Limits / remaining blockers

No deployment or API blocker. Ownership overlap cannot be established from a matching ticker alone: unlabelled external/manual holdings require user confirmation; optional source address enables reliable matching when a wallet is connected later. Watchlists persist on the same browser/device, not across accounts/devices; storage failure is disclosed. Hypothetical peg scenarios are explicitly denominated in USD and leave the selected portfolio currency unchanged. No Grow/Goals implementation or approved-screen redesign.
