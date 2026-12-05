# PrayPal design direction

## Design read

Reading this as: a calm, mobile-first salah practice app for muallaf, in a midnight navy sky with one electric lime signal. Dial: ENERGY 1 / RHYTHM 2 / MOTION 2.

The product is a learning companion, not a social feed. The interface should feel quiet enough to use before Fajr and clear enough to follow while standing on a prayer mat.

## Identity

The palette has one voice, one reading surface, and one signal.

- **Midnight navy `#102C40`** is the sky. It carries the page background, the weather atmosphere, and the cards. It reads as calm and grounded, not as the usual neon-on-black developer default.
- **Cloud white `#F7FAFC`** is the text. It carries headings, body copy, and the important labels. Softer cloud text carries secondary copy.
- **Electric lime `#DBFF00`** is the signal. It marks primary buttons, active destinations, key numbers, links, the qiblah needle, the practice progress, and the streak flame. It is not spread across every border and icon.

The identity motif is **five marks**, one for each daily prayer. It appears in the authentication panel, the login transition, and the favicon. The streak adds a **lime flame**, which is a real state marker: it lights when the current streak is above zero and stays dim at zero.

There is no logo asset beyond the text wordmark. The favicon uses the five-mark motif as a temporary placeholder until a real mark exists.

## Palette

| Token | Value | Role |
| --- | --- | --- |
| Midnight | `#102C40` | Page and weather canvas |
| Cloud | `#F7FAFC` | Headings and body text |
| Cloud soft | `#B8C9D6` | Secondary text |
| Surface | `#16374F` | Cards and panels |
| Surface 2 | `#1C4059` | Nested surfaces and quiet rows |
| Lime | `#DBFF00` | Primary action, active state, key data, flame |
| Lime strong | `#C8ED00` | Primary action hover |
| Lime soft | `#284538` | Active navigation and icon boxes |
| On lime | `#102C40` | Text on a lime fill |
| Line | `#2A4A61` | Decorative dividers |
| Line strong | `#6F8BA3` | Input and control boundaries |
| Danger | `#FF8A9A` | Validation errors |
| Success | `#DBFF00` | Completed states |
| Focus | `#F7FAFC` | Focus ring |

Weather moods shift the sky and the surface depth:

| Mood | Midnight | Surface | Line strong |
| --- | --- | --- | --- |
| Clear | `#102C40` | `#16374F` | `#6F8BA3` |
| Hot | `#102C40` | `#17394F` | `#6F8BA3` |
| Rain | `#0B2537` | `#123349` | `#7F9CB3` |
| Night | `#071A29` | `#0D2436` | `#7894AB` |

All text pairings were checked with the antislop contrast script. Cloud on midnight is 13.76:1, cloud soft on midnight is 8.49:1, lime on midnight is 12.58:1, navy on lime is 12.58:1, cloud soft on surface is 7.30:1, and lime on lime soft is 9.16:1. Control borders are at least 3.48:1 against their surface.

The active palette is three brand colours plus neutral navy steps and one danger colour. Success uses the lime signal. The only extra hue is a low-opacity warm haze in the hot sky, where it serves the weather state rather than a UI role.

## Typography

- **Lora** for headings and the wordmark. Its organic serif curves give the product a human, unhurried voice that suits a learning companion. It is not the default geometric sans used by most generated apps.
- **Raleway** for body and interface text. It stays open and legible at small sizes and pairs with Lora without competing.

Body text is 16px with a 1.6 line height. Small labels are 13px or larger. No wide-tracked uppercase labels and no monospace headings.

## Layout

- Desktop uses a sticky left rail for navigation and a wide content column. The rail groups destinations into Practice and Support.
- Mobile uses a top bar and a five-item bottom bar. Five is the whole product surface, so it fits the navigation limit without hiding a destination in a menu.
- The home screen is built around one decision: which prayer to practise next. The streak is the dominant surface, the prayers are a list, and the camera notice is deliberately quieter.
- A small weather line sits beside the home greeting. It names the city, temperature, condition, and offers a refresh action. The background itself carries the mood.
- The practice session is a stepper with one movement per screen. The session is the product working, so it gets the most space and the clearest controls.
- History is a record, not a dashboard. One summary panel and a dated list, without invented deltas or filler activity.

## Weather

PrayPal has one fixed dark identity. The sky changes with the current condition and local time:

