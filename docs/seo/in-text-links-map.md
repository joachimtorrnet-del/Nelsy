# In-text links: commercial page -> articles

Written 2026-12-22 for task S3 of `docs/audits/2026-12-11-seo-geo-audit.md`. Regenerate the numbers with
`node scripts/lib/in-text-links.mjs --all`. A link counts when it sits inside the article body, in a paragraph,
list item or callout that holds real words besides the link (footer, template boxes and bare link lists do not count).

Update 2026-12-22: three articles listed below were merged away afterwards (`best-tools-running-nail-business`,
`booking-app-vs-booking-website-nail-techs`, `how-to-set-up-online-booking-nail-business`), so the counts here are
the ones before those merges. Every commercial page still has at least 5; rerun the command above for today's numbers.

## Counts

| | Before this pass | After |
|---|---|---|
| Commercial pages (the 25 in `seoPages.ts` + 5 routed by hand) | 30 | 30 |
| ... with 0 in-text links from articles | 12 | 0 |
| ... with 5 or more | 11 | 30 |
| ... with 8 or more | 7 | 23 |
| Articles with an in-text link to a commercial page | 84 of 231 | 144 of 231 |
| Articles with no in-text link from another article | 80 (6 nail inspiration) | 6 (6 nail inspiration) |

"Before" is `main` at 9f76ac9. The audit of 2026-12-11 quoted 12 articles, 23 pages without a link and 101 unlinked articles;
commit 9b8df2e (same day) had already improved those figures before this pass started. The audit counts 29 commercial pages; the code routes 30.

## Map

New = added in this pass. Anchor text in quotes.

### Deposits, no-shows, reminders, payments

**/nail-tech-deposits** : 48 articles (was 47)

- abstract-nail-ideas : "nail tech deposits"
- almond-nail-ideas : "nail tech deposits"
- best-booking-app-for-brow-artists : "a deposit"
- best-booking-app-for-estheticians : "a deposit"
- best-booking-app-for-lash-techs : "require a deposit"
- best-link-in-bio-for-beauty-creators : "pay a deposit"
- best-nail-colors-every-season : "the nail tech deposit guide"
- birthday-nail-ideas : "the nail tech guide to deposits"
- black-nail-ideas : "deposits for nail techs"
- bridal-nail-ideas : "deposits for nail techs"
- chrome-nail-ideas : "the nail tech deposits guide"
- coffin-nail-ideas : "how to take deposits as a nail tech"
- fall-nail-ideas : "taking deposits as a nail tech"
- french-tip-nail-ideas : "taking deposits as a nail tech"
- fresha-vs-booksy-for-nail-techs : "deposits for nail techs"
- glossgenius-vs-booksy-nail-techs : "how to take deposits as a nail tech"
- how-beauty-creators-make-money-on-instagram : "deposit at booking"
- how-much-deposit-should-nail-tech-charge : "how to take deposits as a nail tech"
- how-much-do-nail-techs-make : "how to take deposits as a nail tech"
- how-to-add-in-person-bookings-creator-business : "A deposit"
- how-to-brand-your-nail-business : "pay a deposit"
- how-to-get-more-nail-clients : "how to take deposits as a nail tech"
- how-to-handle-nail-client-no-shows : "how to take deposits as a nail tech"
- how-to-make-money-on-tiktok-beauty-creator : "deposit at booking"
- how-to-set-up-online-booking-nail-business : "pay a deposit"
- linktree-alternatives-for-beauty-pros : "a deposit"
- luxury-nail-ideas : "setting a deposit policy as a nail tech"
- minimalist-nail-ideas : "deposits for nail techs"
- nail-colors-for-skin-undertone : "taking deposits as a nail tech"
- nail-tech-booking-software-features : "how to take deposits as a nail tech"
- nail-tech-consent-and-patch-test-form : "pay a deposit"
- nail-tech-deposit-policy : "deposit policy"
- nail-tech-deposit-request-message-templates : "taking deposits as a nail tech"
- New: nail-tech-no-show-message-templates : "take a deposit at booking"
- nail-tech-refund-policy-template : "pays a deposit"
- nail-trends-2027 : "deposits for nail techs"
- ombre-nail-ideas : "taking deposits as a nail tech"
- pink-nail-ideas : "nail tech deposits"
- red-nail-ideas : "how to take deposits as a nail tech"
- short-nail-ideas : "deposits for nail techs"
- spring-nail-ideas : "deposits for nail techs"
- square-nail-ideas : "taking deposits as a nail tech"
- summer-nail-ideas : "how to take deposits as a nail tech"
- vacation-nail-ideas : "how to take deposits as a nail tech"
- what-should-nail-tech-booking-page-include : "How to take deposits as a nail tech"
- what-to-put-in-link-in-bio-beauty-creators : "deposit at booking"
- white-nail-ideas : "the nail tech guide to deposits"
- winter-nail-ideas : "nail tech deposits"

