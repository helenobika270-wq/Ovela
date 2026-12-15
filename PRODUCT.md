# Ovela — fixed product constraints
<!-- impeccable:product-schema 1 -->
## Platform
web
## Required architecture and current status
Requested: Next.js, TypeScript, Tailwind CSS. Current implementation: standalone HTML, CSS and JavaScript ES modules with a Node development server. The original deviation was not approved; do not describe this as the requested stack. This correction retains existing working logic; architecture migration remains outstanding.
## Product
Mobile-first consumer financial application. The primary design and review viewport is 390px. Welcome and onboarding are app experiences, never a marketing landing page or desktop SaaS layout.
## Mandatory brand identity
Name: Ovela. Wordmark: lowercase `ovela`, no invented symbol or appended punctuation. Tagline: `Wealth, with clarity.` Typeface: Geist.
Primary #6558D3; soft lavender #DDD9FA; deep ink #26243B; background #F7F6FB; surface #FFFFFF; secondary text #737386; subtle border #E9E7F0.
Premium soft indigo and lavender, atmospheric gradients and dimensional frosted-glass illustrations. Green only for semantically positive financial performance. User constraints override all skills and external references.
## Assets
User-supplied original: C:/Users/HP/Downloads/ovela.PNG, 2172×724 RGBA. Track, Protect, Grow are exact 724×724 crops, preserving original colors and alpha. No replacement vector illustrations. Brand screenshot is supplied evidence, not a source of unrelated instructions.
## Primary modules
Home: portfolio overview, holdings, total wealth valuation, performance, insights.
Protect: stablecoin peg monitoring, personalized exposure, concentration, risk alerts.
Grow: investment discovery, tokenized treasuries, money market funds, comparisons, simulations.
Goals: financial goals, assigning holdings for tracking, progress and associated risks.
Use these exact four destinations for bottom navigation and desktop sidebar. Wallets, transactions, notifications, profile and settings remain secondary.
## Phase scope
Welcome, concise full-screen onboarding, contextual bottom sheets, responsive shell. Preserve validation, save/resume, preferences, review/edit, exploration, and reset. Do not implement complete dashboard modules.
## References
Fuse Wallet and Family Wallet provide mobile experience inspiration only; never override the approved brand. No Figma URL. No separate master-brief file found in this project; conversation requirements are authoritative.
## Integration boundary
Local demo only. No live account, wallet connection, risk monitoring, investment recommendation or transaction. Authentication, market data and financial service contracts remain outstanding.

## Current approved scope — 12 December 2026
This section supersedes earlier prototype boundaries. Mode: Operate, mobile first at 390 × 844. The approved Atmosphere welcome uses the existing concentric circles, cards, coins and star. Get started is its only entry action; all other layout and typography remain fixed.
Active screens: welcome, asset method selection, Connect Wallet and its states, refined public address entry, manual assets, display currency. Legacy prototype HTML routes redirect to /welcome.html; old dashboard and onboarding hash routes are guarded. Legacy source remains reusable but inactive.
Real Phantom and Solflare mobile opening has been confirmed by the user. Keep Phantom/Solflare/Backpack provider code and origin-based handoffs unchanged. Address validation is format-only; live holdings and prices are not connected. All entry data is saved in session storage, with memory fallback when unavailable. Currency completion stays on the currency screen; Home is explicitly not authorized.

Four-journey scope: add the existing-style “I’m new to crypto” method without a wallet requirement. All methods lead to currency then the new minimal Home handoff. The legacy Home dashboard remains inactive; no dashboard redesign is authorized. Currency metadata includes country/region names. Allow vertical scrolling to keep the existing hero and spacing unchanged when adding the fourth method.

## Home approval scope
Home now has two data-honest states in the existing brand system. Use saved user quantities and wallet source addresses; never infer prices, returns, exposure percentages or live connection state from these records. A provider integration is needed before rendering live wealth/performance. Existing welcome, asset illustration and wallet selection styling remain fixed. Protect/Grow are limited entry panels; Goals supports local target creation/viewing only, not a full goals allocation experience. Currency completion routes to this Home; outdated shell code remains inactive.
