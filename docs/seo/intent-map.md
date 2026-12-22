# Intent map: one page per search made by a pro

Written 2026-12-22 for task S4 of `docs/audits/2026-12-11-seo-geo-audit.md` ("One page per intent").

**Status: this is a map and a proposal. Nothing has been merged, redirected, retitled or relinked.**

**Update 2026-12-22 (after the owner's answer):** merges M1, M2, P1, P3 and P4 of section 4 are done
(pages removed, permanent redirects in `vercel.json`, internal links repointed). P2
(`/blog/how-to-create-nail-service-menu`) was declined and stays. The rest of this document describes
the site before those five merges.

The merges in section 4 need the owner's approval before any redirect. Retitles in section 3 touch
pages that already rank, so they also need her go (the audit's "after 12-20" rule).

## How this was built, and what it cannot tell you

- Read from the code on `main` (commit `9f76ac9`): the 30 commercial pages (`src/pages/seo` and
  `seoPages.ts`), 7 use-case pages, 16 feature pages, 17 tools, 15 glossary terms, `/pricing`, the home
  page, the blog home, `vercel.json` redirects, `scripts/generate-routes.mjs` (sitemap source), and
  the 231 articles in `src/pages/learn/articles`.
- Of the 231 articles, 170 are about running a beauty business and were read for this map. The other
  61 were only counted: 24 nail inspiration (`nail-inspo`) and 37 nail technique (`nail-education`).
- **Positions come only from the audit** (Search Console, 28 days to 2026-12-09). Everywhere else the
  position is written "unknown". No search volume is given anywhere: none was measured.
- Word counts are approximate, counted from the source files (they include table cells and FAQ).
- "In-text links" = number of articles whose body links to the page (footer and template blocks
  excluded), counted from the source on 2026-12-22.

Positions the audit gives (the only ones used below):

| Page or query | Position |
|---|---|
| `/best-booking-app-for-nail-techs` | 19.5 |
| `/blog/nail-tech-booking-software-features` | 12.4 |
| `/blog/best-scheduling-software-solo-nail-techs` | 13.5 (URL already redirected, see 3.1) |
| `/blog/best-booking-apps-home-based-nail-techs` | 13.8 |
| `/blog/best-booking-apps-mobile-nail-techs` | 16.9 |
| query "glossgenius vs booksy" | two URLs, 21.9 and 24.9 (the audit does not name them) |
| query "fresha vs booksy" | two URLs, 28.3 and 62.8 (the audit does not name them) |
| query "is glossgenius good for nail salons" | 3.4, 0 clicks |
| query "is glossgenius worth it" | 6.3, 0 clicks |
| `/card-payments-for-nail-techs` | 5.9, 0 clicks |

## 1. Summary

- **58 intents** mapped (section 2). For 37 the winner is a commercial, use-case, feature or tool
  page; for 21 it is a blog article (reviews, "X vs Y", other crafts, policies, creators).
- **19 clusters** have more than one page on the same intent (section 3).
- **3 merges recommended, 4 more possible** (section 4). None done.
- One thing the audit describes is already fixed: the "solo" article was merged into the main page on
  2026-12-03. The cluster now has eight pages, not nine.
- For each "X vs Y" pair there is **only one article** in the code. The second URL Google shows for
  "glossgenius vs booksy" and "fresha vs booksy" is therefore another kind of page (a review article
  or an alternative page). Which one could not be determined from the code.

## 2. The map

Reading the columns: **Winner** is the one page that should receive the in-text links for that
intent. **Supporting** pages keep the angle in brackets and link up to the winner in their first
screen. **Duplicates** are pages with the same angle as another page.

### A. Choosing a booking tool

| # | Intent (what a pro types) | Winner | Supporting pages (angle to keep) | True duplicates |
|---|---|---|---|---|
| 1 | best booking app for nail techs, best scheduling software for nail techs, nail tech booking software | `/best-booking-app-for-nail-techs` | `/blog/best-booking-apps-home-based-nail-techs` (home studio: address privacy), `/blog/best-booking-apps-mobile-nail-techs` (travel time, payment on the go), `/blog/best-booking-apps-beginner-nail-techs` (first months, low volume), `/blog/nail-tech-booking-software-features` (feature checklist and scorecard), `/blog/how-to-choose-booking-app-nail-business` (decision method) | None left. `/blog/best-scheduling-software-solo-nail-techs` and `/blog/best-booking-apps-for-nail-techs-2026` already redirect here |
| 2 | nail tech booking app, booking app for nail techs (looking for the product, not a list) | `/use-cases/nail-techs` | `/` (brand: "The All-in-One Booking Link for Nail Techs"), `/features/bookings` (all beauty crafts), `/demo` | None |
| 3 | online booking system for nail techs, how does online booking work | `/online-booking-system-for-nail-techs` | `/blog/how-to-set-up-online-booking-nail-business` (set-up checklist), `/blog/what-should-nail-tech-booking-page-include` (page content), `/features/bookings` | `/blog/how-to-set-up-online-booking-nail-business` is close (possible merge P1) |
| 4 | nail tech scheduling app, how to organise my nail appointments | `/nail-tech-scheduling-app` | `/blog/how-long-to-book-each-nail-service` (durations), `/blog/how-to-build-weekly-nail-tech-schedule` (week plan), `/blog/how-to-reduce-gaps-nail-appointments` (gaps), `/blog/how-to-organize-nail-business-from-phone` | None |
| 5 | free booking app for nail techs | `/free-booking-app-for-nail-techs` | `/blog/best-booking-apps-beginner-nail-techs` (starting out) | None |
| 6 | no commission booking app, booking app without fees | `/no-commission-booking-app-nail-techs` | `/tools/booking-app-fee-calculator` | None |
| 7 | booking app fee calculator, how much does Fresha / Booksy cost me | `/tools/booking-app-fee-calculator` | `/no-commission-booking-app-nail-techs` | None |
| 8 | how to choose a booking app (nail business) | `/blog/how-to-choose-booking-app-nail-business` | `/blog/nail-tech-booking-software-features` (features only) | Overlap with the features article, see 3.1 |
| 9 | how to switch booking software without losing clients | `/blog/how-to-switch-nail-booking-software` | The "How to move from X to Nelsy" section of each alternative page | None |
| 10 | booking app for nail techs UK / Canada / Australia / Ireland / South Africa | `/booking-app-for-nail-techs-uk`, `-canada`, `-australia`, `-ireland`, `-south-africa` (one page per country) | `/best-booking-app-for-nail-techs` | None |
| 11 | nail tech website, do I need a website | `/nail-tech-website` | `/blog/how-to-build-nail-tech-website` (building a full site: platform, SEO, checklist) | `/blog/booking-app-vs-booking-website-nail-techs` (merge M2) |
| 12 | best apps for nail techs, tools to run a nail business (beyond booking) | `/blog/best-business-apps-nail-techs` | `/blog/how-to-organize-nail-business-from-phone` | `/blog/best-tools-running-nail-business` (merge M1) |
| 13 | nail salon booking software | `/nail-salon-booking-software` | `/blog/best-booking-apps-nail-salons` (salons with a team: multi-tech comparison), `/use-cases/nail-salons` (the Nelsy Salon plan, waitlist) | None, but three pages share the same words, see 3.4 |
| 14 | best booking app for lash techs | `/blog/best-booking-app-for-lash-techs` | `/use-cases/lash-techs` (the product for lash techs) | None |
| 15 | best booking app for brow artists | `/blog/best-booking-app-for-brow-artists` | none | None |
| 16 | best booking app for estheticians | `/blog/best-booking-app-for-estheticians` | none | None |
| 17 | best booking app for makeup artists | `/blog/best-booking-app-for-makeup-artists` | none | None |
| 18 | booking app for beauty professionals (all crafts) | `/use-cases/independent-beauty-pros` | `/features/bookings`, rows 14 to 17 | None |

### B. Replacing or judging a competitor

| # | Intent | Winner | Supporting pages (angle) | True duplicates |
|---|---|---|---|---|
| 19 | glossgenius alternative | `/glossgenius-alternative-nail-techs` | `/blog/is-glossgenius-worth-it-nail-techs` (review), the two GlossGenius "vs" articles | None (old article already redirected) |
| 20 | booksy alternative | `/booksy-alternative-nail-techs` | `/blog/is-booksy-worth-it-nail-techs` (review), the two Booksy "vs" articles | None |
| 21 | fresha alternative | `/fresha-alternative-nail-techs` | `/blog/should-nail-techs-use-fresha` (review), the three Fresha "vs" articles | None |
| 22 | square appointments alternative | `/square-appointments-alternative-nail-techs` | `/blog/square-vs-fresha-nail-techs` | None (old article already redirected) |
| 23 | vagaro alternative | `/vagaro-alternative-nail-techs` | none | None (old article already redirected) |
| 24 | acuity scheduling alternative | `/acuity-alternative-nail-techs` | none | None (old article already redirected) |
| 25 | styleseat alternative | `/styleseat-alternative-nail-techs` | none | None |
| 26 | setmore alternative | `/setmore-alternative-nail-techs` | none | None |
| 27 | calendly alternative (for appointments) | `/calendly-alternative-nail-techs` | none | None |
| 28 | is glossgenius worth it, glossgenius review, is glossgenius good for nail salons | `/blog/is-glossgenius-worth-it-nail-techs` (3.4 and 6.3) | `/glossgenius-alternative-nail-techs` | None |
| 29 | is booksy worth it, booksy review | `/blog/is-booksy-worth-it-nail-techs` | `/booksy-alternative-nail-techs` | None |
| 30 | fresha review, should I use fresha | `/blog/should-nail-techs-use-fresha` | `/fresha-alternative-nail-techs` | None |
| 31 | glossgenius vs booksy | `/blog/glossgenius-vs-booksy-nail-techs` | The GlossGenius and Booksy alternative pages and reviews must not carry "vs" in their titles for the other brand | None in the code |
| 32 | fresha vs booksy | `/blog/fresha-vs-booksy-for-nail-techs` | same rule | None in the code |
| 33 | glossgenius vs fresha | `/blog/glossgenius-vs-fresha-for-nail-techs` | same rule | None in the code |
| 34 | square appointments vs fresha | `/blog/square-vs-fresha-nail-techs` | same rule | None in the code |
| 35 | linktree alternative (with booking) | `/blog/linktree-alternatives-for-beauty-pros` (article only) | `/link-in-bio-for-nail-techs` | None |
| 36 | stan store alternative | `/blog/stan-store-alternatives-for-beauty-creators` (article only) | `/use-cases/beauty-creators` | None |

### C. Solving a problem with a tool

| # | Intent | Winner | Supporting pages (angle) | True duplicates |
|---|---|---|---|---|
| 37 | nail tech deposits, how to take deposits | `/nail-tech-deposits` | `/features/deposits` (how the feature works, all crafts), `/blog/nail-tech-deposit-request-message-templates` (messages), `/blog/nail-tech-refund-policy-template` (refunds), `/glossary/deposit` | None |
| 38 | how much deposit should a nail tech charge | `/blog/how-much-deposit-should-nail-tech-charge` | `/tools/deposit-calculator` (the number) | None |
| 39 | nail tech deposit policy (template) | `/blog/nail-tech-deposit-policy` | `/nail-tech-deposits` keeps a short wording block and links here | Overlap with the winner of row 37, see 3.7 |
| 40 | no-show protection, how to stop no-shows | `/no-show-protection-for-nail-techs` | `/blog/how-to-handle-nail-client-no-shows` (what to do after one), `/blog/nail-tech-no-show-policy-examples` (wording), `/blog/nail-tech-no-show-message-templates` (messages), `/tools/no-show-cost-calculator`, `/glossary/no-show` | `/use-cases/reduce-no-shows` (possible merge P3) |
| 41 | nail tech cancellation policy (template, examples) | `/blog/nail-tech-cancellation-policy` | `/blog/nail-tech-booking-policy-template` (the full booking policy), `/blog/nail-tech-rescheduling-policy`, `/blog/nail-tech-late-policy`, `/blog/nail-tech-cancellation-message-templates`, `/glossary/cancellation-policy` | None |
| 42 | cancellation policy generator | `/tools/nail-tech-cancellation-policy-generator` | `/blog/nail-tech-cancellation-policy` | None |
| 43 | appointment reminder app for nail techs | `/appointment-reminders-for-nail-techs` | `/blog/nail-tech-booking-confirmation-templates` | None |
| 44 | appointment reminder text / templates | `/tools/nail-tech-appointment-reminder-templates` | `/appointment-reminders-for-nail-techs` | None (old article already redirected) |
| 45 | link in bio for nail techs | `/link-in-bio-for-nail-techs` | `/features/link-in-bio` (the feature, all crafts), `/blog/how-to-set-up-nail-tech-link-in-bio` (set-up steps), `/glossary/link-in-bio` | None, but four titles start with "Link in bio", see 3.11 |
| 46 | instagram booking for nail techs, book from instagram | `/instagram-booking-for-nail-techs` | `/blog/how-to-move-from-instagram-dms-to-online-booking` (the switch), `/blog/why-booking-through-dms-costs-nail-techs-clients` (the why), `/blog/why-nail-page-gets-likes-but-no-bookings` | `/use-cases/turn-followers-into-bookings` (possible merge P4) |
| 47 | tiktok booking link | `/tiktok-booking-link-for-nail-techs` | `/blog/how-to-get-nail-clients-from-tiktok` | None |
| 48 | how to take card payments as a nail tech | `/card-payments-for-nail-techs` (5.9) | `/features/payments` | None |
| 49 | nelsy pricing, how much does nelsy cost | `/pricing` | none | None |
| 50 | nail tech pricing calculator, how much should I charge | `/tools/nail-tech-pricing-calculator` | `/blog/nail-tech-pricing-guide` (method), `/blog/how-much-should-nail-tech-charge` (UK figures) | Overlap between the two articles, see 3.16 |
| 51 | nail service menu, nail price list online | `/nail-service-menu-online` | `/blog/nail-tech-price-list-examples` (three example lists) | `/blog/how-to-create-nail-service-menu` (possible merge P2) |
| 52 | client management app for nail techs, client records | `/client-management-for-nail-techs` | `/features/crm` (the feature), `/blog/nail-tech-client-card-system` (what to record, paper or digital) | None |
| 53 | nail client consultation form | `/tools/nail-tech-client-consultation-form` | `/blog/nail-tech-consent-and-patch-test-form` | None |

### D. Beauty creators selling what they know

| # | Intent | Winner | Supporting pages (angle) | True duplicates |
|---|---|---|---|---|
| 54 | sell digital products as a beauty creator, sell a beauty ebook | `/features/digital-products` | `/blog/how-to-sell-a-beauty-ebook`, `/blog/digital-product-ideas-for-beauty-creators`, `/blog/how-to-price-a-digital-product-or-course` | None |
| 55 | best platform to sell beauty courses, sell a nail course online | `/blog/best-platform-to-sell-beauty-courses` (article only: `/features/courses` is a waitlist page) | `/blog/how-to-create-an-online-beauty-course` (all crafts), `/blog/how-to-sell-a-nail-course-online` (nails) | None |
| 56 | sell 1:1 beauty coaching, virtual consultations | `/features/coaching` | `/blog/how-to-sell-virtual-beauty-consultations` | None |
| 57 | best link in bio for beauty creators | `/blog/best-link-in-bio-for-beauty-creators` (article only) | `/blog/what-to-put-in-link-in-bio-beauty-creators` (ideas), `/use-cases/beauty-creators` | None |
| 58 | creator rate calculator, instagram engagement calculator | `/tools/creator-rate-calculator`, `/tools/instagram-engagement-calculator` | `/blog/how-to-get-brand-deals-beauty-creator`, `/blog/ugc-for-beauty-brands` | None |

## 3. Clusters with more than one page

### 3.1 Best booking app for nail techs (rows 1, 8)

**Winner: `/best-booking-app-for-nail-techs`.** Title today: "Best Booking Apps for Nail Techs in
2027: 8 Compared". Position 19.5.

Why this one although four articles rank above it: it is the only page that compares eight apps with
dated prices (about 3,350 words per the audit, against 640 to 1,280 for the articles), it has the
exact-match URL at the root, the product captures added on 2026-12-11, and it already receives the
most in-text links of the cluster (19 articles). The articles outrank it because they are older in
the index and narrower, not because they are better answers.

What already happened: `/blog/best-scheduling-software-solo-nail-techs` (13.5 in the audit) and
`/blog/best-booking-apps-for-nail-techs-2026` were redirected to the winner on 2026-12-03 and
2026-11-24. Search Console still showed the old URL because its window was 28 days. Check in Search
Console whether the winner has inherited that position before changing anything else here.

Supporting pages, and the title each should narrow to:

| Page | Position | Title today | Narrow to |
|---|---|---|---|
| `/blog/nail-tech-booking-software-features` | 12.4 | "Nail Tech Booking Software: Which Features Actually Matter" | Keep the angle, lead with the checklist: "Nail Tech Booking Software Features: A Checklist to Score Any App". Best-ranked page of the cluster: do not touch its title before the owner agrees. It has **no link to the winner** in its text: adding one in the first screen is the single most useful change in this cluster |
| `/blog/best-booking-apps-home-based-nail-techs` | 13.8 | "Best Booking Apps for Home-Based Nail Techs" | "Booking Apps for Home-Based Nail Techs: Address Privacy and Deposits". Links to the winner at the end of the picks; move the link to the first screen |
| `/blog/best-booking-apps-mobile-nail-techs` | 16.9 | "Best Booking Apps for Mobile Nail Techs" | "Booking Apps for Mobile Nail Techs: Travel Time and Payment on the Go" |
| `/blog/best-booking-apps-beginner-nail-techs` | unknown | "Best Booking Apps for Beginner Nail Techs Just Starting Out" | "Your First Booking App as a New Nail Tech: What to Pick and What to Skip" |
| `/blog/how-to-choose-booking-app-nail-business` | unknown | "How to Choose a Booking App for Your Nail Business" | Keep. It is the method (requirements, questions, trial). It overlaps the features article: keep the feature list in one (features) and the decision steps in the other (choose), each linking to the other and to the winner |

Dropping "Best" from the three audience articles is what stops them answering the head search. It
also risks the positions they hold (13.8 and 16.9). The safer first step is links only, title
changes second, one article at a time, with the date logged.

Pages named in the audit that belong to **other intents** and should stay out of this cluster:

- `/online-booking-system-for-nail-techs`: "How It Works", a step-by-step explanation (row 3).
- `/nail-tech-scheduling-app`: diary settings: hours, buffers, notice (row 4). "Scheduling app" and
  "booking app" are close for Google: this page must never take "best" or a list of apps.
- `/free-booking-app-for-nail-techs`: what "free" means (row 5).
- `/nail-salon-booking-software`: salons (row 13).

True duplicates: none left in this cluster.

### 3.2 The product page for "nail tech booking app" (row 2)

Three pages describe Nelsy as a booking app for nail techs: `/` ("Nelsy: The All-in-One Booking Link
for Nail Techs"), `/use-cases/nail-techs` ("Nail Tech Booking App: Deposits, Reminders, Link in Bio")
and `/features/bookings` ("Online Booking for Beauty Professionals").

**Winner: `/use-cases/nail-techs`** for the non-brand search, the home page for the brand. Positions
unknown. `/features/bookings` already says "beauty professionals" and should keep that. No merge.
Note for the multi-audience plan: if the home page moves to "beauty pros", `/use-cases/nail-techs`
becomes the only page for the nail search, which is consistent with this choice.

### 3.3 Online booking: how it works, how to set it up (row 3)

**Winner: `/online-booking-system-for-nail-techs`** (about 2,000 words, five steps, exact-match URL,
12 in-text links). Position unknown. `/blog/how-online-booking-works-nail-techs` already redirects
to it.

`/blog/how-to-set-up-online-booking-nail-business` (about 680 words, six steps) covers the same
steps from the "set up" side, and the winner links to it as a companion. Either narrow it to a
checklist ("Online Booking Set-Up Checklist for Nail Techs: 6 Steps") or merge it (P1).

### 3.4 Nail salon booking software (row 13)

Three pages use the same words with three different messages:

| Page | Title today | What it says |
|---|---|---|
| `/nail-salon-booking-software` | "Nail Salon Booking Software for a One-Person Salon" | Nelsy has one calendar, salons with several techs need other tools |
| `/use-cases/nail-salons` | "Nail Salon Booking Software for Teams" | The Salon plan for teams, not open yet, join the waitlist |
| `/blog/best-booking-apps-nail-salons` | "Best Booking Apps for Nail Salons (Multi-Tech)" | Fresha, Booksy and others for teams |

**Winner: `/nail-salon-booking-software`**: exact-match URL at the root, about 2,000 words, honest
about what works today. Positions unknown for all three.

- `/use-cases/nail-salons` narrows to the plan: "Nelsy for Nail Salons: Salon Plan for Teams
  (Waitlist)". It stops competing on "booking software" and keeps the waitlist.
- The article narrows to the comparison for teams: "Booking Apps for Nail Salons With a Team: 4
  Compared". It has no in-text link from any article today.
- No merge now. When the Salon plan opens, the winner's "one-person" title will be wrong and the two
  Nelsy pages should become one. Decide then.

### 3.5 Other crafts (rows 14 to 18)

Lash is the only craft with two pages: the article `/blog/best-booking-app-for-lash-techs` (about
1,200 words, five apps compared) wins "best booking app for lash techs"; `/use-cases/lash-techs`
("Nelsy for Lash Techs: Online Booking & Client Management") keeps the product. The article
points to the use-case page only from its "related" block, and the use-case page lists three nail
articles as related reading, not the lash article: link them both ways inside the text. Brow, esthetician and makeup have the
article only; hair has nothing. All four articles link to nail-named pages
(`/booksy-alternative-nail-techs`, `/nail-tech-deposits`), because no all-craft version exists.

### 3.6 Alternatives, reviews and "X vs Y" (rows 19 to 34)

For each competitor the split is clean in the code, and should be kept:

- "X alternative" → the alternative page (it is already "X vs Nelsy").
- "is X worth it", "X review" → the review article.
- "X vs Y" → the one "vs" article.

**Which "X vs Y" article stays: all four, because each pair has exactly one article.** There is no
second article to remove:

| Pair | Article (the one that stays) | Words | Updated | In-text links from articles |
|---|---|---|---|---|
| GlossGenius vs Booksy | `/blog/glossgenius-vs-booksy-nail-techs` | about 1,120 | 2026-11-23 | 1 |
| Fresha vs Booksy | `/blog/fresha-vs-booksy-for-nail-techs` | about 1,310 | 2026-11-23 | 4 |
| GlossGenius vs Fresha | `/blog/glossgenius-vs-fresha-for-nail-techs` | about 830 | 2026-11-24 | 2 |
| Square vs Fresha | `/blog/square-vs-fresha-nail-techs` | about 570 | never since 2026-10-21 | 0 |

So the second URL Google shows for "glossgenius vs booksy" (21.9 and 24.9) and "fresha vs booksy"
(28.3 and 62.8) is not a second "vs" article. The candidates, from what the code contains:

- for "glossgenius vs booksy": `/blog/is-glossgenius-worth-it-nail-techs`,
  `/blog/is-booksy-worth-it-nail-techs`, `/glossgenius-alternative-nail-techs`,
  `/booksy-alternative-nail-techs` (title "Booksy Alternative for Nail Techs: Booksy vs Nelsy"), or
  `/tools/booking-app-fee-calculator` (title "Booking App Fee Calculator: Fresha, Booksy & More");
- for "fresha vs booksy": `/blog/should-nail-techs-use-fresha`, `/fresha-alternative-nail-techs`
  ("Fresha Alternative for Nail Techs: Fresha vs Nelsy"), `/booksy-alternative-nail-techs`, or the
  fee calculator.

To settle it: open each query in Search Console, tab "Pages". Then, on the second page only: remove
the other brand from its title and first paragraph, and add one in-text link to the "vs" article.

What to keep in mind when the alternative pages get "Nelsy vs X" in their title (audit correction a):
Booksy and Fresha already say "Booksy vs Nelsy" and "Fresha vs Nelsy". That is fine for "nelsy vs
booksy", but it puts "vs" and two brand names on a page that is not the "X vs Y" winner. Write it
"Nelsy vs Booksy" (Nelsy first) on all nine, so the pattern never reads as a competitor pair.

Weak spots, no merge:

- `/blog/square-vs-fresha-nail-techs` is the thinnest and the only one not updated; it opens with
  "always verify current pricing" instead of dated prices like the other three. Bring it to the same
  standard or leave it; do not merge it (no other page answers that pair).
- `/blog/is-glossgenius-worth-it-nail-techs` ranks 3.4 and 6.3 with 0 clicks: title work only (S6).
  It must stay the review; do not fold it into the alternative page.
- Five alternative pages have no supporting article at all (Vagaro, Acuity, StyleSeat, Setmore,
  Calendly), and get 0 to 2 in-text links.

### 3.7 Deposits (rows 37 to 39)

**Winner: `/nail-tech-deposits`** ("How to Collect Deposits as a Nail Tech", about 2,000 words). It
is the best-linked commercial page of the site: 48 articles link to it in their text. Position
unknown.

| Page | Angle to keep | Note |
|---|---|---|
| `/features/deposits` ("Collect Booking Deposits Automatically") | How the Nelsy feature works, for all crafts | 27 in-text links, many of which would serve the winner better |
| `/blog/nail-tech-deposit-policy` ("Nail Tech Deposit Policy: How to Write and Enforce One") | The written policy | Overlaps the winner's section "Deposit and cancellation policy wording you can copy". Keep the full templates here, a short block on the winner with a link |
| `/blog/how-much-deposit-should-nail-tech-charge` | The amount | Its "How to collect deposits" section should be two lines and a link to the winner |
| `/blog/nail-tech-deposit-request-message-templates` | Messages to copy | Fine |
| `/blog/nail-tech-refund-policy-template` | Refunds and redos | Fine |
| `/tools/deposit-calculator`, `/glossary/deposit` | The number, the definition | Fine |

No true duplicate. The risk here is the two destinations for the same anchor ("deposits"):
`/nail-tech-deposits` for "how to", `/features/deposits` only when the sentence is about Nelsy.

### 3.8 No-shows (row 40)

**Winner: `/no-show-protection-for-nail-techs`** ("No-Show Protection for Nail Techs: The Full
System", about 2,000 words, 14 in-text links). Position unknown.

`/use-cases/reduce-no-shows` ("Reduce No-Shows for Your Beauty Business", four short sections)
answers the same search with less. It is the only no-show page written for all crafts, and it is in
the menu. Either retitle it clearly for all crafts and link to the winner in the first screen, or
merge it (P3). The three articles each have their own angle (after a no-show, policy wording,
messages) and none of them links to the winner in its text today.

### 3.9 Cancellation and booking policies (rows 41, 42)

Seven pages: the guide, the generator, the booking policy template, rescheduling, late, cancellation
messages, the glossary term. Positions unknown.

**Winner for "cancellation policy": `/blog/nail-tech-cancellation-policy`** ("Nail Tech Cancellation
Policy: Complete Guide + Templates", about 1,230 words, updated 2026-11-26, 5 in-text links from
articles). **Winner for "generator": the tool** (13 in-text links). The two must name each other in
their first screen; the guide already links to the tool.

`/blog/nail-tech-booking-policy-template` is the umbrella (deposit + cancellation + late in one
document): keep, and say so in the title ("Full Booking Policy Template: Deposits, Cancellations,
Lateness"). No true duplicate.

### 3.10 Reminders (rows 43, 44)

Clean: the commercial page is the app, the tool is the templates, and the old duplicate article
already redirects to the tool. Only rule: the commercial page keeps "app", the tool keeps
"templates".

### 3.11 Link in bio (row 45)

**Winner: `/link-in-bio-for-nail-techs`** ("Link in Bio for Nail Techs: Book in One Tap", about
2,000 words, 11 in-text links). Position unknown.

| Page | Title today | Narrow to |
|---|---|---|
| `/features/link-in-bio` | "Link in Bio for Beauty Professionals" | Keep: it is the all-craft page and the feature |
| `/instagram-booking-for-nail-techs` | "Instagram Booking for Nail Techs: Link in Bio Guide" | Remove "Link in Bio Guide" from the title: "Instagram Booking for Nail Techs: From Profile to Paid Appointment" |
| `/blog/how-to-set-up-nail-tech-link-in-bio` | "How to Set Up a Nail Tech Link in Bio Page" | Keep (set-up steps). It has no in-text link to the winner: add one |
| `/glossary/link-in-bio` | definition | Fine |

No true duplicate.

### 3.12 Instagram and DM booking (row 46)

**Winner: `/instagram-booking-for-nail-techs`** (about 2,000 words). It receives **1** in-text link
from articles, while 23 articles are filed under "Instagram & Content". Position unknown.

`/blog/why-booking-through-dms-costs-nail-techs-clients` (the why) and
`/blog/how-to-move-from-instagram-dms-to-online-booking` (the switch) repeat two sections of the
winner ("Why DMs are a broken booking system", "Moving your DM regulars to the link"). They are
different enough to keep, and neither links to the winner today.

`/use-cases/turn-followers-into-bookings` ("Get Booked from Instagram: Turn Followers into Clients")
is on the same search. Its text also describes AutoDM as something you can set up today, while
`/features/instagram-autodm` says it is part of the upcoming Creator plan. See P4.

### 3.13 Website (row 11)

**Winner: `/nail-tech-website`** ("Nail Tech Website: Booking Page or Full Site?", about 2,000
words). Position unknown. `/blog/how-to-build-nail-tech-website` keeps "building a full site".
`/blog/booking-app-vs-booking-website-nail-techs` (about 670 words) asks exactly the winner's
question and reaches the same answer: true duplicate (M2).

### 3.14 Service menu and price list (row 51)

**Winner: `/nail-service-menu-online`** ("Nail Service Menu Online: Price List Guide", about 2,000
words, 6 in-text links). Position unknown. `/blog/nail-tech-price-list-examples` keeps the three
example lists. `/blog/how-to-create-nail-service-menu` (about 800 words) has the winner's outline
(names, what each line includes, add-ons, where to publish) and is linked from 20 nail-inspiration
articles, the ones that carry the traffic. See P2.

### 3.15 Client management (row 52)

**Winner: `/client-management-for-nail-techs`.** `/features/crm` ("Client List and Booking History
for Beauty Pros") is the all-craft feature; the article keeps "what to record". No duplicate.

### 3.16 What to charge (row 50)

**Winner: the calculator**, the best-linked tool (37 articles). `/blog/nail-tech-pricing-guide`
(about 1,800 words) is the method. `/blog/how-much-should-nail-tech-charge` carries "(2026 UK
Pricing Guide)" in its search title but not in its headline: make it the UK page in both, so it stops
overlapping the guide. `/blog/how-to-price-nail-services-for-profit` already redirects to the guide.

### 3.17 Free, no commission, fees (rows 5 to 7)

Three pages, three angles, already separated in the titles. One leak: the beginner article answers
"start free" in its FAQ and does not link to `/free-booking-app-for-nail-techs`.
`/no-commission-booking-app-nail-techs` has 1 in-text link, the fee calculator 1.

### 3.18 Business apps and tools (row 12)

`/blog/best-business-apps-nail-techs` and `/blog/best-tools-running-nail-business` are the same
article twice: same five families (booking, finance, content, communication, organisation), the same
three booking apps in the first table, each listing the other as related. True duplicate (M1).

### 3.19 Creators: link in bio and courses (rows 35, 36, 55, 57)

Three comparison articles overlap: "Best Link in Bio for Beauty Creators" (Linktree, Beacons, Stan,
Nelsy), "Stan Store Alternatives" (Beacons, Linktree, Kajabi, Teachable, Nelsy) and "Linktree
Alternatives for Beauty Pros" (Nelsy, GlossGenius, Square, Booksy, Fresha). The third is for pros who
take bookings and is distinct. The first two share four of five tools; keep both, since "best link in
bio" and "stan store alternative" are different searches, and make each name the other in its first
screen. Positions unknown.

Courses: `/blog/how-to-create-an-online-beauty-course` and `/blog/how-to-sell-a-nail-course-online`
differ by craft only. Keep; the nail one links up to the beauty one.

## 4. Merges to show the owner

**Update 2026-12-22: M1, M2, P1, P3 and P4 were approved and done; P2 was declined; M3 is not done.**
What follows is the proposal as it was shown. At that time: nothing here had been done, no redirect
existed for any line below, and each line needed the owner's yes. Before saying yes, look at each "from" URL in Search Console (clicks and position over 3
months): that number is missing for every line and it is the main risk.

### Recommended

| # | From | To | Why | Risk |
|---|---|---|---|---|
| M1 | `/blog/best-tools-running-nail-business` | `/blog/best-business-apps-nail-techs` | Same article twice (3.18). The "apps" wording is kept because it matches the other "best ... apps" articles | Low. Position and traffic unknown. Linked from 2 articles only. Move the "physical tools" section into the page that stays so nothing is lost |
| M2 | `/blog/booking-app-vs-booking-website-nail-techs` | `/nail-tech-website` | Same question, same answer, a third of the depth (3.13) | Low. Position and traffic unknown. Linked from 1 article (`linktree-alternatives-for-beauty-pros`). An article URL would redirect to a commercial page, as was done on 2026-12-03 |
| M3 | Not a redirect: delete five unused files in `src/pages/learn/` (`NailTechDepositPolicy.tsx`, `HowToGetMoreNailClients.tsx`, `NailTechPricingGuide.tsx`, `LearnIndex.tsx`, `ArticlePage.tsx`) | none | Older copies of three articles and the old index. No route or import points to them, so they are not published; they only mislead whoever reads the code | None for search. Confirm with a build |

### Possible, owner's call

| # | From | To | Why | Risk |
|---|---|---|---|---|
| P1 | `/blog/how-to-set-up-online-booking-nail-business` | `/online-booking-system-for-nail-techs` | Same steps (3.3) | Medium. Position unknown. Linked from 5 articles and from the target page itself. "How to set up" is a search of its own: narrowing the title may be enough |
| P2 | `/blog/how-to-create-nail-service-menu` | `/nail-service-menu-online` | Same outline (3.14). The redirect would send the links of 20 inspiration articles to a commercial page | Medium. Position unknown. 26 files link to it and would need their link updated to avoid a redirect hop |
| P3 | `/use-cases/reduce-no-shows` | `/no-show-protection-for-nail-techs` | Same search, the target is far deeper (3.8) | Medium. It is in the site menu (`navData.ts`), linked from the no-show calculator, the glossary and three use-case pages, and it is the only no-show page for all crafts. Merging goes against the plan to serve every craft. Alternative: keep and retitle |
| P4 | `/use-cases/turn-followers-into-bookings` | `/instagram-booking-for-nail-techs` | Same search (3.12); the page describes AutoDM as available | Medium. In the menu, linked from 5 articles. `/use-cases/get-more-clients` already redirects to it, so that redirect would have to point to the new target. Alternative: keep, correct the AutoDM text, retitle for creators |

Not proposed, on purpose: any merge among the three audience articles of the "best booking app"
cluster (they rank 13.8 and 16.9 and have their own angle), any merge of a review into an
alternative page (the GlossGenius review ranks 3.4), and any merge of "vs" articles (one per pair).

## 5. Gaps

### Competitors with no page

| Competitor | What exists | What is missing |
|---|---|---|
| Goldie | Nothing. Not named in any page | An alternative page |
| Schedulicity | Nothing | An alternative page |
| Mangomint | Nothing | An alternative page (salon software: fits the salon audience more than solo pros) |
| Honeybook | Nothing | An alternative page (used by makeup artists and bridal pros more than nail techs) |
| Koalendar | Nothing. The audit lists it among the sites ranking for "best booking app for nail techs" | An alternative page |
| Linktree | Article only: `/blog/linktree-alternatives-for-beauty-pros` | A commercial page in the format of the nine others ("Nelsy vs Linktree"). The article then narrows or redirects: decide at that time |
| Stan Store | Article only: `/blog/stan-store-alternatives-for-beauty-creators` | Same. Note that selling courses and memberships is still a waitlist on Nelsy, so an honest page would say so |
| Beacons, Kajabi, Teachable | Compared inside two creator articles | Nothing dedicated. Lower priority |

Whether pros search for each of these could not be checked: no volume data was available.

### Pro intents with no page

- "X vs Y" pairs not covered: Booksy vs Square, Vagaro vs GlossGenius, Vagaro vs Booksy, Acuity vs
  Square, StyleSeat vs Booksy. Only four pairs exist.
- Reviews ("is X worth it") for Vagaro, Square Appointments, StyleSeat, Acuity.
- The all-craft versions of the pages every non-nail article links to: deposits, no-show protection,
  reminders, link in bio and the alternatives all carry "nail techs" in the URL.
- "booking app for hairstylists" (no page, no article, 0 articles with craft "hair").
- "Using Nelsy" articles (audit S11): none.
- Waitlist: one article and one template article exist; no commercial page. Whether the product has
  a client waitlist to show was not checked.
- Gift cards and packages: the feature pages say "planned". Two how-to articles exist. Nothing to
  win until the features ship.

### The three audiences

| Audience | Commercial pages | Articles | Verdict |
|---|---|---|---|
| Independent beauty pros, nails | 30 commercial pages, 7 tools named for nail techs, `/use-cases/nail-techs` | 210 of 231 articles | Fully covered. This is where almost every conflict in section 3 comes from |
| Independent beauty pros, other crafts | `/use-cases/independent-beauty-pros`, `/use-cases/lash-techs`, the 16 feature pages (written for "beauty pros"), 7 tools titled for beauty pros | 4 articles (lash, brow, esthetician, makeup: one "best booking app" each). 0 for hair | Thin. One product page for lash, none for brow, makeup, skin, hair. Every comparison and need page is nail-only by URL and title |
| Beauty and content creators | `/use-cases/beauty-creators`, whose title is "Nail Tech Creators: Get Booked From Your Content" and whose breadcrumb is "Nail creators"; `/features/digital-products` and `/features/coaching` (live); `/features/courses`, `/features/memberships`, `/features/email-newsletters`, `/features/instagram-autodm` (waitlist) | 17 articles, all written for every craft | Articles are good, the landing page contradicts them: it speaks to nail techs who post, not to beauty creators. No alternative page for the tools creators compare (Stan, Linktree, Beacons). Several creator features are not open, which limits what a page can honestly promise |
| Salons | `/use-cases/nail-salons` (Salon plan, waitlist) and `/nail-salon-booking-software` (says Nelsy is for one person) | 5 articles tagged for salons, all also tagged for pros; the "Salons & Teams" category exists in the code and holds 0 articles | Weakest. The two Nelsy pages give opposite answers (3.4), the plan is not on sale, and nothing covers salons outside nails |

## 6. Blog home: hubs and categories

What exists on `/blog` today:

- Three audience "doors" under the title (Beauty pros, Beauty creators, Salons), each a link to
  `/blog?audience=...`.
- A row of 11 topic buttons with counts, a craft filter, a search box.
- At the bottom, "All guides by topic": every article as a plain link under its topic heading. This
  is why no article is orphaned.

What it is not: **there is no hub page.** Topics are buttons that filter the same page; audiences
and crafts are query strings on `/blog`, whose canonical is always `/blog`. Google sees one URL that
links to 231 articles with equal weight. No topic has its own URL, title, introduction or link to
the commercial page it should feed. Article pages show their category as a label, not as a link to a
hub. So the answer to the audit's "to check" line is: categories yes, topic hubs no.

Topics today (articles): Nail Education 37, Get Clients 30, Policies & Clients 27, Nail Inspo 24,
Instagram & Content 23, Pricing & Money 22, Booking & Software 18, Beauty Creators 17, Start Your
Business 16, Comparisons 12, Branding & Growth 5, Salons & Teams 0.

Hubs the map suggests. Each is a real page with its own URL, a short introduction, the winner of the
intent at the top, then the supporting articles:

| Hub | Feeds (winner at the top) | Articles to file under it |
|---|---|---|
| Booking apps compared | `/best-booking-app-for-nail-techs`, then the nine alternative pages | The 12 "Comparisons" articles plus the audience and features articles of 3.1. Today these sit in two categories ("Comparisons" and "Booking & Software") |
| Deposits and no-shows | `/nail-tech-deposits`, `/no-show-protection-for-nail-techs` | About 12 of the 27 "Policies & Clients" articles: deposit, refund, no-show, cancellation, late, rescheduling |
| Client messages and templates | `/tools/nail-tech-client-message-templates`, `/tools/nail-tech-appointment-reminder-templates` | The other "Policies & Clients" articles: welcome, confirmation, follow-up, waitlist, enquiry replies |
| Get booked from Instagram and TikTok | `/instagram-booking-for-nail-techs`, `/link-in-bio-for-nail-techs`, `/tiktok-booking-link-for-nail-techs` | The booking-minded part of "Instagram & Content" (link in bio, calls to action, likes but no bookings) and the two DM articles now filed under "Booking & Software" |
| Pricing and money | `/tools/nail-tech-pricing-calculator`, `/nail-service-menu-online` | The 22 "Pricing & Money" articles, unchanged |
| Online booking, step by step | `/online-booking-system-for-nail-techs`, `/nail-tech-scheduling-app` | Set-up, schedule, waitlist, switching: the rest of "Booking & Software" |
| Beauty creators | `/use-cases/beauty-creators`, `/features/digital-products` | The 17 creator articles, unchanged |
| Salons and teams | `/nail-salon-booking-software`, `/use-cases/nail-salons` | The 5 salon-tagged articles; the category is empty today because they are filed elsewhere |
| By craft: lash, brow, makeup, skin | `/use-cases/lash-techs`, `/use-cases/independent-beauty-pros` | One article each today: a hub is premature until there are more |

"Get Clients", "Start Your Business", "Branding & Growth", "Nail Education" and "Nail Inspo" stay as
they are: they bring readers, not buyers, and lead to no single commercial page.

## 7. What could not be determined

- Which two URLs rank for "glossgenius vs booksy" and "fresha vs booksy" (3.6).
- The position, clicks and impressions of every page not listed in the table at the top, including
  every "from" URL in section 4.
- Whether `/best-booking-app-for-nail-techs` has taken over the 13.5 position of the redirected
  "solo" article.
- Search volume for any intent, and whether pros search for Goldie, Schedulicity, Mangomint,
  Honeybook or Koalendar alternatives.
- External links per page (the audit says 0 for the whole site).
- What the pages look like in French, Spanish, Portuguese and German: only the English pages were
  read; the other languages have a home page only in the sitemap.