**/no-show-protection-for-nail-techs** : 19 articles (was 14)

- best-booking-app-for-brow-artists : "no-show policies"
- best-booking-app-for-estheticians : "no-show policies"
- best-booking-app-for-lash-techs : "no-show policies"
- best-booking-app-for-makeup-artists : "no-show policies"
- fresha-vs-booksy-for-nail-techs : "no-shows"
- glossgenius-vs-booksy-nail-techs : "no-show policies"
- New: how-to-create-nail-tech-waitlist : "no-show protection for nail techs"
- how-to-get-booked-out-as-nail-tech : "no-shows"
- how-to-get-more-nail-clients : "no-shows"
- New: how-to-handle-nail-client-no-shows : "how to protect yourself against no-shows"
- how-to-set-up-online-booking-nail-business : "reducing no-shows"
- how-to-start-a-nail-business-2026 : "reduces no-shows"
- New: nail-tech-cancellation-message-templates : "no-show and late cancellation protection for nail techs"
- New: nail-tech-cancellation-policy : "no-show protection for nail techs"
- nail-tech-deposit-policy : "no-shows"
- nail-tech-late-policy : "no-show policy"
- New: nail-tech-no-show-policy-examples : "protecting yourself against no-shows"
- nail-tech-refund-policy-template : "no-show protection for nail techs"
- why-booking-through-dms-costs-nail-techs-clients : "no-show rates"

**/appointment-reminders-for-nail-techs** : 13 articles (was 11)

- best-booking-app-for-estheticians : "email reminders"
- best-booking-app-for-makeup-artists : "email reminders"
- best-booking-apps-home-based-nail-techs : "automated reminders"
- best-booking-apps-mobile-nail-techs : "automated reminders"
- how-to-add-in-person-bookings-creator-business : "automatic reminders"
- how-to-build-email-list-beauty-creator : "automatic reminders"
- how-to-create-nail-client-experience : "reminder message"
- how-to-get-more-nail-client-rebookings : "reminder message"
- New: how-to-handle-late-nail-clients : "appointment reminders for nail techs"
- how-to-move-from-instagram-dms-to-online-booking : "reminder message"
- how-to-start-a-nail-business-2026 : "automatic reminders"
- New: nail-tech-booking-confirmation-templates : "appointment reminders for nail techs"
- nail-tech-consent-and-patch-test-form : "email reminder"

**/card-payments-for-nail-techs** : 8 articles (was 2)

- best-booking-apps-mobile-nail-techs : "card payment"
- New: best-tools-running-nail-business : "card payments for nail techs"
- New: how-much-deposit-should-nail-tech-charge : "card payments for nail techs"
- New: how-to-organize-nail-business-from-phone : "how nail techs take card payments"
- New: how-to-run-nail-tech-popup-events : "card payments for nail techs"
- is-glossgenius-worth-it-nail-techs : "card reader"
- New: nail-tech-beginner-business-checklist : "how nail techs take card payments"
- New: nail-tech-break-even-point : "card payments for nail techs"

### Booking page, scheduling, menu, clients

**/best-booking-app-for-nail-techs** : 13 articles (was 13)

- best-booking-apps-beginner-nail-techs : "best booking apps for nail techs"
- best-booking-apps-home-based-nail-techs : "best booking apps for nail techs"
- best-booking-apps-mobile-nail-techs : "best booking apps for nail techs"
- best-booking-apps-nail-salons : "best booking apps for nail techs"
- best-tools-running-nail-business : "best booking apps for nail techs"
- booking-app-vs-booking-website-nail-techs : "booking app"
- fresha-vs-booksy-for-nail-techs : "the best booking apps for nail techs"
- glossgenius-vs-fresha-for-nail-techs : "the best booking apps for nail techs"
- how-much-deposit-should-nail-tech-charge : "best booking apps for nail techs"
- how-to-choose-booking-app-nail-business : "booking apps"
- how-to-make-money-as-a-beauty-creator : "booking app"
- is-booksy-worth-it-nail-techs : "best booking apps for nail techs"
- should-nail-techs-use-fresha : "the best booking apps for nail techs"

**/online-booking-system-for-nail-techs** : 12 articles (was 12)

- best-booking-app-for-brow-artists : "booking page"
- best-booking-app-for-lash-techs : "booking page"
- best-booking-apps-beginner-nail-techs : "booking page"
- how-to-brand-your-nail-business : "booking page"
- how-to-get-more-nail-client-rebookings : "booking platform"
- how-to-make-money-on-tiktok-beauty-creator : "booking page"
- how-to-move-from-instagram-dms-to-online-booking : "booking page"
- how-to-start-a-nail-business-2026 : "booking system"
- linktree-alternatives-for-beauty-pros : "booking page"
- nail-tech-call-to-action-examples : "online booking system"
- what-should-nail-tech-booking-page-include : "booking page"
- why-nail-page-gets-likes-but-no-bookings : "booking page"

