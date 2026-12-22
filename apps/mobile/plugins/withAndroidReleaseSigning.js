const {
  withAppBuildGradle,
  withGradleProperties,
} = require("expo/config-plugins");

const STORE_FILE = "T1ASTRO_UPLOAD_STORE_FILE";
const STORE_PASSWORD = "T1ASTRO_UPLOAD_STORE_PASSWORD";
const KEY_ALIAS = "T1ASTRO_UPLOAD_KEY_ALIAS";
const KEY_PASSWORD = "T1ASTRO_UPLOAD_KEY_PASSWORD";

/**
 * Play Store upload signing is supplied outside the repo.
 * When those properties or env vars are absent, release keeps Expo's
 * debug signing so the existing sideload path still produces an APK.
 */
function withAndroidReleaseSigning(config) {
  config = withGradleProperties(config, (mod) => {
    const comments = [
      "Future Play Store upload key: supply these outside the repo.",
      "Use ~/.gradle/gradle.properties or the matching environment variables.",
      "Do not commit a keystore, alias, or password.",
      `${STORE_FILE}=/absolute/path/outside/repo/t1astro-upload.jks`,
      `${KEY_ALIAS}=your-upload-alias`,
      `${STORE_PASSWORD}=`,
      `${KEY_PASSWORD}=`,
    ];
    for (const comment of comments) {
      const already = mod.modResults.some(
        (item) => item.type === "comment" && item.value === comment,
      );
      if (!already) {
        mod.modResults.push({ type: "comment", value: comment });
      }
    }
    return mod;
  });

  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error(
        "T1 Astro release signing expects a Groovy android/app/build.gradle",
      );
    }

    let src = mod.modResults.contents;
    if (src.includes(STORE_FILE)) {
      return mod;
    }

    const releaseSigning = `
        release {
            def t1astroUploadStoreFile = findProperty('${STORE_FILE}') ?: System.getenv('${STORE_FILE}')
            if (t1astroUploadStoreFile) {
                storeFile file(t1astroUploadStoreFile)
                storePassword findProperty('${STORE_PASSWORD}') ?: System.getenv('${STORE_PASSWORD}')
                keyAlias findProperty('${KEY_ALIAS}') ?: System.getenv('${KEY_ALIAS}')
                keyPassword findProperty('${KEY_PASSWORD}') ?: System.getenv('${KEY_PASSWORD}')
            }
        }`;

    const signingConfigsMatch = src.match(
      /signingConfigs\s*\{[\s\S]*?\n    \}/,
    );
    if (!signingConfigsMatch) {
      throw new Error("Could not find signingConfigs in android/app/build.gradle");
    }
    src = src.replace(
      signingConfigsMatch[0],
      signingConfigsMatch[0].replace(/\n    \}$/, `${releaseSigning}\n    }`),
    );

    const releaseBuildTypeSigning =
      /(buildTypes\s*\{[\s\S]*?\n        release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/;
    if (!releaseBuildTypeSigning.test(src)) {
      throw new Error(
        "Could not find the release signingConfig in android/app/build.gradle",
      );
    }
    src = src.replace(
      releaseBuildTypeSigning,
      `$1signingConfig ((findProperty('${STORE_FILE}') ?: System.getenv('${STORE_FILE}')) ? signingConfigs.release : signingConfigs.debug)`,
    );

    mod.modResults.contents = src;
    return mod;
  });
}

module.exports = withAndroidReleaseSigning;
