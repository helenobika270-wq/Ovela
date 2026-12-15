# Ovela design system — approved constraints

This file records the user's fixed identity, not a proposed direction. Skills and reference products must never override it.

## Identity
- Lowercase wordmark: **ovela**. No additional symbol or punctuation.
- Tagline: **Wealth, with clarity.**
- Typeface: self-hosted **Geist**, variable weights 100–900, under SIL Open Font License.

## Tokens
| Role | Token | Value |
|---|---|---|
| Primary | `--primary` | `#6558D3` |
| Soft lavender | `--lavender` | `#DDD9FA` |
| Deep ink | `--ink` | `#26243B` |
| Canvas | `--canvas` | `#F7F6FB` |
| Surface | `--surface` | `#FFFFFF` |
| Secondary text | `--muted` | `#737386` |
| Border | `--line` | `#E9E7F0` |

Atmospheric lavender gradients support the supplied dimensional frosted-glass imagery. Green has no brand role and is reserved for positive financial performance.

## Mobile composition
390×844 is the primary review viewport. The welcome-only refinement uses the lowercase wordmark, left-aligned exact tagline and user-supplied supporting copy above the orbital centerpiece. No help icon or segmented selector. Primary action: Get started; secondary: Explore Ovela. One small demo disclosure remains. No autoplay, marketing sections or desktop split hero. Main actions remain in the lower part of the screen. A dedicated src/welcome.css isolates this refinement from all other screens. Short-phone layouts reduce image size to preserve both actions without unnecessary scrolling.

Onboarding uses four full-screen steps with one primary decision each. Back, save/exit, reload/resume, review edits, and reset preserve the prior logic. Contextual information and reset confirmation are bottom sheets using the native dialog element for focus containment, background inertness and Escape dismissal. No unimplemented swipe affordance.

## Components and motion
16px button/input radius; 56px primary buttons; 44px utility targets; bottom sheet 28px top radius. Icons use one consistent outline SVG family. Buttons use 160ms scale-to-.97 press feedback. Pointer onboarding transitions use transform/opacity for 200ms with cubic-bezier(.23,1,.32,1). Keyboard actions are immediate. Reduced motion removes translation and press scaling. The art selector uses a brief opacity fade, no automatic carousel.

## Responsive behavior
Build mobile first. At 600px the welcome/onboarding retain a centered, narrow app composition. At 1024px only the application shell adopts a sidebar. Primary navigation remains exactly Home, Protect, Grow, Goals. Wallets, Activity, Notifications, Profile and Settings are secondary. No complete financial modules in this phase.

## Asset provenance
`public/assets/ovela-original.png`: unchanged copy of user-supplied `C:/Users/HP/Downloads/ovela.PNG` (2172×724, RGBA).
`track.png`: original rectangle x=0,y=0,w=724,h=724.
`protect.png`: original rectangle x=724,y=0,w=724,h=724.
`grow.png`: original rectangle x=1448,y=0,w=724,h=724.
No generated replacements, recoloring, alpha manipulation or redraws. These lossless PNG crops intentionally preserve the original atmospheric edges.
`geist.ttf` and `OFL-Geist.txt`: official google/fonts Geist distribution.

## Welcome asset refinement
`track-welcome.png` is a welcome-only image-tool edit of `track.png`, requested to remove surrounding haze and shadows while retaining the orbital subject. It is not a lossless extraction; the original `track.png` remains unchanged for other screens. The derived image uses transparency, no CSS blur, glow, shadows, opacity fade or overlays. Source prompt/provenance is in the adjacent JSON sidecar.

## Current review boundary
Only the welcome screen is being refined. Do not modify the next onboarding screen until the user approves this screen. The currently delivered project remains standalone HTML/CSS/JavaScript, not Next.js/TypeScript/Tailwind.

## Current active onboarding — 12 December 2026
This supersedes earlier prototype descriptions. Approved welcome is Atmosphere (soft indigo/lavender), with Get started only. Removing Explore preserves all other element positions. Assets and Connect Wallet retain their approved rendered designs. New functional forms use the wallet screen's back header, progress treatment, 34px Geist heading, white bordered inputs, existing buttons, and no ornamental illustrations. Public address format validation, manual quantities and searchable global display currencies save to the current tab. Completion must not open Home. Legacy views, assets and utilities remain in source but are disconnected from the active route allowlist.