**/nail-tech-scheduling-app** : 11 articles (was 1)

- New: best-business-apps-nail-techs : "scheduling app for nail techs"
- booking-app-vs-booking-website-nail-techs : "scheduling tool"
- New: holiday-booking-strategy-nail-techs : "nail tech scheduling app"
- New: how-long-to-book-each-nail-service : "a scheduling app built for nail appointments"
- New: how-many-nail-clients-per-day : "nail tech scheduling app"
- New: how-to-build-weekly-nail-tech-schedule : "scheduling app for nail techs"
- New: how-to-get-more-nail-clients : "a scheduling app built for nail techs"
- New: how-to-reduce-gaps-nail-appointments : "nail tech scheduling app"
- New: nail-tech-cancellation-message-templates : "scheduling app"
- New: nail-tech-sanitation-checklist : "scheduling app"
- New: why-booking-through-dms-costs-nail-techs-clients : "scheduling app for nail techs"

**/nail-service-menu-online** : 13 articles (was 6)

- New: how-much-should-nail-tech-charge : "put your nail service menu online"
- New: how-to-create-nail-client-experience : "An online service menu"
- New: how-to-create-nail-service-menu : "how to put a nail service menu online"
- how-to-handle-difficult-nail-clients : "service menu"
- how-to-price-acrylic-gel-x-builder-gel : "price list"
- New: how-to-price-nail-art-add-ons : "online service menu"
- nail-tech-business-plan : "service menu"
- New: nail-tech-enquiry-dm-reply-templates : "service menu online"
- New: nail-tech-price-increase-message-templates : "online service menu"
- nail-tech-price-list-examples : "service menu"
- nail-tech-pricing-guide : "service menu"
- what-should-nail-tech-booking-page-include : "service menu"
- New: why-nail-page-gets-likes-but-no-bookings : "A service menu online"

**/client-management-for-nail-techs** : 12 articles (was 10)

- best-booking-apps-home-based-nail-techs : "client management"
- best-booking-apps-mobile-nail-techs : "client management"
- how-to-bring-back-old-nail-clients : "client history"
- how-to-build-email-list-nail-tech : "client list"
- how-to-get-more-nail-client-rebookings : "client history"
- how-to-get-nail-clients-slow-season : "client database"
- how-to-handle-nail-client-no-shows : "client record"
- how-to-make-money-on-tiktok-beauty-creator : "client list"
- nail-tech-client-card-system : "client card"
- New: nail-tech-client-follow-up-templates : "client management for nail techs"
- nail-tech-consent-and-patch-test-form : "client list"
- New: nail-tech-loyalty-program-ideas : "client management for nail techs"

**/nail-salon-booking-software** : 8 articles (was 0)

- New: best-booking-apps-nail-salons : "nail salon booking software"
- New: booth-rental-vs-commission-nail-techs : "nail salon booking software"
- New: home-based-nail-tech-vs-salon-suite : "booking software for a one-chair nail business"
- New: how-to-transition-home-nail-tech-to-studio : "booking software for a one-person nail salon"
- New: independent-nail-tech-vs-nail-salon : "what a one-person nail business needs from booking software"
- New: is-glossgenius-worth-it-nail-techs : "booking software for a one-person nail salon"
- New: nail-tech-booking-software-features : "nail salon booking software"
- New: when-to-get-your-own-nail-studio : "nail salon booking software for one person"

**/nail-tech-website** : 9 articles (was 1)

- booking-app-vs-booking-website-nail-techs : "nail tech website"
- New: how-to-build-nail-tech-website : "nail tech website: booking page or full site"
- New: how-to-get-nail-clients-from-google-business-profile : "do you need a nail tech website"
- New: how-to-get-nail-clients-without-instagram : "nail tech website"
- New: how-to-make-nail-business-look-professional : "nail tech website"
- New: how-to-name-your-nail-business : "your nail tech website"
- New: how-to-use-pinterest-for-nail-clients : "a nail tech website"
- New: local-seo-for-nail-techs : "what a nail tech website needs"
- New: nail-tech-booking-policy-template : "a nail tech website"

### Instagram, TikTok, link in bio

**/instagram-booking-for-nail-techs** : 11 articles (was 1)

- New: 50-instagram-reel-ideas-for-nail-techs : "your Instagram booking link"
- New: best-instagram-bio-ideas-for-nail-techs : "taking bookings straight from your Instagram bio"
- glossgenius-vs-fresha-for-nail-techs : "bookings from Instagram"
- New: how-to-get-more-local-nail-clients : "a booking link on Instagram"
- New: how-to-get-nail-clients-from-instagram : "a booking link in your Instagram bio"
- New: how-to-move-from-instagram-dms-to-online-booking : "Instagram booking for nail techs"
- New: nail-content-that-gets-bookings : "Instagram booking for nail techs"
- New: nail-tech-beginner-business-checklist : "Instagram booking for nail techs"
- New: nail-tech-branding-ideas : "how to take bookings from Instagram"
- New: nail-tech-instagram-highlight-ideas : "your Instagram booking page"
- New: why-booking-through-dms-costs-nail-techs-clients : "a booking link in your Instagram bio"

