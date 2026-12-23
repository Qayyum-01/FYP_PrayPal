# PrayPal design direction

## Design read

Reading this as: a calm, mobile-first salah practice app for muallaf, on a near-black canvas with dark surface steps and one lime signal. Dial: ENERGY 1 / RHYTHM 2 / MOTION 2.

The product is a learning companion, not a social feed. The interface should feel quiet enough to use before Fajr and clear enough to follow while standing on a prayer mat. The signed-in app shares the login page's near-black `#0A0A0F` canvas so the experience stays one continuous dark room.

## Identity

The palette follows a 60/30/10 split.

- **Ink `#0A0A0F`** is 60 percent. It carries the page canvas, top bar, login form panel, and login transition.
- **Dark surfaces `#151A21` and `#262C34`** are 30 percent. They carry cards, inputs, nested surfaces, and hover steps.
- **Lime `#A3E635`** is 10 percent. It marks primary actions, active destinations, focus rings, key data, the qiblah needle, the progress fill, and practiced days. Lime fills take dark ink `#17210A` text.

The identity motif is **five marks**, one for each daily prayer. In the brand mark they read left to right as magenta `#D6249F`, orange `#EA580C`, purple `#7B3FE4`, red `#E03131`, and navy `#174A7C` on a black tile with ice text. The mark appears in the favicon, the top bar, the authentication panel, and the login transition, with the wordmark accent in magenta. The streak adds an **aqua flame**, which is a real state marker: it lights when the current streak is above zero and stays dim at zero.

The favicon pairs the five colored marks with the lowercase Outfit wordmark in ice. The top bar uses the same tile and bars without the wordmark so the visible wordmark is not repeated.

## Palette

| Token | Value | Role |
| --- | --- | --- |
| Ink | `#0A0A0F` | Page canvas, top bar, login form panel |
| Surface | `#151A21` | Cards and panels |
| Surface 2 | `#262C34` | Inputs, nested surfaces, hover |
| Text | `#F5F7FB` | Primary text |
| Muted | `#AAB6C2` | Secondary text |
| Lime | `#A3E635` | Primary action, active state, key data, focus |
| On lime | `#17210A` | Text on a lime fill |
| Lime soft | `#243018` | Active pill and completed icon fill |
| Line | `#2A323D` | Decorative dividers |
| Line strong | `#708294` | Input and control boundaries |
| Danger | `#FF9AA8` | Validation errors |
| Success | `#86EFAC` | Completed states |
| Focus | `#A3E635` | Focus ring on ink |

All text pairings were checked with the antislop contrast script. Text on ink is 18.42:1. Text on surface is 16.29:1. Muted on surface is 8.47:1. Ink on lime is 11.07:1. Lime on ink is 13.1:1. Lime on lime soft is 9.22:1. Danger on surface is 8.69:1. Success on lime soft is 9.9:1. Control borders `#708294` are 3.56:1 against surface 2 and 4.99:1 against ink.

The palette is three dark neutral steps, one lime accent, and danger and success colours. The five brand-mark colours sit only in the favicon and brand marks. The prayer photos bring their own natural colours, and every label over them sits on a deep scrim.

## Typography

- **Lora** for headings and the wordmark. Its organic serif curves give the product a human, unhurried voice that suits a learning companion. It is not the default geometric sans used by most generated apps.
- **Raleway** for body and interface text. It stays open and legible at small sizes and pairs with Lora without competing.

Body text is 16px with a 1.6 line height. Small labels are 13px or larger. No wide-tracked uppercase labels and no monospace headings.

## Layout

