# @ecombuyer/language-kit

20 languages for Expo apps: a language picker with search, the saved choice, right-to-left layout, plurals, and locale formatting. Everything is bundled, so it works offline.

The kit holds what every app shares: the language list, the picker, and common words such as Save and Cancel. Each app keeps its own text in 20 JSON files and passes them in.

## Add it to an app

1. Install what the kit uses, at the versions that match the app's Expo SDK:

   ```
   npx expo install @react-native-async-storage/async-storage expo-localization react-native-safe-area-context
   npm install i18next react-i18next intl-pluralrules
   ```

2. Install the kit from GitHub, at a fixed version:

   ```
   npm install git+https://github.com/tech-ecombuyer/Language_package.git#v1.0.0
   ```

   The repository is private, so the computer needs GitHub access (see [Builds](#builds)).

3. Turn on RTL support in `app.json`. This is a native setting, so make a new build afterwards:

   ```json
   "plugins": [["expo-localization", { "supportsRTL": true }]]
   ```

4. Add the app's own text: `src/locales/en.json`, then the same keys in the other 19 languages (`hi.json`, `ta.json` … `zh-CN.json`). Gather them in `src/locales/index.ts`:

   ```ts
   import type { AppTexts } from '@ecombuyer/language-kit';
   import en from './en.json';
   import hi from './hi.json';
   // …one line per language

   export const appTexts: AppTexts = { en, hi, /* … */ 'pt-BR': ptBR, 'zh-CN': zhCN };
   ```

   Add `src/locales/i18next.d.ts` so keys are type-checked:

   ```ts
   import 'i18next';
   import type { CommonTexts } from '@ecombuyer/language-kit';
   import type app from './en.json';

   declare module 'i18next' {
     interface CustomTypeOptions {
       defaultNS: 'app';
       resources: { app: typeof app; common: CommonTexts };
     }
   }
   ```

5. Wrap the app. The picker then appears once, on first launch, with the phone's language already selected:

   ```tsx
   import { LanguageProvider } from '@ecombuyer/language-kit';
   import { appTexts } from './src/locales';

   export default function App() {
     return (
       <LanguageProvider appTexts={appTexts} pickerColors={{ primary: '#1F5FD6' }}>
         <AppNavigator />
       </LanguageProvider>
     );
   }
   ```

6. Add a Settings > Language screen: `<LanguagePicker />`. Pass `onBack` only if the screen has no header of its own.

7. Add the check to `package.json` and run it before every build. It needs Node 22.18 or newer:

   ```json
   "check:languages": "check-languages src/locales"
   ```

8. If the app has Jest tests, let Jest compile the kit. Add `@ecombuyer/language-kit` to the list of packages in the app's Jest `transformIgnorePatterns`, and call `registerAppTexts(appTexts)` in a Jest setup file so components show real text.

If the app already uses i18next, move its text into `src/locales` and remove its own `i18n.init` call. Two setups conflict.

## Use it

```tsx
const { t } = useTranslation(['app', 'common']);

t('home.title');                 // this app's text, from src/locales
t('common:action.save');         // shared words, from the kit
t('home.photos', { count: 3 });  // plural
formatDate(new Date());
formatNumber(1234.5);
formatCurrency(499, 'INR');      // formats only, does not convert
```

Outside a component, such as in an alert or a notification, use `i18n.t('home.title')`, with `i18n` imported from the kit.

## Update an app to a new version

1. Change the version at the end of the address in the app's `package.json`, for example `#v1.0.0` to `#v1.1.0`, then run `npm install`.
2. Run `npm run check:languages` and the typecheck. They show anything the app has to change.
3. Make a new build.

## Release a new version of the kit

1. Change the kit, then run `npm test`, `npm run typecheck` and `npm run check:languages` in this repository.
2. Raise `version` in `package.json`: `1.0.1` for a fix, `1.1.0` for something new, `2.0.0` if apps must change their code.
3. Commit, then tag and push: `git tag v1.1.0`, then `git push origin main --tags`.

Apps keep the version they name until you update them, so a release never changes an app by surprise.

## Builds

The repository is private, so every computer that installs the app's packages needs read access to it:

- **Your PC:** works when Git is signed in to GitHub with an account that can open the repository.
- **EAS Build and Codemagic:** create a GitHub fine-grained token with read-only access to this one repository (Contents: Read). Save it as a secret named `GITHUB_TOKEN` in the build service, and have the build run this before installing packages:

  ```
  git config --global url."https://x-access-token:${GITHUB_TOKEN}@github.com/".insteadOf "https://github.com/"
  ```

  Never put the token in `package.json` or any other file in the repository.

## What is in the package

| File | Purpose |
|---|---|
| `config.ts` | The list of languages, and matching the phone's language |
| `locales/common/` | Words every app needs: buttons, errors, settings, dialogs |
| `LanguageProvider.tsx` | Adds the app's text, restores the saved language, or shows the picker on first launch |
| `LanguagePicker.tsx` | The picker screen |
| `i18n.ts` | Setup, saving, loading and the RTL restart |
| `plurals.ts` | The same plural rules on every phone |
| `format.ts` | Dates, numbers and currency |
| `DirectionalIcon.tsx` | Mirrors arrows in RTL |
| `scripts/check-translations.mjs` | The `check-languages` command: missing, extra or empty text, wrong plural forms and changed placeholders |

## Rules for translations

- Keep placeholders such as `{{name}}` exactly as they are in English.
- Write numbers as `{{count, number}}` so they follow the locale.
- Each language needs its own plural endings. English has `_one` and `_other`, Russian also has `_few` and `_many`, Arabic has six, and Japanese has only `_other`. The check tells you which are missing.

## Layout rules

- Use `marginStart`, `paddingEnd`, `start` and `end` instead of left and right.
- Wrap back and forward arrows in `<DirectionalIcon>`. Do not wrap logos or play, pause and seek controls. Put seek bars and playback rows in `<View style={{ direction: 'ltr' }}>`.
- Use `minHeight`, not `height`, on anything holding text. Avoid a fixed `lineHeight`: Urdu, Thai and Tamil letters are tall.
- The kit uses the phone's own fonts, which cover every script. A custom font usually does not, so use it only for languages it supports.

## Good to know

- Moving between a left-to-right and a right-to-left language restarts the app, after asking the user. React Native changes layout direction only at startup.
- iOS permission messages live in `app.json`, not here. Translate them with Expo's [`locales`](https://docs.expo.dev/guides/localization/) setting.
- To add a language to the kit, add it to `config.ts` and `resources.ts` and add its file in `locales/common/`. Every app then needs that language's file in its own `src/locales` too; the check lists it as missing until it is there.
