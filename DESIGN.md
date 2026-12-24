# INO design system

INO uses white paper surfaces, a soft neutral canvas, charcoal controls, and the gray cat mascot with amber eyes. The public homepage and workspace share this visual language. References inform spacing, hierarchy, and calendar organization; layouts remain specific to internship records.

## Typography and layout

Self-hosted DM Sans provides regular, medium, and semibold weights. Large greetings lead into clear actions. Rounded cards use fine neutral borders and restrained shadows. On desktop, a rounded sidebar frames the workspace; small screens retain native navigation and stacked layouts.

## Public website

The homepage pairs a large two-line introduction with labeled example product previews. Feature tabs, guide steps, FAQs, download availability, and the footer web-app entry remain functional. Charcoal sections provide contrast between light sections. No invented testimonials or availability claims.

## Workspace

The overview prioritizes attendance, journal, expenses, and reports. Actual credited hours and training goals drive the progress card; the mascot sits within its progress ring. Calendar cells connect recorded attendance, journal entries, and expenses to a selected-day detail panel. Empty states explain the next action without fabricated records.

## Motion and accessibility

Keep transitions short and purposeful. Mascot gestures are finite, and reduced-motion preferences suppress movement. Preserve labeled controls, keyboard operation, readable contrast, responsive document scrolling, and visible local-mode and sign-out controls.

## Validation

TypeScript, existing domain/security tests, release configuration and credential scans, and browser checks at desktop and phone widths protect functionality. The Expo application continues using its existing framework and data model.

## Journal and mobile tools

The journal pairs a searchable entry collection with a full-screen phone writing canvas. Prompts append text without replacing existing writing. Titles are optional and derive from the first line when omitted; drafts remain local until saved. Mobile navigation exposes Calendar beside Home, Time, and Journal. More contains Expenses, Reports, and Settings so all workspace routes remain reachable. Installed native builds must be rebuilt to receive code changes.

## Typeface and scroll showcase

DM Sans is the sole application typeface: regular, medium, and semibold. Shared assets supply the public website, login, iOS/Android UI, and embedded report fonts; browser/system families are fallback only. Public headings use normal styling. The feature showcase uses four complete, full-width cards with their own descriptions and product previews. On viewports tall enough to fit each card, sticky positioning overlaps the cards while GSAP ScrollTrigger narrows rear layers as the next card arrives. The motion reverses with scroll. Attendance, Journal, Expenses, and Calendar each have a numbered card; the redundant feature selector is removed. On small screens, tall cards scroll completely before sticking at a height-aware offset, allowing the next card to overlap. Reduced-motion preferences keep cards in normal document flow. Animation contexts and triggers revert on resize and unmount.

## Product preview gallery

An original monochrome gallery introduces four labeled example screens. A pause control stops gallery motion and phone screen rotation; choosing a screen also pauses autoplay. Motion runs only while the section is visible and respects reduced-motion preferences. A browser-workspace panel links to the real web app. No rankings, awards, partnerships, or testimonials are implied.
