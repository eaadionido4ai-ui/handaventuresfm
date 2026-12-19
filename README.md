# HANDAventures, installable version

**HANDAventures: Handling Adversities through Age-appropriate Game-based Adventures**

This repository is the same Handaventures game as the claude.ai page, version 5 of December 19, 2026, made installable. On a phone it gets its own icon on the home screen, opens without the browser bar, and plays without internet after the first visit.

Subject for code and content validation. Concept by Celine Tatco, Senior Project Associate, UPRI. Developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UPRI.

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

To update the game, upload the new files over the old ones. An installed copy checks for a new version when it is opened with internet, downloads it in the background, and shows it the next time it is opened.

## Privacy

No account is needed, and nothing is sent anywhere. The player's name, age range, notebook and endings stay on the device. The button **Forget everything on this device**, in About, erases them. The offline copy keeps only the game's own files.

On iPhone and iPad, the copy on the home screen keeps its own progress, separate from Safari's.

## What is in this repository

- `index.html`: the game, with the install tags in its head
- `manifest.webmanifest`: the name, colors and icons that phones use when installing
- `sw.js`: the offline copy. It is made by `tools/pwa.mjs` from the game page, so change the script, not this file.
- `icons/`: app icons for Android, iPhone and browser tabs
- `screenshots/`: pictures for the install screen on Android
- `.nojekyll`: tells GitHub Pages to serve the files as they are