**/link-in-bio-for-nail-techs** : 12 articles (was 11)

- best-booking-app-for-makeup-artists : "link-in-bio"
- best-link-in-bio-for-beauty-creators : "link in bio"
- best-platform-to-sell-beauty-courses : "link in bio"
- how-to-add-in-person-bookings-creator-business : "link in bio"
- how-to-make-money-as-a-beauty-creator : "link in your bio"
- how-to-sell-a-beauty-ebook : "link-in-bio page"
- how-to-sell-a-nail-course-online : "link in bio"
- New: how-to-set-up-nail-tech-link-in-bio : "link in bio for nail techs"
- linktree-alternatives-for-beauty-pros : "bio link"
- nail-tech-call-to-action-examples : "link in bio"
- stan-store-alternatives-for-beauty-creators : "link in bio"
- why-nail-page-gets-likes-but-no-bookings : "link in bio"

**/tiktok-booking-link-for-nail-techs** : 9 articles (was 0)

- New: how-to-fill-last-minute-nail-appointments : "a booking link to your TikTok bio"
- New: how-to-film-nail-tech-tiktok-reels : "a booking link in your TikTok bio"
- New: how-to-get-nail-clients-from-tiktok : "a TikTok booking link for nail techs"
- New: how-to-make-money-on-tiktok-beauty-creator : "a booking link to your TikTok bio"
- New: how-to-start-a-nail-business-2026 : "TikTok booking link"
- New: nail-tech-booking-software-features : "TikTok booking link"
- New: nail-tech-business-plan : "a booking link on TikTok"
- New: nail-tech-reel-hooks : "TikTok booking link for nail techs"
- New: tiktok-ideas-nail-techs : "your TikTok booking link"

### Price of the tool

**/no-commission-booking-app-nail-techs** : 8 articles (was 1)

- fresha-vs-booksy-for-nail-techs : "marketplace fees"
- New: glossgenius-vs-booksy-nail-techs : "booking app with no commission"
- New: glossgenius-vs-fresha-for-nail-techs : "booking apps that take no commission"
- New: how-much-do-nail-techs-make : "booking apps with no commission"
- New: how-to-choose-booking-app-nail-business : "how booking apps charge nail techs, and which take no commission"
- New: is-booksy-worth-it-nail-techs : "a no-commission booking app"
- New: nail-tech-profit-margin-explained : "a no-commission booking app for nail techs"
- New: should-nail-techs-use-fresha : "no-commission booking apps for nail techs"

**/free-booking-app-for-nail-techs** : 8 articles (was 0)

- New: best-booking-app-for-makeup-artists : "free booking apps for nail techs"
- New: best-booking-apps-beginner-nail-techs : "the booking apps with a free plan"
- New: best-tools-running-nail-business : "a free booking app"
- New: how-much-does-it-cost-to-start-nail-business : "free booking apps for nail techs"
- New: how-to-get-first-10-nail-clients : "free booking apps for nail techs"
- New: nail-tech-beginner-mistakes : "free booking apps for nail techs"
- New: nail-tech-expense-list : "free booking apps"
- New: square-vs-fresha-nail-techs : "what free booking apps really cost"

### Competitor alternatives

**/fresha-alternative-nail-techs** : 8 articles (was 7)

- best-booking-app-for-brow-artists : "Fresha"
- best-booking-app-for-lash-techs : "Fresha"
- fresha-vs-booksy-for-nail-techs : "Fresha alternatives"
- glossgenius-vs-fresha-for-nail-techs : "Fresha"
- New: how-to-get-nail-clients-without-instagram : "Fresha alternative"
- linktree-alternatives-for-beauty-pros : "Fresha"
- should-nail-techs-use-fresha : "Fresha alternatives for nail techs"
- square-vs-fresha-nail-techs : "Fresha"

**/booksy-alternative-nail-techs** : 8 articles (was 6)

- best-booking-app-for-brow-artists : "Booksy"
- best-booking-app-for-lash-techs : "Booksy"
- New: best-booking-apps-home-based-nail-techs : "Booksy compared with Nelsy"
- fresha-vs-booksy-for-nail-techs : "Booksy alternatives"
- glossgenius-vs-booksy-nail-techs : "Booksy"
- New: how-to-get-nail-clients-without-instagram : "Booksy alternative"
- is-booksy-worth-it-nail-techs : "Booksy alternative for nail techs"
- linktree-alternatives-for-beauty-pros : "Booksy"