- The homepage opens with a full-viewport hero over the night mosque photo with its crescent moon, sitting under the fixed app top bar. It keeps the inspo headline Motion. Discipline. Result. and a glass Ask us a question card at bottom left that opens `/ask`. The coach block, signature, headline subcopy, phone number, Reserve a court CTA, and Vacation Spot stats are removed. The normal home content follows below the hero when the page scrolls.
- Desktop uses a single sticky top bar in flat near-black ink. The app destinations keep their names Home, Practice, History, Ask, and Qiblah, styled with the inspo's condensed light links and yellow-lime active colour. The PrayPal wordmark and five-mark icon are centered, and logout sits on the right. The left rail is gone, so the content column gets the full width.
- Mobile uses the same top bar with the centered wordmark and right logout, plus a floating frosted dark pill bottom bar for the five destinations. The active destination sits in a lime-tinted dark pill with lime icon and label; inactive destinations stay flat on the frosted bar.
- The login page is a split canvas. On desktop, the sujud photo fills the left panel under a deep scrim that keeps the centered white headline and supporting copy readable. The photo and its blurred copy wash into near-black across the right edge of the panel before the form. On narrow screens the same photo sits above the form and fades into the near-black below. The form panel is `#0A0A0F`, not pure black, with white text and one lime `#A3E635` action.
- The home screen is built around one decision: which prayer to practice next. The streak is the dominant surface, the prayers are five photo cards, and the camera notice is deliberately quieter.
- The prayer cards use the five supplied photos: before dawn, midday, afternoon, sunset, and night. At rest a card shows only its sky label and prayer name. Hover or keyboard focus reveals the Arabic name, rakat count, exact time for the selected place, last practice, and a Let's Practice button.
- On touch and narrow screens the details cannot live behind hover, so the card becomes a photo above a solid ocean info panel. The same information stays visible, and no action depends on a pointer.
- A small weather line sits beside the home greeting. It names the city, temperature, condition, and offers a refresh action.
- The practice session is a stepper with one movement per screen. The session is the product working, so it gets the most space and the clearest controls.
- History is a record, not a dashboard. One summary panel and a dated list, without invented deltas or filler activity.

## Canvas and prayer imagery

The signed-in canvas is flat near-black `#0A0A0F`, the same ink as the login form panel. Cards and panels sit above it at `#151A21`, and inputs and nested surfaces at `#262C34`. The five prayer cards carry their own photographs with deep scrims for legibility and stay natural rather than being duotoned. The login page carries its own sujud photo and uses the same `#0A0A0F` ink on the form side.

The night mosque photograph belongs only to the homepage hero, where it fills the first viewport behind a dark gradient scrim and fades into `#0A0A0F`. It is not a background on the other signed-in screens.

The old time-aware sky and Madinah backdrop component remain in the code but are no longer mounted.

Weather still comes from Open-Meteo for the last city selected on the Qiblah page, with Kuala Lumpur as the default. It now drives the status line only. If the request fails, the line says the weather is unavailable. It never shows an invented temperature.

## Shape and elevation

- Cards use a 16px radius. Buttons, inputs, and icon boxes use 10px. Week marks and suggestion buttons use 8px. The variation marks a hierarchy instead of making every element a pill. The mobile bottom bar and its active item are the one pill pair.
- Most surfaces use a 1px line, not a shadow. Shadows sit only on the floating mobile bar and the modal, because they genuinely sit above the page.
- No background grid or decorative dots. Gradients are limited to photo scrims, the homepage hero wash, and the login photo wash. Glass is limited to the homepage Ask us a question card, the mobile floating bar, and the login liquid cursor. Lime is used as a fill, mark, or focus ring, not as a page-wide glow.

## Motion

MOTION is 2. Motion marks arrival, keeps the scroll responsive, and gives the photo cards a reveal, then it stops. Six moments carry it:

- **Headings.** The page title settles in once on arrival. Section titles rise 16px and fade in as they reach the viewport, in a short stagger when several arrive together.
- **Login transition.** After a successful login or account creation, the favicon mark draws its five colored bars on the black tile, the wordmark follows, and a short status line names the step. It holds for under a second and hands off to the home screen already animating underneath. It never appears on a refresh or a restored session.
- **Liquid cursor.** On the login page, a fine pointer pulls a large gradient blob plus four smaller blobs that trail behind, fuse through an SVG goo filter, and settle back into one orb at rest. The native pointer stays on top. Touch devices and reduced motion do not mount it.
- **Buttons.** Primary and secondary buttons lift 2px on hover, only on devices with a real pointer.
- **Prayer cards.** The photo scales slightly and the details rise in on hover or keyboard focus. On touch the details are already visible.
- **Streak flame.** The lit flame burns with a low amplitude flicker, its eyes follow the pointer, and press and hold stokes it into a shout. At zero it stays still and dim, and press gives only a small sputter.
- **Scroll.** Lenis smooths wheel scrolling and is synced with ScrollTrigger. Touch devices keep native scrolling, and a route change jumps to the top instantly.

The streak flame and the login liquid cursor are the only continuous loops. Everything above stops under `prefers-reduced-motion: reduce`, which shows content immediately, skips the heading and step reveals, replaces the login transition with a short crossfade, leaves scrolling native, removes the card and photo transitions, omits the liquid cursor, and freezes the flame while keeping its press feedback. A heading is never hidden by CSS: the browser paints it visible, and the animation script opts in.

## Decisions and reasons

