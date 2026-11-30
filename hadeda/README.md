# Hadeda Flap met Hettie

A one-tap portrait flyer. Hettie Hadida (a Kleinspan character), a suburb, and a gap.

The bird you fly is Hettie: a hadeda in a protea-pink doek. She waves on the title, cheers when you set a new best, and nods off or thinks it over when you crash. *"Ek sê niks nie, ek sê maar net."*

Open `index.html` in a browser. No build step. Paths are relative, so a static host works, including:

`https://raw.githack.com/TosZK-Hub/eish-your-excellency/<branch>/hadeda/index.html`

## Play

Tap, click, or press space to flap. The wing's power stroke starts on the tap, so the lift you feel is the downbeat you see. Each gap you clear is one point. A 10c coin waits in about half the gaps (always the first); ten of them make one ZarBuck (Z$1). A near miss pays 10c. The purse shows whole ZarBucks plus a ten-pip meter for the change. Prices are whole ZarBucks.

The first flight of each day pays an early-bird bonus: 10 coins plus 2 for each day of the streak, up to seven days. Missions pay Z$1–2. Hettie calls out milestones at 10, 25, 50 and 100.

The first ten pipes teach: wide, slow, and gentle. After pipe 10 two rare events can turn up, never back to back: a loose-change gap worth double, and a short updraft she can ride. After 30, one gate in four bobs slowly up and down.

Medals land at 10, 20, 40 and 80. The game-over card keeps a Weekly Log, *Jou beste hierdie week*, which resets every Monday. The suburb changes with the score: dawn chorus, high sun, veld gold, stoep lights.

### Hettie se kas

Looks only, in two slots. **Op die kop** (one at a time): everyday pink doek (free), match-day green doek Z$3, protea crown Z$5, night-watch beanie Z$6, straw brim Z$8, and the Launch Week Doek, which is earned, never sold (score 10+ during launch week; dates in `LAUNCH_WEEK` in `js/game.js`). Hats sit over the pink doek; the green and launch doeks replace it, so a hat never stacks on a doek. **Vere**: natural feathers (free) or bronze sheen Z$4. Every item is a painted layer on Hettie's rig, and the kas shows her flying in the highlighted outfit. Take something off and she goes back to the pink doek. Nothing in the kas changes physics or the earn rate.

"One more flap" (once per run) and "Double this flight's coins" play a two-second stand-in card for a rewarded advert. No advert SDK is loaded and there are no in-app purchases.

### Saves

Progress stays in `localStorage` under `hadeda_flap_v1` (save v5). Old koeksister saves (v3 and older) convert each koeksister into one 10c coin. The v5 migration retires the old stoep shield, wider stoep and loose-change kit and refunds every coin spent on it. Settings → *Move your progress* copies a short `HF1-…` code that loads the same progress in the other build (the test link or the APK).

## Query knobs

- `?bot=1` flies by itself
- `?scene=title|play|over|shop&still=1` holds a frame
- `?tod=dawn|day|sunset|night` picks the sky
- `?sheet=bird` is the model sheet
- `?sheet=hettie` is Hettie's flap cycle (eight frames from the rig, glide, painted near-miss and crash); add `&tod=night` for the night grade or `&skin=<item>` for an outfit
- `?scene=shop&skin=<item>&wear=<item>,<item>` opens the kas on an item, wearing others
- `?event=loose|gust` forces a loose-change gap or an updraft early on
- `?launch=open|closed` or `?today=YYYY-MM-DD` tests the Launch Week Doek window and the Weekly Log
- `?scene=play&still=1&near=1` or `&crash=1` holds a near-miss or crash frame
- `?bot&from=40` starts the autopilot at score 40; `&botcrash=6` makes it give up after 6 s
- `?hit=1` draws hitboxes
- `?fps=1` writes a frame rate onto the stage element
- `?scene=settings&still=1` opens settings

## Android

App id: `com.tosz.hadedaflap` (change it in `capacitor.config.json` and `android/app/build.gradle` before the first Play upload if you want a different id). App name: Hadeda Flap. The launcher icon is Hettie's head on protea pink; the PNGs are base64 in `tools/icons-pack.json` and `tools/sync-www.mjs` writes them into `www/icons` and the Android `mipmap-*` folders. Portrait only.

The web game stays at `index.html`. `node tools/sync-www.mjs` copies the web files into `www/` for Capacitor. That folder is not committed.

Debug APK (sideload, no upload key):

```
export ANDROID_HOME="$HOME/android-sdk"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
cd hadeda
npm install
npm run apk:debug
```

The APK is `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions on this branch uploads the same file as the artifact `hadeda-flap-debug`.

### Upload key (do not commit it)

The release AAB is signed only when you provide a keystore. Generate one on your own machine and keep the file and passwords offline:

```
keytool -genkeypair -v -keystore hadeda-upload.keystore -alias hadeda -keyalg RSA -keysize 2048 -validity 10000
```

Then add GitHub Actions secrets on this repository:

- `ANDROID_KEYSTORE_BASE64` — `base64 -w0 hadeda-upload.keystore`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS` — `hadeda`, unless you chose another alias
- `ANDROID_KEY_PASSWORD`

Re-run the Hadeda Android workflow. It uploads `hadeda-flap-release` when those secrets exist. Without them it still uploads the debug APK and skips the release bundle.

Never commit `*.keystore` or `*.jks`. The `.gitignore` already excludes them.

Play Console, the paid developer account, the store listing, and any real AdMob account are yours to create. This repo does not submit the app. See `store/listing.md`.
