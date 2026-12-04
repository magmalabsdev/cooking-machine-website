# Ceres 1H: product landing page

A static, single-page site for **Ceres 1H by Magma Labs**. It uses plain HTML, CSS and JS with no build step, so it runs on GitHub Pages.

```
index.html          the page (logo sprite inlined at the top of <body>)
css/styles.css      Magma Labs brand tokens + layout
js/config.js        Google Form settings for the waitlist  ← edit this
js/main.js          waitlist submit, sticky sub-nav, carousels, hex field
photos/             every image on the page (replace by filename)
assets/             logo-color.svg (dark grounds only), logo-outline.svg
fonts/              Open Sauce Two 400/500/700 (OFL, see OFL-LICENSE.txt)
```

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Connect the waitlist (Google Form)

1. Create a Google Form with one **Short answer** question, e.g. "Email". You can turn on response validation (Text → Email) if you like. Under Settings → Responses, make sure **Collect email addresses** is *off* and **Restrict to users in your organization** is off, so anyone can submit.
2. Click ⋮ → **Get pre-filled link**, type any value in the email field, then click **Get link** and copy it. The link contains `entry.123456789=...`. That `entry.123456789` is your **EMAIL_ENTRY_ID**.
3. The same link starts with `https://docs.google.com/forms/d/e/<long id>/viewform`. Replace `viewform` with `formResponse`. That's your **GOOGLE_FORM_ACTION**.
4. Paste both into `js/config.js`.
5. Submit a test email on the page, then check the form's **Responses** tab.

Google Forms doesn't return CORS headers, so the page can't read the reply. It shows "You're on the list" once the request has been sent. Until `config.js` is filled in, the form shows a "not connected yet" message instead of pretending to succeed.

## Replacing photos

Every image on the page is a file in `photos/`, named for what it should show. Each one currently holds a bright green placeholder with instructions. To replace one, save your photo over the file **with the same name** (keep the `.jpg` extension). No code changes are needed. Photos are cropped to fill their space, so keep the subject near the middle.

| File | Where | Shape |
|---|---|---|
| `hero-full-system-render.jpg` | Top of page, full screen, headline overlaid | Wide 16:9, e.g. 2880×1600. Keep the top third calm and dark. |
| `concept-calligraphy-robot-arm-in-kitchen.jpg` | Concept slide 1 | Tall, ~800×1000 or larger |
| `concept-movable-type-single-purpose-food-machine.jpg` | Concept slide 2 | Tall |
| `concept-typewriter-ceres-modules-as-one-system.jpg` | Concept slide 3 | Tall |
| `system-full-width-overview.jpg` | System section, edge to edge | Ultra-wide 21:9, e.g. 2880×1234 |
| `dispenser-high-volume-solid.jpg` | Dispensers carousel | Tall |
| `dispenser-low-volume-solid-concept-sketch.jpg` | Dispensers carousel (in planning) | Tall |
| `dispenser-high-volume-liquid-tank-and-pump.jpg` | Dispensers carousel | Tall |
| `dispenser-low-volume-liquid-trays-and-syringe.jpg` | Dispensers carousel | Tall |
| `dish-sandwich-bread.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `dish-chocolate-chip-cookies.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `dish-flatbread-pizza-crust.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `dish-dinner-rolls.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `dish-soft-pretzels.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `dish-buttermilk-biscuits.jpg` | Example dishes carousel | Wide 4:3, ~1280×960 or larger |
| `mixing-unit.jpg` | Mixing unit slide | Tall |
| `oven.jpg` | Oven slide | Tall |

On phones, the tall photos are shown at 4:3, so the top and bottom are cropped.

## Deploy to GitHub Pages

Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.

Don't add a `.nojekyll` file. Pages' default Jekyll build skips dot-folders, which keeps `.claude/` (brand kit PDF, font zip) off the public site.