**/glossgenius-alternative-nail-techs** : 8 articles (was 4)

- New: best-booking-app-for-brow-artists : "GlossGenius alternative"
- best-booking-app-for-estheticians : "GlossGenius"
- New: best-booking-app-for-lash-techs : "our GlossGenius comparison"
- best-booking-app-for-makeup-artists : "GlossGenius"
- glossgenius-vs-booksy-nail-techs : "GlossGenius"
- glossgenius-vs-fresha-for-nail-techs : "GlossGenius"
- New: how-to-set-up-online-booking-nail-business : "GlossGenius"
- New: linktree-alternatives-for-beauty-pros : "GlossGenius vs Nelsy for nail techs"

**/vagaro-alternative-nail-techs** : 6 articles (was 0)

- New: best-booking-apps-nail-salons : "Vagaro compared with Nelsy for a solo nail tech"
- New: best-tools-running-nail-business : "Vagaro vs Nelsy for independent nail techs"
- New: how-to-switch-nail-booking-software : "Vagaro"
- New: is-glossgenius-worth-it-nail-techs : "Vagaro with Nelsy"
- New: nail-tech-booking-software-features : "Vagaro alternative for nail techs"
- New: when-to-get-your-own-nail-studio : "Vagaro"

**/square-appointments-alternative-nail-techs** : 8 articles (was 6)

- best-booking-app-for-brow-artists : "Square Appointments"
- best-booking-app-for-estheticians : "Square Appointments"
- best-booking-app-for-lash-techs : "Square Appointments"
- best-booking-app-for-makeup-artists : "Square Appointments"
- linktree-alternatives-for-beauty-pros : "Square Appointments"
- New: nail-tech-booking-software-features : "Square Appointments alternative for nail techs"
- square-vs-fresha-nail-techs : "Square Appointments"
- New: when-to-get-your-own-nail-studio : "Square Appointments"

**/acuity-alternative-nail-techs** : 7 articles (was 2)

- New: best-booking-app-for-brow-artists : "Acuity vs Nelsy"
- best-booking-app-for-estheticians : "Acuity"
- best-booking-app-for-makeup-artists : "Acuity"
- New: how-to-sell-virtual-beauty-consultations : "Acuity"
- New: how-to-set-up-online-booking-nail-business : "Acuity"
- New: nail-tech-booking-software-features : "Acuity Scheduling for nail techs"
- New: nail-tech-consent-and-patch-test-form : "Acuity alternative for nail techs"

**/styleseat-alternative-nail-techs** : 6 articles (was 0)

- New: best-booking-apps-beginner-nail-techs : "StyleSeat alternative for nail techs"
- New: fresha-vs-booksy-for-nail-techs : "StyleSeat alternative"
- New: how-to-choose-booking-app-nail-business : "StyleSeat vs Nelsy"
- New: how-to-get-nail-clients-without-instagram : "StyleSeat alternative"
- New: how-to-switch-nail-booking-software : "StyleSeat"
- New: is-booksy-worth-it-nail-techs : "StyleSeat comparison"

**/setmore-alternative-nail-techs** : 6 articles (was 0)

- New: how-to-choose-booking-app-nail-business : "Setmore"
- New: how-to-get-first-10-nail-clients : "our Setmore comparison"
- New: how-to-organize-nail-business-from-phone : "Setmore vs Nelsy"
- New: how-to-set-up-online-booking-nail-business : "Setmore"
- New: how-to-switch-nail-booking-software : "Setmore"
- New: nail-tech-expense-list : "Setmore alternative for nail techs"

**/calendly-alternative-nail-techs** : 6 articles (was 0)

- New: booking-app-vs-booking-website-nail-techs : "Calendly alternative for nail techs"
- New: how-to-choose-booking-app-nail-business : "Calendly"
- New: how-to-make-money-as-a-beauty-creator : "how Calendly compares with a booking page made for appointments"
- New: how-to-organize-nail-business-from-phone : "Calendly vs Nelsy"
- New: how-to-sell-virtual-beauty-consultations : "Calendly"
- New: nail-tech-booking-software-features : "Calendly for nail techs"

### Countries

**/booking-app-for-nail-techs-uk** : 9 articles (was 0)

- New: fresha-vs-booksy-for-nail-techs : "booking app page for UK nail techs"
- New: how-much-deposit-should-nail-tech-charge : "UK nail techs"
- New: how-much-does-it-cost-to-start-nail-business : "UK booking app page for nail techs"
- New: how-much-should-nail-tech-charge : "booking app for UK nail techs"
- New: how-to-start-a-nail-business-2026 : "the UK"
- New: nail-tech-deposit-policy : "booking app page for UK nail techs"
- New: nail-tech-monthly-income-calculator : "how Nelsy works for UK nail techs"
- New: nail-tech-price-list-examples : "the UK"
- New: should-nail-techs-use-fresha : "pounds for UK nail techs"

