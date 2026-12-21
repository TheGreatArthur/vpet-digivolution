<p align="center">
  <img src="docs/logo.png" width="96" alt="DigiLine logo, the Tyranomon sprite">
</p>

<h1 align="center">DigiLine · V-Pet Digivolution</h1>

<p align="center">
  A family tree editor for Digimon V-Pets: <b>Digital Monster Color</b> and <b>Pendulum Color</b>.<br>
  Build an evolution tree, link two forms, set the evolution conditions and test the thresholds.
</p>

<p align="center">
  <a href="https://vpet-digivolution.vercel.app"><b>▶ Open the live app</b></a>
</p>

![DigiLine editor, light theme](docs/screenshots/editor-light.png)

## Features

- **Evolution tree editor.** Drag sprites onto the canvas, then link a Digimon to its next stage.
- **V-Pet rules.** Set the time, care mistakes, training, overfeeds, sleep disturbances, condition and effort hearts, battles and win rate for each branch. Jogress, Area and Default branches are supported.
- **Condition tester.** Enter values and see whether an evolution triggers and its success odds.
- **359 built-in Digimon.** 13 sprite sheets (DMC Ver. 1–5 and Pendulum Color 0–7) with 12 poses each, battle portraits and custom creations.
- **Sprite import.** Load PNG sheets from The Spriters Resource, 16 × 16 pose strips or a ZIP. Names and stages are detected automatically.
- **Export.** Save an editable JSON project or a PNG image of the tree. Projects are saved automatically in the browser.
- **Light and dark mode.** Follows your system setting. Switch it with the moon/sun button in the header.
- **Animation players.** Standalone pages with 10 animations for V-mon, Guilmon, Growlmon and WarGrowlmon.

## Screenshots

| Dark mode | Library |
| --- | --- |
| ![Editor in dark mode](docs/screenshots/editor-dark.png) | ![Sprite library](docs/screenshots/library.png) |

| Sprite poses | Condition tester |
| --- | --- |
| ![Sprite preview with the 12 poses](docs/screenshots/sprite-preview.png) | ![Testing an evolution](docs/screenshots/evolution-test.png) |

| Animation player | Mobile |
| --- | --- |
| ![WarGrowlmon animation player](docs/screenshots/animation-player.png) | ![Mobile layout](docs/screenshots/mobile.png) |

## Design

The look is inspired by the V-Pet devices themselves:

- **Plastic shell.** Thick dark outlines and hard, offset shadows on cards and buttons.
- **Dot-matrix LCD.** Every sprite sits on a small green-grey LCD screen with a visible pixel grid.
- **A/B/C buttons.** Primary actions are orange keys that press down when clicked.
- **Digimon colours.** Digimon orange as the accent and logo blue for links and focus.
- **Pixel type.** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) for the brand, titles and Digimon names. Body text stays in the system font for readability.

The logo is the Tyranomon sprite from Digital Monster Color Ver. 1.

## Run locally

The app is plain HTML, CSS and JavaScript in `dist/`. No build step is needed. With Python 3 installed, run this from the repository root:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Then open <http://127.0.0.1:8080/> in a recent browser.

## Deployment

The app is hosted on [Vercel](https://vercel.com). Each push to `main` deploys to production. `vercel.json` serves the `dist/` folder as is and runs the smoke test as the build step, so a broken build is never published.

## Project structure

| Path | Content |
| --- | --- |
| `dist/index.html` | App shell |
| `dist/style.css` | V-Pet theme, with light and dark variables |
| `dist/model.js` | Stages, attributes, evolution rules and templates |
| `dist/app.js` | Tree editor, inspector, dialogs and theme toggle |
| `dist/io.js` | Library, sprite import, JSON and PNG export |
| `dist/catalog.js`, `dist/packs.js` | Catalogue and sprite sheet data |
| `dist/sprites/`, `dist/sheets/`, `dist/cutins/` | Graphic assets |
| `dist/vmon.html`, `dist/guilmon.html`, `dist/growlmon.html`, `dist/wargrowlmon.html` | Standalone animation players |
| `tests/smoke.cjs` | Smoke test |

## Test

With Node.js 20 or newer, run:

```sh
node tests/smoke.cjs
```

The test checks the assets, the WarGrowlmon search, linking from Growlmon and the simulated local save.

## Credits

This is an independent fan project. Digimon characters and artwork belong to their respective owners. Reference sprite sheets come from [The Spriters Resource](https://www.spriters-resource.com/). Evolution rules follow the guides by [Humulos](https://humulos.com/digimon/). Profiles link to [Digimon Web](https://digimon.net/). Pixelify Sans is licensed under the SIL Open Font License.