- **Clear** adds a soft top light to the midnight navy.
- **Hot** adds a restrained warm haze at the top of the sky.
- **Rain** adds a static diagonal rain texture and a cooler wash.
- **Night** darkens the navy palette and adds a few stars.

Weather comes from Open-Meteo for the last city selected on the Qiblah page, with Kuala Lumpur as the default. If the request fails, the sky falls back to local time: night from 19:00 to 06:00, clear otherwise. The home status line says when weather is unavailable. It never shows an invented temperature.

## Shape and elevation

- Cards use a 16px radius. Buttons, inputs, and icon boxes use 10px. Week marks and suggestion buttons use 8px. The variation marks a hierarchy instead of making every element a pill.
- Most surfaces use a 1px line, not a shadow. The only shadow is on the modal, because it genuinely floats above the page.
- No decorative gradients, glass, glow, background grid, or decorative dots. The weather skies use restrained atmospheric gradients and a static rain texture, each tied to the current condition.

## Motion

MOTION is 2. Motion marks arrival and keeps the scroll responsive, then it stops. Four moments carry it:

- **Headings.** The page title settles in once on arrival. Section titles rise 16px and fade in as they reach the viewport, in a short stagger when several arrive together. The reveal tells the reader where the next block begins.
- **Login transition.** After a successful login or account creation, the favicon mark draws its five lime bars on the midnight tile, the wordmark follows, and a short status line names the step. It holds for under a second and hands off to the home screen already animating underneath. It never appears on a refresh or a restored session.
- **Buttons.** Primary and secondary buttons lift 2px on hover, only on devices with a real pointer. Rows, icon buttons, and text links keep their color-only hover so the rail stays calm.
- **Streak flame.** The lit flame burns with a low amplitude flicker, its eyes follow the pointer, and press and hold stokes it into a shout. It is the one continuous loop in the app, and only while the streak is lit. At zero it stays still and dim, and press gives only a small sputter.
- **Scroll.** Lenis smooths wheel scrolling and is synced with ScrollTrigger. Touch devices keep native scrolling, and a route change jumps to the top instantly.

Nothing else loops. Everything above stops under `prefers-reduced-motion: reduce`, which shows content immediately, skips the heading and step reveals, replaces the login transition with a short crossfade, leaves scrolling native, and freezes the flame while keeping its press feedback. A heading is never hidden by CSS: the browser paints it visible, and the animation script opts in.

## Decisions and reasons

- **Midnight navy as the canvas.** The app is used before dawn and at night, so a deep sky is a real context, not a generic dark default.
- **Cloud white as the text.** It keeps long prayer instructions readable against navy without adding a second accent.
- **Lime as the single signal.** One electric colour marks the action and the current state. Spreading it across every border would remove its meaning.
- **A fixed dark palette instead of a light and dark toggle.** The midnight sky is the brief. The weather state controls brightness instead of a theme switch.
- **A weather-reactive background.** It gives the app atmosphere and context without adding a weather page. The small status line makes the state legible.
- **Motion as arrival, not decoration.** The heading reveal marks where a block starts, the login transition marks the handoff from auth to the app, and the button lift confirms the control under the pointer. All three serve a moment the user is already in.
- **GSAP with ScrollTrigger for headings.** ScrollTrigger measures the real document instead of guessed viewport math, fires each section title once, and cleans up on route change.
- **Motion for the login transition.** The five-bar mark is the product's motif, so animating it turns a wait into a branded handoff. The overlay is capped under a second and never fakes a longer load.
- **Lenis for wheel scrolling only.** Smooth wheel motion suits a calm reading app on desktop. Touch devices keep native scrolling, where smoothing fights the operating system.
- **A living streak flame.** The flame is the one place the app is allowed to be playful, because the streak is the user's own effort looking back at them. Its eyes follow the pointer and it shouts when stoked, which makes the state marker worth touching. It stays still and dim at zero so the joke never replaces the meaning.
- **Fire for the streak.** The flame is a real state marker, not decoration. It lights at one day and stays dim at zero.
- **Lora plus Raleway.** A serif heading gives the learning material a human, editorial tone. Raleway keeps long instructions readable.
- **A list for the five prayers.** The five prayers are a fixed, ordered set. A row list makes comparison easy and avoids five identical feature cards.
- **A five-mark motif.** It encodes the product's real structure and gives the auth panel and favicon a shared identity without inventing an ornamental Islamic pattern.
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
