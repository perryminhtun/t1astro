# Android Play Store release prep

This is config only. It does not create a signing key, upload to Play, or replace the public sideload APK.

## Version and package

| Field | Value |
|---|---|
| Application ID | `uk.t1system.t1astro` |
| `versionName` | `1.0.0` (`expo.version` in `apps/mobile/app.json`) |
| `versionCode` | `1` |

Increase `android.versionCode` by one for every later Play upload. Keep `versionName` in the usual `major.minor.patch` form.

## Icons

Launcher, adaptive, and splash images are generated from the existing lockup at `apps/mobile/assets/t1-astro-logo.png`. The adaptive foreground is padded so the lockup stays inside the Android safe zone.

## Release build settings

`apps/mobile/app.json` enables the Android `release` build type settings Play uploads usually need:

- R8 minify: `enableMinifyInReleaseBuilds`
- Resource shrinking: `enableShrinkResourcesInReleaseBuilds`

Native `android/` is generated with Expo prebuild and is not committed.

```bash
pnpm install --frozen-lockfile
cd apps/mobile
CI=1 pnpm exec expo prebuild --platform android --clean
cd android
./gradlew assembleRelease
# Play upload artifact, after an owner upload key is supplied:
./gradlew bundleRelease
```

## Where the future upload key goes

Do **not** put the keystore, alias, or passwords in this repository.

Supply them on the machine that builds the Play upload, in either place:

1. `~/.gradle/gradle.properties` (outside the repo)
2. Environment variables with the same names

```
T1ASTRO_UPLOAD_STORE_FILE=/absolute/path/outside/repo/t1astro-upload.jks
T1ASTRO_UPLOAD_KEY_ALIAS=your-upload-alias
T1ASTRO_UPLOAD_STORE_PASSWORD=
T1ASTRO_UPLOAD_KEY_PASSWORD=
```

`apps/mobile/plugins/withAndroidReleaseSigning.js` reads those values during prebuild. If they are missing, `assembleRelease` keeps the existing debug signing so local sideload still works. A Play Console upload needs the owner key; a debug-signed release APK is not a Play upload key.

## Sideload

Debug and local release sideload stay available:

```bash
pnpm --filter @t1astro/mobile android
# or, after prebuild:
cd apps/mobile/android && ./gradlew assembleRelease
```
