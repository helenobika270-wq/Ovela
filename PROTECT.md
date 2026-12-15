# Protect

Operate surface extending the approved Home visual system. Mobile target 390 × 844. Overview order: title and subtitle, supported stablecoin exposure, owned stablecoins, market watchlist, monitoring explanation and CoinGecko attribution. Details: USD price/status, peg-reference historical chart, market/holding facts, explanation, hypothetical depeg simulator. Existing tokens, Geist, spacing and bottom navigation are retained. No new raster artwork.

## Data contract

`GET /api/protect` uses the existing server-only CoinGecko client for USD market prices, market caps, 24h volume and official image URLs. The explicit catalog is USDC (`usd-coin`), USDT (`tether`), DAI (`dai`), PYUSD (`paypal-usd`) and USDS (`usds`). Each targets 1 USD; issuer links are available in details. Other stablecoins, wrapped variants and lookalike tickers are not classified. Coverage is disclosed in the interface.

`GET /api/protect?id=<catalog id>&days=1|7|30|90|365` returns genuine CoinGecko market-chart prices, not portfolio performance. Market caching is 60 seconds; history caching is 5 minutes. Shared authentication, in-flight deduplication, timeout and upstream rate-limit handling remain server-side. No key appears in public assets.

Exposure uses `/api/portfolio` in the selected currency. Wallet/manual entries sharing the same CoinGecko ID are aggregated. Unknown portfolio data cannot produce zero exposure. A confirmed empty portfolio has zero exposure. Unknown assets outside this explicit monitoring catalog are not included in the stablecoin subtotal.

Absolute percentage deviation from the intended peg determines near peg (<0.5%), slight (0.5–<1%) and significant (≥1%). Prices older than 15 minutes are unavailable for status/simulation. These are price-monitoring labels, not safety ratings. Significant deviations get contextual in-app warnings; no background notifications or transactions.

Scenario target USD price = 1 × (1 − selected decrease / 100). Simulated value = current selected-currency holdings value × target USD price / current USD price. This holds quantities and exchange rates fixed. Change = simulated minus current; portfolio impact = change / current portfolio total. If the current price is already below the scenario target, the calculated change can be positive. No prediction, fee, slippage, liquidity or investment return is implied.

## Verification

Unit tests cover threshold boundaries, upward/downward deviations, identity mapping, aggregation, unknown vs empty, scenario arithmetic, stale prices and history validation. Browser review covers overview/details, time filters, keyboard chart, simulator, errors, currency changes, navigation and mobile widths. Authenticated live endpoints are verified after deployment without exposing or decrypting the key.

## Production verification — 12 December 2026

Deployed to existing ovela project, production alias https://ovela-tau.vercel.app, deployment dpl_F9QzxANgi55iC4aFcvu9dygmu2rk. Authenticated market data returned fresh prices and official image URLs for all five catalog assets; market caps and volume were available. Live USDC history passed 1D/1W/1M/3M/1Y; all other assets passed 1W. NGN exposure arithmetic and peg-relative hypothetical calculations verified using live quotes and isolated manual test quantities. External Chrome at390×844 exercised overview/details/tooltips/simulator and ZAR currency persistence to Home;320/768 widths checked. No client CoinGecko auth requests.59 deployed static files match local source snapshot.

11 service/calculation tests pass. Isolated browser fixtures additionally cover threshold warnings, stale/failed prices, empty and unknown portfolios, simulator validation, focus preservation, sleeping-tab refresh and neutral close buttons. Home and all three wallet state regression suites pass. Impeccable finish review: ship at reviewed scope; previous freshness/focus findings resolved. Existing DESIGN.md tokens preserved. No new image assets or image generation.

Limitations: monitoring catalog is explicit (not every stablecoin/bridge variant); exposure requires a complete portfolio valuation. Existing1000-token-per-wallet limit and non-USD unlisted-token valuation limits remain. Price history here is genuine token history; Home portfolio history remains separately unavailable until a real portfolio snapshot system exists. No background notification or trading functionality was added.
