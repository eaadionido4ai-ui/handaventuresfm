# HANDAventures, installable version

**HANDAventures: Handling Adversities through Interactive Story Game Adventure**

This repository holds the installable Handaventures game, version 5.1 of December 23, 2026: five stories, in English. On a phone it gets its own icon on the home screen, opens without the browser bar, and plays without internet after the first visit.

Subject for code and content validation. Concept by Celine Tatco, Senior Project Associate, UPRI. Developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UPRI. Code validated by: Yoshilyn P. Fujitani.

## Put it online

This repository holds the files as they are. To serve them with GitHub Pages, which is free:

1. Open **Settings**, then **Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
3. After a minute or two, the game is at https://eaadionido4ai-ui.github.io/handaventuresfm/

Phones can install the game only from an address that starts with https, not from a file on the phone or from the claude.ai page. Any other web host with https works the same way: copy the files as they are.

## Install it on a phone

Open the address once with internet.

- **Android, in Chrome:** tap **Install** when it is offered, or open the menu (three dots) and choose **Add to Home screen**, then **Install**.
- **iPhone and iPad, in Safari:** tap **Share**, then **Add to Home Screen**.

After that, the icon on the home screen opens the game, with or without internet.

## Updates

To update the game, change the files in `src/`, run `npm run build`, and commit `index.html` and `sw.js` together with your change. An installed copy checks for a new version when it is opened with internet, downloads it in the background, and shows it the next time it is opened. It notices the new version because the build gives `sw.js` a new fingerprint, so never upload a changed `index.html` without its `sw.js`.

## Privacy

No account is needed, and nothing is sent anywhere. The player's name, age range, notebook and endings stay on the device. The button **Forget everything on this device**, in About, erases them. The offline copy keeps only the game's own files.

The game has no backend and no database. It is static files only, and `index.html` carries a Content Security Policy (`connect-src 'none'`) that makes the browser refuse any request the game's code tries to send. Progress is one `localStorage` entry, `handaventures:v1`.

On iPhone and iPad, the copy on the home screen keeps its own progress, separate from Safari's.

## Work on the code

You need Node.js 20 or newer.

```
npm ci            install the tools and three.js
npm run build     make index.html and sw.js from src/
npm run check     check that index.html and sw.js match src/
npm test          play every path of the five stories, and check the save file
npm run lint      look for mistakes
npm run format    tidy the code
```

To try a build, serve the folder, for example with `npx serve`, and open the address it shows.

`src/js/` was recovered from the published bundle, because the original source was not in the repository. File names and most names in `main.js`, `ui/` and `story/` were written anew, and many short names remain in `world/`, `characters/`, `engine/` and `film/`.

| Folder | What it holds |
| --- | --- |
| `main.js` | The flow of the game: the shelf, playing a story, chapters, settings, input |
| `save.js` | What the game remembers on the device |
| `about.js` | The version and the list of reviews shown in About |
| `story/` | The words, choices, tips and endings of the five stories, scoring, and matching of typed moves |
| `film/` | How each scene is acted out: who stands where, camera shots, sounds |
| `ui/` | Balloons, choices, sheets, portraits, the app tour |
| `engine/` | The 3D stage, camera, director, sound and mesh tools |
| `characters/`, `world/` | The people, the dog, the places, the weather and the props |

In `film/`, `director.s` is the stage, `director.s.W` the place on stage, `director.A(id)` a character and `director.X` the middle of the place.

Write the stories in plain English for ages 7 to 12. Filipino words stay for what family members call each other (anak, apo, Ate, Kuya, Lola), for people and games with no everyday English name (tanod, tumbang preso) and for the names of the storms. Other words should not switch languages in the middle of a sentence.

## What is in this repository

- `index.html`: the game, with the install tags in its head. Made by `npm run build`, so change `src/`, not this file.
- `sw.js`: the offline copy. Also made by `npm run build`, from `src/sw.template.js`.
- `src/`: the source of the game: the page, the styles, the fonts and the code
- `tools/build.mjs`: the build
- `test/`: the tests
- `manifest.webmanifest`: the name, colors and icons that phones use when installing
- `icons/`: app icons for Android, iPhone and browser tabs
- `screenshots/`: pictures for the install screen on Android
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## What changed

### Version 5.1, December 23, 2026

Seven lines dropped a Filipino word into an English sentence, which sounded forced. They are now in plain English. The scenes, the choices, the safety tips, the stars and the endings are the same.

| Story and scene | Before | Now |
| --- | --- | --- |
| Bagyong Kulog, Kite trouble | Hoy! Let go of that string! | Hey! Let go of that string! |
| Bagyong Kulog, Brownout! | Rain pounds the yero roof. | Rain pounds the metal roof. |
| Bagyong Kulog, BANG! | it was a sheet of yero from a neighbor’s roof | it was a metal sheet from a neighbor’s roof |
| Bagyong Kulog, Suddenly, quiet | Bagyo is over!! | The typhoon is over!! |
| Bagyong Agos, Time to go | Hay, you’re right, apo. | You’re right, apo. |
| Bagyong Agos, At the evacuation center | Hoy! Get back here! | Hey! Get back here! |
| Lockdown at School, Meeting your family | My Kuya is outside the gate! | My big brother is outside the gate! |

This version also has the fixes from the code review of December 21, 2026: the game opens even when its saved data is damaged, a cancelled swipe no longer changes the story, the keyboard stays inside an open sheet, and the browser blocks any request the game’s code tries to send.

### Version 5, December 19, 2026

The first installable version.