**/booking-app-for-nail-techs-canada** : 8 articles (was 0)

- New: best-booking-apps-home-based-nail-techs : "booking app page for nail techs in Canada"
- New: how-much-deposit-should-nail-tech-charge : "Canadian nail techs"
- New: how-to-choose-booking-app-nail-business : "Canada"
- New: how-to-set-up-online-booking-nail-business : "Canada"
- New: how-to-start-a-nail-business-2026 : "Canada"
- New: how-to-start-nail-business-from-home : "Canada"
- New: nail-tech-price-list-examples : "Canada"
- New: square-vs-fresha-nail-techs : "Canada"

**/booking-app-for-nail-techs-australia** : 8 articles (was 0)

- New: best-booking-apps-home-based-nail-techs : "the one for Australia"
- New: how-much-deposit-should-nail-tech-charge : "Australian nail techs"
- New: how-to-choose-booking-app-nail-business : "Australia"
- New: how-to-set-up-online-booking-nail-business : "Australia"
- New: how-to-start-a-nail-business-2026 : "Australia"
- New: how-to-start-nail-business-from-home : "Australia"
- New: nail-tech-price-list-examples : "Australia"
- New: square-vs-fresha-nail-techs : "Australia"

**/booking-app-for-nail-techs-ireland** : 6 articles (was 0)

- New: fresha-vs-booksy-for-nail-techs : "the one for Ireland"
- New: how-much-should-nail-tech-charge : "booking app for nail techs in Ireland"
- New: how-to-set-up-online-booking-nail-business : "Ireland"
- New: how-to-start-a-nail-business-2026 : "Ireland"
- New: how-to-start-nail-business-from-home : "Ireland"
- New: should-nail-techs-use-fresha : "euro for nail techs in Ireland"

**/booking-app-for-nail-techs-south-africa** : 6 articles (was 0)

- New: how-much-deposit-should-nail-tech-charge : "South Africa"
- New: how-to-choose-booking-app-nail-business : "South Africa"
- New: how-to-set-up-online-booking-nail-business : "South Africa"
- New: how-to-start-a-nail-business-2026 : "South Africa"
- New: nail-tech-deposit-policy : "booking app for nail techs in South Africa"
- New: nail-tech-price-list-examples : "South Africa"

## Articles that had no in-text link from another article

Each now has at least two, from related articles (nail-inspiration articles were left alone on purpose: 6 remain).

