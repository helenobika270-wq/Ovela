# Live financial data

The approved static frontend now calls `POST /api/portfolio`. The Vercel Node function retrieves Solana wallet balances and CoinGecko market quotes. No key is sent to the browser. Wallet connections do not depend on pricing.

## Required configuration

In Vercel → project **ovela** → Settings → Environment Variables, add **COINGECKO_API_KEY** with your **Pro API key** to **Production** (and Preview if needed). Mark it sensitive. Redeploy the existing project after adding it. Do not use a public-prefixed variable or paste the key into chat/source files. CoinGecko wallet balances require Analyst, Lite, Pro or Enterprise access; a Demo key is insufficient.

Production key configured by the owner and verified on 2026-12-12: live wallet balances and market quotes work. The key was not read, decrypted or printed during verification.

## Data guarantees and limits

- Connected and tracked addresses are deduplicated. Up to two wallets, ten pages of 100 tokens per wallet; larger wallets return unavailable rather than a truncated total. No minimum-value or token-type filters are applied.
- Manual SOL, USDC, USDT, BTC and ETH use explicit CoinGecko IDs. Wallet tokens use returned coin IDs. Prices are requested directly in the chosen supported currency, including USD, EUR, GBP, NGN and ZAR. Unlisted wallet tokens retain upstream USD values only when viewing USD; other currencies remain unavailable rather than assuming a stablecoin peg or FX rate.
- Quantities remain decimal strings; valuation arithmetic uses JavaScript numbers and is display-grade, not accounting precision. Missing, stale, failed or partial data never becomes a zero total. All sources must succeed and every asset must be valued for a full total.
- Official CoinGecko image hosts are allowlisted; unsupported tokens show an initial fallback. Metadata does not imply legitimacy or a risk assessment.
- Upstream responses are cached for 60 seconds, currency support for one hour, with in-flight deduplication and bounded memory. The browser refreshes every two minutes while visible. Responses to the browser are private/no-store. HTTP 429 is honored with a bounded cooldown. Per-instance request limits are not a distributed abuse-control system; configure Vercel Firewall limits before broad public release.
- This endpoint returns current fungible-token holdings, not a complete accounting of DeFi positions or NFTs. Manually entered holdings are additional entries; users should not re-enter holdings already tracked through their wallet.

## Historical performance

CoinGecko wallet balances supply current holdings, not a historical portfolio-value series. `history: []` and `historyStatus: unavailable` are deliberate. The existing chart accepts timestamped portfolio valuations and filters them correctly, but no token price series is substituted for portfolio history. A durable snapshot store or a transaction reconstruction service is required to activate genuine history. Deposits/withdrawals must be separated before reporting investment returns.

## Local run

Set `COINGECKO_API_KEY` privately in your shell environment, then run `npm run dev` from this directory. Open http://localhost:4282. Without the key the app shows unavailable data while preserving wallet connection functionality. Run `node --test tests/portfolio.test.mjs` for isolated service tests; fixtures never enter the application.
