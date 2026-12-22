# Language kit for native Android apps

The same 20 languages as the Expo kit, for Kotlin and Jetpack Compose apps:

- `Languages`: the 20 languages, phone-language matching and search (case and accents ignored).
- `LanguageKit`: reads and changes the app's language with Android's per-app language system. Android saves the choice, applies it straight away and flips the layout for Urdu and Arabic.
- `LanguagePicker`: a Compose search box plus the 20 languages in their own names, with a tick on the current one. It uses the app's MaterialTheme.
- Shared words as `R.string.lk_*`, for example `lk_action_save` and `lk_language_search`. They are generated from `language-kit/locales/common`, so Expo and Android apps say the same thing.

## Add it to an app (once)

1. Add this repository as a submodule, pinned to a release:
   ```sh
   git submodule add https://github.com/tech-ecombuyer/Language_package.git language-kit
   cd language-kit && git checkout v1.1.0 && cd ..
   ```
2. In `settings.gradle.kts`:
   ```kotlin
   include(":language-kit")
   project(":language-kit").projectDir =
       file(providers.gradleProperty("languageKitDir").orNull ?: "language-kit/android-kit")
   ```
3. In the root `build.gradle.kts`, next to the other plugins: `alias(libs.plugins.android.library) apply false`, with `android-library = { id = "com.android.library", version.ref = "agp" }` in `libs.versions.toml`. The app must already use the Kotlin Android and Compose compiler plugins.
4. In `app/build.gradle.kts`: `implementation(project(":language-kit"))`, and in `android { }`: `androidResources { generateLocaleConfig = true }` with `unqualifiedResLocale=en` in `res/resources.properties`.
5. In the manifest: `android:supportsRtl="true"`, and AppCompat's `AppLocalesMetadataHolderService` with `autoStoreLocales=true` for Android 12 and older. The activity must extend `AppCompatActivity`.
6. Translate the app's own `strings.xml` into the 19 other folders: `values-hi`, `values-ta`, `values-te`, `values-bn`, `values-ur`, `values-ar`, `values-es`, `values-pt-rBR`, `values-fr`, `values-de`, `values-it`, `values-ru`, `values-tr`, `values-in` (Indonesian), `values-vi`, `values-th`, `values-ja`, `values-ko` and `values-zh-rCN`. Android lint (`./gradlew lintDebug`) fails when a text is missing.

The kit's own texts make Android list all 20 languages in the phone's "App languages" setting, so step 6 is not optional.

## Use it

```kotlin
LanguagePicker(
    selected = LanguageKit.current(),
    onSelect = { LanguageKit.apply(it) },   // the screen restarts in the new language
)
```

`LanguagePicker` is not lazy, so it can sit inside a scrolling settings screen.

## Update an app to a newer kit

```sh
cd language-kit && git fetch --tags && git checkout v1.2.0 && cd ..
git add language-kit && git commit -m "Update language kit to v1.2.0"
```

Anyone cloning the app uses `git clone --recurse-submodules`, or runs `git submodule update --init` once. Build servers need read access to this private repository too.

To try local kit changes without a release, build the app with `-PlanguageKitDir=C:/path/to/Language_package/android-kit`.

## Change the kit

- **Languages:** change `language-kit/config.ts` and `Languages.kt` together. `npm test` fails if they differ.
- **Shared words:** change the JSON in `language-kit/locales/common`, then run `npm run build:android-strings`. Never edit `lk_strings.xml` by hand.
- Run `npm test` here and `:language-kit:testDebugUnitTest` from an app, then release as described in [the main README](../language-kit/README.md#release-a-new-version-of-the-kit).