- back-to-school-marketing-nail-techs <- how-to-get-nail-clients-slow-season, summer-nail-business-marketing-ideas
- best-booking-app-for-brow-artists <- best-booking-apps-nail-salons, how-to-add-in-person-bookings-creator-business
- best-booking-app-for-estheticians <- best-booking-apps-nail-salons, how-to-add-in-person-bookings-creator-business
- best-booking-app-for-lash-techs <- best-booking-apps-nail-salons, how-to-add-in-person-bookings-creator-business
- best-booking-app-for-makeup-artists <- best-booking-apps-nail-salons, how-to-add-in-person-bookings-creator-business
- best-booking-apps-beginner-nail-techs <- how-to-get-first-10-nail-clients, nail-tech-beginner-business-checklist
- best-booking-apps-home-based-nail-techs <- home-based-nail-tech-vs-salon-suite, how-to-start-nail-business-from-home
- best-booking-apps-mobile-nail-techs <- best-booking-apps-home-based-nail-techs, how-to-run-nail-tech-popup-events
- best-booking-apps-nail-salons <- booth-rental-vs-commission-nail-techs, when-to-get-your-own-nail-studio
- best-tools-running-nail-business <- best-business-apps-nail-techs, nail-tech-starter-kit
- black-friday-ideas-nail-techs <- christmas-marketing-ideas-nail-techs, holiday-booking-strategy-nail-techs, how-to-offer-nail-gift-cards
- booking-app-vs-booking-website-nail-techs <- how-to-build-nail-tech-website, how-to-choose-booking-app-nail-business
- common-gel-x-mistakes <- gel-x-application-step-by-step, why-do-gel-x-tips-pop-off
- glossgenius-vs-booksy-nail-techs <- is-booksy-worth-it-nail-techs, is-glossgenius-worth-it-nail-techs
- glossgenius-vs-fresha-for-nail-techs <- is-glossgenius-worth-it-nail-techs, should-nail-techs-use-fresha
- how-long-to-book-each-nail-service <- how-many-nail-clients-per-day, how-to-build-weekly-nail-tech-schedule
- how-much-do-nail-techs-make <- nail-tech-pricing-guide, nail-tech-revenue-goals
- how-much-does-it-cost-to-start-nail-business <- nail-tech-beginner-business-checklist, nail-tech-business-plan
- how-often-should-nail-techs-post <- 100-nail-tech-content-ideas, nail-tech-content-calendar-30-day
- how-to-add-in-person-bookings-creator-business <- how-beauty-creators-make-money-on-instagram, how-to-make-money-as-a-beauty-creator
- how-to-apply-gel-polish-without-streaks <- how-to-get-rid-of-air-bubbles-gel-polish, how-to-make-nail-sets-look-cleaner
- how-to-apply-nail-charms-securely <- how-to-create-clean-nail-art-lines, how-to-improve-nail-art-skills
- how-to-create-nail-tech-waitlist <- how-to-handle-christmas-nail-rush, how-to-reduce-gaps-nail-appointments, nail-tech-waitlist-message-templates
- how-to-do-french-tips-evenly <- how-to-create-clean-nail-art-lines, how-to-improve-nail-art-skills
- how-to-file-nail-extensions-into-shape <- nail-file-grit-guide, nail-shapes-explained
- how-to-fill-january-nail-appointments <- christmas-marketing-ideas-nail-techs, holiday-booking-strategy-nail-techs, how-to-get-nail-clients-slow-season
- how-to-get-nail-clients-without-instagram <- how-to-get-more-local-nail-clients, how-to-get-more-nail-clients
- how-to-get-rid-of-air-bubbles-gel-polish <- common-acrylic-mistakes, how-to-apply-gel-polish-without-streaks
- how-to-handle-difficult-nail-clients <- how-to-set-boundaries-with-nail-clients, what-to-do-when-nail-client-complains
- how-to-handle-nail-client-no-shows <- nail-tech-no-show-message-templates, nail-tech-no-show-policy-examples
- how-to-improve-nail-art-skills <- how-to-create-clean-nail-art-lines, how-to-improve-nail-application-speed
- how-to-make-chrome-nails-last-longer <- how-to-apply-nail-charms-securely, how-to-improve-nail-retention
- how-to-make-money-on-tiktok-beauty-creator <- how-to-get-nail-clients-from-tiktok, tiktok-ideas-nail-techs
- how-to-offer-nail-gift-cards <- black-friday-ideas-nail-techs, how-to-increase-appointment-value, valentines-day-marketing-nail-techs
- how-to-prevent-flooded-cuticles <- common-acrylic-mistakes, how-to-make-nail-sets-look-cleaner
- how-to-price-acrylic-gel-x-builder-gel <- how-to-calculate-product-cost, how-to-create-nail-service-menu
- how-to-reduce-gaps-nail-appointments <- how-to-build-weekly-nail-tech-schedule, how-to-fill-last-minute-nail-appointments, how-to-get-more-nail-clients
- how-to-remove-nail-extensions-without-damage <- gel-x-application-step-by-step, how-to-do-nail-infill-without-bulk, nail-tech-aftercare-guide
- how-to-set-up-online-booking-nail-business <- best-booking-apps-beginner-nail-techs, best-booking-apps-home-based-nail-techs
- how-to-switch-nail-booking-software <- how-to-choose-booking-app-nail-business, how-to-set-up-online-booking-nail-business
- how-to-use-pinterest-for-nail-clients <- 100-nail-tech-content-ideas, how-to-get-nail-clients-without-instagram
- is-glossgenius-worth-it-nail-techs <- best-booking-app-for-lash-techs, linktree-alternatives-for-beauty-pros
- linktree-alternatives-for-beauty-pros <- how-to-set-up-nail-tech-link-in-bio, what-to-put-in-link-in-bio-beauty-creators
- nail-tech-beginner-business-checklist <- how-to-start-a-nail-business-2026, nail-tech-starter-kit
- nail-tech-beginner-mistakes <- how-to-get-first-10-nail-clients, how-to-start-a-nail-business-2026
- nail-tech-booking-confirmation-templates <- how-to-create-nail-client-experience, how-to-organize-nail-business-from-phone, nail-client-welcome-message-templates
- nail-tech-booking-software-features <- best-booking-apps-beginner-nail-techs, how-to-switch-nail-booking-software
- nail-tech-branding-ideas <- how-to-brand-your-nail-business, how-to-make-nail-business-look-professional
- nail-tech-break-even-point <- how-to-stop-undercharging-nail-tech, nail-tech-expense-list, when-to-get-your-own-nail-studio
- nail-tech-business-plan <- how-to-start-a-nail-business-2026, independent-nail-tech-vs-nail-salon
- nail-tech-cancellation-message-templates <- nail-tech-cancellation-policy, nail-tech-rescheduling-policy
- nail-tech-client-follow-up-templates <- how-to-create-nail-client-experience, nail-client-rebooking-message-templates
- nail-tech-consent-and-patch-test-form <- nail-tech-aftercare-guide, nail-tech-client-card-system
- nail-tech-deposit-request-message-templates <- nail-tech-booking-confirmation-templates, nail-tech-deposit-policy
- nail-tech-enquiry-dm-reply-templates <- how-to-move-from-instagram-dms-to-online-booking, nail-client-welcome-message-templates
- nail-tech-giveaway-ideas <- how-to-get-nail-clients-slow-season, how-to-grow-nail-tech-instagram
- nail-tech-instagram-highlight-ideas <- best-instagram-bio-ideas-for-nail-techs, nail-tech-story-ideas-that-get-clients-to-book
- nail-tech-loyalty-program-ideas <- how-to-increase-nail-client-retention, should-nail-techs-offer-discounts
- nail-tech-price-increase-message-templates <- how-to-manage-fully-booked-nail-schedule, how-to-transition-home-nail-tech-to-studio, nail-tech-pricing-guide
- nail-tech-profit-margin-explained <- how-to-calculate-nail-tech-hourly-rate, nail-tech-monthly-income-calculator
- nail-tech-referral-message-templates <- how-to-build-nail-client-referral-program, how-to-get-more-local-nail-clients
- nail-tech-refund-policy-template <- nail-tech-booking-policy-template, what-to-do-when-nail-client-complains
- nail-tech-rescheduling-policy <- nail-tech-booking-policy-template, nail-tech-cancellation-policy
- nail-tech-review-request-templates <- how-to-ask-nail-clients-for-reviews, how-to-get-nail-clients-from-google-business-profile
- nail-tech-sanitation-checklist <- how-long-to-book-each-nail-service, how-to-start-nail-business-from-home, nail-tech-starter-kit
- nail-tech-waitlist-message-templates <- how-to-create-nail-tech-waitlist, nail-client-rebooking-message-templates
- should-nail-techs-offer-discounts <- how-to-create-nail-service-packages, nail-tech-pricing-guide
- square-vs-fresha-nail-techs <- fresha-vs-booksy-for-nail-techs, should-nail-techs-use-fresha
- valentines-day-marketing-nail-techs <- 100-nail-tech-content-ideas, how-to-fill-january-nail-appointments, how-to-offer-nail-gift-cards
- why-booking-through-dms-costs-nail-techs-clients <- how-to-get-nail-clients-from-instagram, how-to-move-from-instagram-dms-to-online-booking
- why-do-acrylic-nails-lift <- common-acrylic-mistakes, how-to-prevent-nail-lifting
- why-does-builder-gel-lift <- common-builder-gel-mistakes, how-to-prevent-nail-lifting
- why-does-gel-polish-peel-off <- how-to-apply-gel-polish-without-streaks, how-to-improve-nail-retention
- why-nail-page-gets-likes-but-no-bookings <- how-to-get-nail-clients-from-instagram, how-to-grow-nail-tech-instagram

