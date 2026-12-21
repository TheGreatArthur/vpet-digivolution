# DigiLine

DigiLine is an evolution tree editor for the Digimon V-Pets Digital Monster Color (DMC) and Pendulum Color (PenC). You place Digimon on a canvas, link each one to its next form, and set the conditions that trigger the evolution: time, care mistakes, training, overfeeds, sleep disturbances, condition and effort hearts, battles and win rate. A tester tells you whether a given set of values evolves the Digimon and with what odds.

Live app: <https://vpet-digivolution.vercel.app>

![Editor with the Koromon family](docs/screenshots/editor-light.png)

## What it does

The catalogue holds 359 Digimon from 13 sprite sheets (DMC Ver. 1 to 5 and PenC 0 to 7), each with 12 poses, plus battle portraits and a few custom sprites. You can import more from The Spriters Resource: drop a sheet PNG, a 16 × 16 pose strip or a ZIP, and DigiLine slices the poses and reads the names.

Jogress evolutions name a real partner. Pick any Digimon from any collection, even one that is not in your tree, or accept any Digimon of the same stage with a given attribute, as Pendulum Color does. The tree shows the partner as a badge on the dashed Jogress link, and the tester refuses the evolution without the right partner.

Tidy tree puts each stage on its own row (Baby I, Baby II, Child, Adult, Perfect, Ultimate, Super Ultimate), keeps linked Digimon next to each other to limit crossing lines, and centres each parent above its children. Undo reverts it.

Projects save in the browser. Export a family as JSON to move it to another device, or as a PNG image of the tree.

![Omegamon Alter-S needs BlitzGreymon and CresGarurumon](docs/screenshots/jogress.png)

| Choosing a Jogress partner | Testing the evolution |
| --- | --- |
| ![Partner picker](docs/screenshots/jogress-picker.png) | ![Evolution tester](docs/screenshots/evolution-test.png) |

| Library | Sprite poses |
| --- | --- |
| ![Library](docs/screenshots/library.png) | ![The 12 poses of Agumon](docs/screenshots/sprite-preview.png) |

| Dark mode | Phone |
| --- | --- |
| ![Editor in dark mode](docs/screenshots/editor-dark.png) | ![Phone layout](docs/screenshots/mobile.png) |

## Design

The palette copies the two-tone olive LCD of the 1997 Digital Monster. Sprites sit on a small LCD tile and keep their original colours. Titles and Digimon names use Pixelify Sans, body text uses Geist and numbers use Geist Mono. Dark mode follows your system setting, and the moon button in the header switches it by hand.

The three directions considered before this one (Mono, Dot matrix and LCD 1997) are in `docs/mockups/`.

## Run it locally

The app is plain HTML, CSS and JavaScript in `dist/`, with no build step. From the repository root, with Python 3:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Then open <http://127.0.0.1:8080/>.

## Test

With Node.js 20 or newer:

```sh
node tests/smoke.cjs
```

The test loads every asset, searches for WarGrowlmon, links Growlmon to it, checks a local save, checks that the template Jogress partners point at real sprites and that the tester accepts the right partner only, and checks that Tidy tree gives each stage one row with no overlapping cards.

## Deployment

Vercel deploys `main` to production on every push. `vercel.json` serves `dist/` as is and runs the smoke test as the build step, so a failing test blocks the deploy.

## Files

| Path | Content |
| --- | --- |
| `dist/index.html` | App shell |
| `dist/style.css` | LCD theme with light and dark variables |
| `dist/model.js` | Stages, attributes, evolution rules, templates and the Tidy tree layout |
| `dist/app.js` | Tree editor, inspector, Jogress partner, tester, dialogs and theme switch |
| `dist/io.js` | Library, sprite import, JSON and PNG export |
| `dist/catalog.js`, `dist/packs.js` | Catalogue and sprite sheet data |
| `dist/sprites/`, `dist/sheets/`, `dist/cutins/` | Graphics |
| `dist/vmon.html`, `dist/guilmon.html`, `dist/growlmon.html`, `dist/wargrowlmon.html` | Standalone animation players |
| `tests/smoke.cjs` | Smoke test |

## Credits

DigiLine is an independent fan project. Digimon characters and artwork belong to their owners. Reference sprite sheets come from [The Spriters Resource](https://www.spriters-resource.com/). The evolution rules follow the [Humulos](https://humulos.com/digimon/) guides. Profiles link to [Digimon Web](https://digimon.net/). Pixelify Sans, Geist and Geist Mono are under the SIL Open Font License.
