# Ovela Goals — research notes and direction

## Research findings

- **Fuse:** Its current product is framed as a personal finance app powered by Solana smart accounts, with the product hierarchy centered on managing money rather than crypto mechanics. The official site and App Store listing do not describe a dedicated savings-goals workflow, so Fuse informs Ovela's finance-first framing, calm hierarchy, and compact mobile composition rather than specific goal controls.
- **Monzo:** Savings Pots can be named, assigned optional targets, and tracked over time. Regular contributions are a separate, understandable cadence. Mobbin's Monzo pot-detail screen also surfaces management actions away from the primary progress information.
- **Revolut:** Personal and Group Pockets are explicitly for personal expenses and shared goals; setting a goal remains one configurable part of a Pocket rather than a separate product.
- **PiggyVest:** Target setup is purpose-first: goal description, category, amount, duration, and savings frequency. The categories and time plan help users translate an ambition into an actionable plan.
- **Wealthsimple:** Its broader app direction groups a user's financial picture around understandable summaries and savings progress. That supports using one clear aggregate overview rather than a grid of competing summary cards.

## Ovela design direction

Goals remains a planning ledger, not a wallet or deposit feature. A new user can create a goal before connecting a wallet. The empty state gets one compact hero using Ovela's existing transparent coin and metallic star assets. A populated overview leads with set-aside value and target totals, grouped by currency when conversion is unavailable, then shows active goals as compact category-tinted rows/cards. Goal detail leads with the recorded amount, target, amount remaining, and a horizontal progress rail with 25/50/75/100% markers. The horizontal rail keeps actual values and milestones readable on narrow screens without making the progress graphic compete with the financial amounts.

Creation uses one focused mobile form with live contribution planning and a pinned action. Goal progress comes only from a dated activity ledger; contribution, reduction, correction, edit, and removal all recompute the same total. Dates and contribution cadence use calendar arithmetic. A separate “Explore ways to grow” area can open Grow or the existing calculator with the goal's remaining amount/time and a 0% starting assumption. No goal contribution changes portfolio holdings. Asset linking is deferred until it can be represented without double counting.

## References

- [Fuse official site](https://fusewallet.com/)
- [Fuse App Store listing](https://apps.apple.com/us/app/fuse-solana-smart-wallet/id6470302252)
- [Monzo Savings Pots](https://monzo.com/savings-isas/instant-access)
- [Monzo Pockets](https://monzo.com/features/pots)
- [Revolut Pockets](https://help.revolut.com/help/app-features/vaults/what-are-revolut-vaults/)
- [Revolut on Pockets and goals](https://www.revolut.com/blog/post/meet-pockets-the-next-evolution-of-vaults/)
- [PiggyVest Target Savings](https://www.piggyvest.com/targets)
- [Mobbin — Monzo iOS savings pot detail](https://mobbin.com/screens/f33fa122-7435-4f7c-827c-5f21c125f133)