## Rules followed

- One sentence added, or a link appended to an existing paragraph. No title, H1, meta description, FAQ or first paragraph was changed, in any article.
- Nail-inspiration articles (read by clients) got no commercial link in the prose and were not used as sources.
- Nail-education articles got article-to-article links only (one exception: the sanitation checklist links the scheduling page from its buffer-time section).
- Every statement about a competitor or a country repeats what the linked Nelsy page already says (Setmore deposits on Pro, StyleSeat growth fees, no online deposits in South Africa, Stripe in the UK, Ireland, Canada and Australia).
- Link component and style: `<Link to="..." className="underline text-[#F52B8C]">`, as in the existing articles.

## Still under the goal of 8

- /vagaro-alternative-nail-techs : 6
- /acuity-alternative-nail-techs : 7
- /styleseat-alternative-nail-techs : 6
- /setmore-alternative-nail-techs : 6
- /calendly-alternative-nail-techs : 6
- /booking-app-for-nail-techs-ireland : 6
- /booking-app-for-nail-techs-south-africa : 6

StyleSeat, Setmore and Calendly are not mentioned in any article, and Vagaro only in passing; Ireland and South Africa are never mentioned.
More links there would be forced. The honest fix is new content: an article per competitor (for example "Is StyleSeat worth it for nail techs?") and
country articles (pricing in euro, rand), each linking to its page.

## Site-wide blocks (not changed, owner decision)

- Footer (`src/components/layout/SiteFooter.tsx`): the Compare, Guides and By country columns list all 30 commercial pages plus five comparison articles on every page.
  Suggested: keep 8 to 10 (best booking app, online booking system, deposits, no-show protection, Instagram booking, link in bio, pricing, and the two or three
  alternatives that get searches: GlossGenius, Booksy, Fresha), and replace the rest with one "All comparisons" and one "All guides" hub link. Countries: one hub link.
- "Guides for nail techs" box under every pro article (`PRO_GUIDES` in `src/lib/articleRegistry.ts`): same list on every article. Suggested: 4 links chosen by the article category.
- The check in `scripts/seo-audit.mjs` fails the build when a commercial page has fewer than 5 in-text links, and warns under 8.