- **A near-black canvas shared with login.** The signed-in app uses the same `#0A0A0F` ink as the login form panel. Reusing one dark room keeps the handoff from login to home seamless and lets the prayer photos and lime actions carry the colour.
- **A homepage hero, not a global backdrop.** The night mosque photo and the inspo headline sit at the top of the homepage, and the normal home layout follows on scroll. Other signed-in screens stay on flat ink so cards and prayer photos never compete with a second photo behind them.
- **Inspo navigation style with app words.** The homepage hero uses the existing fixed top bar with the app's real destinations, Home, Practice, History, Ask, and Qiblah, borrowing the inspo's condensed light type and yellow-lime active colour. The inspo's literal padel links are not used.
- **A floating pill bottom bar on mobile.** The five destinations sit in a translucent dark capsule above the page, with the current one in a lime-tinted dark pill. The frosted surface and its shadow are the one floating exception on mobile because the bar overlaps scrolling photos and needs separation from them. The authentication page pairs the five-bar mark with a warm sujud photo that fades into the shared near-black ink, and the login transition keeps the favicon's black tile.
- **Lime as a fill and focus mark.** Lime is the single accent on the dark surfaces. It appears as primary button fills with dark ink text, active states, focus rings, practiced days, the progress fill, and the qiblah needle. On ink it clears AA as text too, though it stays mostly a fill or mark so the accent stays near 10 percent.
- **The five supplied photos instead of generated scenes.** They are specific, real, and give each prayer a distinct moment. A gradient scrim is the only treatment, so the photographs remain recognizable.
- **A solid ocean panel on touch.** Hover is not a touch interaction. The split panel keeps every time and action visible at 390px without putting light text on a bright cloud.
- **The old dark sky is retired.** It belonged to the midnight build. The component is kept for a future scene rather than deleted.
- **Details on hover, never hover only.** The desktop cards reveal time and action on hover, keyboard focus, or touch. No information is locked behind a pointer.
- **Sand gold is gone.** The old gold signal was tied to the photographic dusk sky. The new palette uses aqua, which sits between the ocean structure and the ice canvas as a clear third voice.
- **Motion as arrival, not decoration.** The heading reveal marks where a block starts, the login transition marks the handoff from auth to the app, and the photo reveal marks the card the pointer is on.
- **GSAP with ScrollTrigger for headings.** ScrollTrigger measures the real document instead of guessed viewport math, fires each section title once, and cleans up on route change.
- **Motion for the login transition.** The five-bar mark is the product's motif, so animating it turns a wait into a branded handoff. The overlay is capped under a second and never fakes a longer load.
- **Lenis for wheel scrolling only.** Smooth wheel motion suits a calm reading app on desktop. Touch devices keep native scrolling, where smoothing fights the operating system.
- **A living streak flame.** The flame is the one place the app is allowed to be playful, because the streak is the user's own effort looking back at them. It stays still and dim at zero so the joke never replaces the meaning.
- **Lora plus Raleway.** A serif heading gives the learning material a human, editorial tone. Raleway keeps long instructions readable.
- **A five-mark motif.** It encodes the product's real structure and gives the auth panel, login transition, and favicon a shared identity.
- **A photo-led login page.** The sujud silhouette against the sunset gives the first screen one devotional image, and the blurred near-black wash turns that image into the form instead of parking it in a separate black brand panel. The form panel is near-black `#0A0A0F` rather than pure black, and the lime action button is the single accent on that side.
- **A favicon-coloured liquid cursor.** The login page is the first impression, so the pointer trail carries the five-bar mark into motion. It follows the spring-chased blob recipe, merging a main orb and four followers through an SVG goo filter and screen blending. The native cursor stays on top, which keeps text inputs, buttons, and keyboard focus intact, and the effect runs only on fine pointers without reduced motion.
- **A camera notice instead of a camera feature.** The computer vision work is not built. The notice asks for camera access only to test the browser permission, then stops the stream immediately. The copy says so.
- **Local accounts with hashed passwords.** The prototype stores a per-user salt and a SHA-256 hash in localStorage. This keeps the demo working without a server while avoiding plain-text passwords. It is still not production authentication, and the interface says so.
- **A rule-based chat instead of a generated one.** The prototype answers a small, honest set of questions and points rulings to a qualified teacher. It does not pretend to be a scholar.

## Content rules

- No em dashes.
- No fabricated statistics, testimonials, or social proof.
- Empty states are written as real empty states, not decorated with filler data.
- "Not built yet" is stated plainly wherever the computer vision feature is mentioned.
- Weather failure is labelled, and no temperature is shown when the request fails.
- Copy is specific to salah practice for muallaf. It avoids "AI powered", "seamless", and other generic product language.
