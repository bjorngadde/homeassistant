# House dashboard cards

Three custom Lovelace cards for a Home Assistant house dashboard, shipped together in one file, `house-cards.js`:

| Card | For | Source |
|---|---|---|
| `custom:house-phone-card` | Phone dashboard: Home, Security, Energy, Climate, one screen per room, one for the robot vacuum | `src/phone/` |
| `custom:house-desktop-card` | The phone dashboard for big screens (browser, tablet, Overview): tabs on top, an overview of the whole house on Home, the other screens in columns. Same config as the phone card | `src/desktop/` |
| `custom:house-wall-card` | Calm 480×480 screen for a Shelly Wall Display: day, weather, "Leaving?", more rooms, QR codes for guests, doorbell, night, alarm entry-delay warning | `src/wall/` |

Rooms and lights are discovered from Home Assistant's floors, areas and entity registry. Everything specific to one house (entity ids, area ids, names) is supplied through the **card config** in the dashboard, so this repo contains no ids. See `config.example.yaml` for every key, with placeholder values.

## What the cards expect from Home Assistant

- Optional room scenes: an `input_select.<area_id>_scene` helper per room (options in order) and a `script.room_scene` script that takes `room` and `scene`. Rooms that have the helper get a scene button row.
- Optional "Clean, then arm": a script and a boolean helper, set in `clean_then_arm`.
- Optional camera AI (`camera_ai`): Frigate's GenAI review descriptions in one sensor, plus an `input_datetime` helper. An automation listens to Frigate's `frigate/reviews` MQTT topic, keeps the messages of type `genai` with a threat level of at least 1 and writes them to the sensor's `items` attribute as `{ id, camera, start, title, summary, level, armed }` (`camera` is Frigate's camera name, `start` a Unix time in seconds, `armed` whether the alarm was on when the description arrived). The Security tab lists the items of the last `hours`; Home shows a banner for a critical item (level 2), or a suspicious one (level 1) while the alarm was on, until "Seen" sets the helper to now.
- Optional locks (`locks`): any `lock` entity, plus optionally a sensor whose state is the last activity as text (for example "Alex unlocked with code", with a `timestamp` attribute). Status only, by design: the Security tab lists each lock with its state and last activity, and the wall's "Leaving?" flags an unlocked lock. Neither card offers an unlock button.
- Alarmo for the alarm panel, Tibber for prices, SMHI for weather, a Roborock vacuum with the Xiaomi map extractor for the vacuum screen. Every section that has no configured entity is simply left empty.

## Install

Add this repository to HACS as a custom repository (category: Dashboard) and download it. HACS installs `house-cards.js` from the latest release and adds it as a dashboard resource; that one resource provides both cards. Then put the real values in the card config of each dashboard (`type: custom:house-phone-card` or `type: custom:house-wall-card`).

## Develop

Node 20+. The cards are plain JavaScript ES modules in `src/`, bundled by esbuild; the dev tools (esbuild, Biome, TypeScript for type checks) are dev dependencies only, nothing is added to what the dashboard loads.

```sh
npm install
git config core.hooksPath .githooks   # run the leak check before every commit
npm run verify                        # lint + format check, types, render snapshots, leak check
npm run build                         # dist/house-cards.js (+ source map)
npm run format                        # apply Biome formatting and safe lint fixes
npm run snapshot:update               # after an intended visual change; review the snapshot diff
npm run equiv -- --ref main           # render equivalence: a git commit vs the working tree
npm run preview                       # screenshots of every screen in headless Chromium, .private/preview/index.html
```

`npm test` builds and renders both cards against a fake Home Assistant built from the placeholder configs in `test/fixtures/`, and compares the HTML of every screen with `test/snapshots/`. It needs no real config, so CI runs it on every push. `npm run equiv` compares two builds screen by screen; pass `--phone <json> --wall <json>` to use real card configs, and keep those outside the repo.

`npm run preview` renders every screen in a real browser against the same fake Home Assistant and saves PNGs plus an `index.html` gallery in `.private/preview/` (git-ignored). Add `--all` for every scenario (alarm armed, entry delay, door open, ...). It uses playwright-core: in Claude Code cloud sessions Chromium is pre-installed; elsewhere run `npx playwright-core install chromium` once or set `CHROME_PATH`.

## Release

Bump `version` in `package.json`, merge to `main`, then push a tag `v<version>`. The release workflow checks, builds and publishes a GitHub release with `house-cards.js` attached; HACS offers it as an update.

## License

MIT, see `LICENSE`.
