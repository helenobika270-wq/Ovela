# Connect Wallet — current review

Public preview: https://willow-cultures-purchased-tags.trycloudflare.com/#onboarding/connect
Local preview: http://localhost:4282/#onboarding/connect

The public preview is a temporary Cloudflare HTTPS tunnel. Keep this computer, the local server and tunnel running. Restarting the tunnel generates a different URL. No authentication is required to open the preview.

## Implemented
- Genuine Wallet Standard and injected-provider connection requests for Phantom, Solflare and Backpack. No transactions, message signatures, seed phrases or private keys requested.
- Existing unavailable-wallet installation sheet retained. Mobile users on public HTTPS get the provider's official wallet-browser handoff link, returning to Connect Wallet within that wallet browser.
- Awaiting approval sheet: official logo, “Connect to [wallet]”, requested approval copy, loading indicator and Cancel connection.
- Success sheet: “Wallet connected”, official logo and name, shortened actual provider-returned public address and Continue. The full address is retained in the session record.
- Rejected/failed sheets: clear errors, Try again and Choose another wallet. Approval timeout is two minutes. Cancellation ignores late responses; it cannot dismiss an external wallet's own pending prompt.
- Connection success does not depend on CoinGecko, API credentials or holdings retrieval. No balances are requested or fabricated.
- Existing currency continuation retained. No other onboarding features or approved designs changed.

## Verification
- Public URL returns HTTP 200 and loads in installed external Chrome, including a headed browser run outside Codex preview.
- Screens inspected at 390 × 844. Other onboarding screens remain pixel-identical and protected welcome files retain their hashes.
- All three providers tested through isolated test doubles: awaiting approval, cancellation, ignored late success, rejection, retry, failure, another wallet, successful address rendering and Continue.
- Mobile emulation verified each official handoff URL carries the public HTTPS Ovela Connect Wallet route. Desktop unavailable-wallet sheet verified on public URL.
- No actual wallet extension or physical phone wallet was available for end-to-end approval testing. Real approval, OS app switching and wallet-browser behavior remain to be verified by the user with their installed wallets. Test doubles exist only in local test scripts, never in the served product.

## Running
Local server: `node outputs/ovela/public/prototypes/welcome/server.mjs`
Public tunnel: `.\work\cloudflared.exe tunnel --url http://127.0.0.1:4282 --no-autoupdate --protocol http2`

The existing standalone HTML/CSS/JavaScript architecture is unchanged.
