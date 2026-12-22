# Language kit

`@ecombuyer/language-kit`: 20 languages for Expo apps, installed from this repository. The package is the [language-kit](language-kit) folder; [its README](language-kit/README.md) explains how to add it to an app, update it and release a new version.

Native Android apps (Kotlin, Jetpack Compose) use the [android-kit](android-kit) folder instead, as a git submodule. [Its README](android-kit/README.md) explains how.

Everything else here is a small demo app for trying and testing the kit. Its own text is in [locales](locales), the same way an app keeps its text in `src/locales`.

```
npm install
npm run android            # run the demo
npm run check:languages    # check every translation file
npm test
npm run typecheck
```
