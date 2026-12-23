# INO website

The public website introduces the internship app. Its visual identity is quiet,
precise, and friendly: a white canvas, navy typography, product previews, and the
gray cat mascot with glasses and a charcoal hoodie. The app remains accessible through the footer's Web app link.

## Typography

Self-host DM Sans from the existing package. Use 400 for prose, 500 for display and
controls, 600 where emphasis is needed, and 400 italic for the hero and closing
headline's second line. Display tracking stays at or above -0.04em. Marketing body
text is 16–17px; smaller text is limited to supporting metadata and scaled product
previews. Balance headings and keep prose measures comfortable.

## Color and layout

The website uses a white canvas (#FFFFFF), cool gray surfaces (#F5F7F8 and
#EAF0F3), navy text and buttons (#11212D), slate secondary text (#52646F), and
subtle separators (#DCE3E7). The public site is always light. The shared app
palette in `src/brand.ts` continues to support the workspace’s own theme setting.
The cat retains its amber eyes, gray fur, and charcoal hoodie. Keep content on a centered 1200px
grid, with 56px desktop outer space and 20px phone outer space. Separate sections
generously; group related controls tightly. Avoid decorative heading labels,
arbitrary numbered sections, and unnecessary outer cards.

## Product and behavior

The hero pairs an example desktop workspace with a phone preview. Illustrative
records are labeled as examples. Avoid invented reviews, usage figures, prices,
or claims that mobile downloads are available before store links exist. Preserve
the feature tabs, keyboard navigation, guide reading checklist, FAQ disclosure,
mobile navigation, document scrolling, and footer web-app entry point.

## Motion and finish

One short entrance introduces the hero and product preview. The rest of the page
stays steady. Links underline on hover, buttons lift subtly, and controls respond
to press and focus. Reduced motion disables animation and smooth scrolling.
Browser selection, scrollbars, focus indicators, and numeric alignment are themed.
Review desktop, tablet, and phone renders together before shipping.

## Mobile workspace ? December 2026

The installed mobile app uses a monochrome palette: #F7F7F7 canvas, white panels, #171717 type and actions, #626262 supporting text, #E3E3E3 separators, and #ECECEC selected states. Dark mode uses charcoal surfaces and white foregrounds. Existing theme choices are retained; new workspaces default to light. The public website remains independently styled.

At compact widths, the home screen prioritizes a personal greeting, the supplied cat companion, four working shortcuts, the live time tracker, progress, metrics, recent journal entries, and allowance. Display only real stored records, including honest empty states. Fixed bottom navigation preserves access to Home, Time, Journal, Expenses and More. Touch controls have a minimum 44px target and support safe-area insets. The tracker is charcoal with high-contrast controls. Preserve all timing, editing, persistence and sync behavior.

## Mobile welcome and settings

The mobile welcome is a full-height monochrome study illustration with the existing INO mascot. Explicit sign-in and local-mode actions lead to separate account or workspace views. Settings uses searchable groups, an expandable Sign in & sync section, internship summaries, Light and Dark previews, button sounds, real backup/restore actions, and an illustrated About panel. Do not add nonfunctional biometric, subscription, community, or update controls from references. The optional four-step setup guide saves name and required hours through the existing store; users can skip it or reopen it from Settings.
