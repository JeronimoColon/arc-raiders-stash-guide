# ARC Raiders Stash Guide

An unofficial, installable loot reference for ARC Raiders. Search 600 items, compare early and late game reserves, and check off goal requirements. Reserves are estimates. Data snapshot from December 30, 2026.

## Using the app

Open the published site in Safari, choose **Share → Add to Home Screen**, and turn on **Open as Web App** if prompted. Open it from the Home Screen while online and wait for **Offline ready**. The service worker carries the guide and icons. External source links require an internet connection.

Progress is local to each installation. When moving to another host, open **iPhone setup & progress backup** in the old app, export progress, then import that JSON in the new installation. Import replaces the destination's current progress after confirmation. Keep the original until you verify the transfer. Never commit a progress export.

The version under the title identifies the running app. **Check for updates** compares its build with the live site. When **Load update** appears, tap it to switch versions without clearing local progress.

Expand any item to see **Where to find it**. The guide separates enemy drops from containers, wreckage and loose loot. Use **More loot sources** for longer lists. Names are examples, not a ranking of drop odds. Map conditions and event availability can change. Recycling examples identify possible inputs and do not override your existing reserves.

## Development

Use Python 3.9+ and Node.js 20+ from the repository root. No package installation is needed.

```sh
python3 build.py
node tests/guide.cjs
node tests/offline.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Visit http://localhost:8000/ and check offline readiness. Use HTTPS on remote hosts. If a previous service worker is active, reload again to pick up the new version.

Bump `release` in `build.py` for each published version. The build generates `docs/version.json` with that version and a content hash. Edit the source in `src/`. The catalog is in `items.json`, sourcing notes and loot targets are keyed by exact item name in `sources.json` and `loot.json`, historical optional holds are in `holds.json`, and embedded icon identifiers correspond to the numbered rules in `icons.css`. Only accept trusted data because these files are compiled directly into the app. The build produces a static fallback and embeds the interactive guide in the worker. Rebuild and commit `docs/` alongside source changes.

## GitHub Pages

The ready-to-serve site is in `docs/`. Under **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/docs**. Paths are relative so the app can live at a project URL. The initial deployment can take several minutes.

The app uses the existing MIT license for original code. Third-party material retains its own terms.

## Credits

ARC RAIDERS and EMBARK are trademarks of Embark Studios AB. Game content and icons belong to Embark Studios AB. This fan reference is independent of Embark Studios.

Loot targets use [ARC Tracker item listings](https://arctracker.io/items) and the community wiki. ARC drops identify enemies. Search targets include containers and wrecks. Loose loot locations are examples. Acquisition notes adapt individual ARC Raiders Wiki item and quest pages, the [blueprint table](https://arcraiders.wiki/wiki/Blueprints) and [ARC Tracker loot tables](https://arctracker.io/loot-tables/old-world-finds). Additional checks include [residential loot](https://arctracker.io/loot-tables/residential-trinkets), [key hunting](https://www.destructoid.com/spaceport-container-storage-key-location-in-arc-raiders/), [train loot](https://arcraidershub.com/guides/epoxy-bucket-location-guide) and [ship models](https://vgsources.com/where-to-find-every-ship-model-in-arc-raiders-riven-tides/).

The catalog adapts community data from the [ARC Raiders Wiki](https://arcraiders.wiki/wiki/Loot), including [workshops](https://arcraiders.wiki/wiki/Workshop), [quests](https://arcraiders.wiki/wiki/Quests), [projects](https://arcraiders.wiki/wiki/Projects), [weapons](https://arcraiders.wiki/wiki/Weapons) and [furniture](https://arcraiders.wiki/wiki/Furniture). Data was reorganized, combined and annotated with reserve recommendations. Adapted wiki material is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), subject to the [wiki's copyright notice](https://arcraiders.wiki/wiki/MediaWiki:Copyright). Game imagery sourced via the wiki and [ARC Tracker](https://arctracker.io/) remains the property of its rights holders.

## Reverse recycling

Each component lists source items alphabetically with the amount returned per copy in Speranza. Keep targets use the same stage, goal and hold rules as the main table. The guide does not know your actual quantities. Field salvage and crafting recipes are separate.

The build reverses the recycling field in `src/items.json` and the base weapon recipes in `src/weapon-yields.json`. Weapon entries have one yield or four in tier order I through IV. A missing output at a tier is omitted. Weapon yields adapt the [ARC Raiders Wiki weapon pages](https://arcraiders.wiki/wiki/Weapons) under the attribution above. Bantam uses [ARC Tracker’s Simple Gun Parts designation](https://arctracker.io/items/bantam_i).
