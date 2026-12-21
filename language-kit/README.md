# Language kit

20 languages, a language picker, saved choice, RTL and locale formatting for Expo apps. Everything is bundled, so it works offline.

## Add it to an app

1. Copy this whole folder into the app, for example to `src/language-kit`.

2. Install what it uses:

   ```
   npx expo install @react-native-async-storage/async-storage expo-localization react-native-safe-area-context
   npm install i18next react-i18next intl-pluralrules
   ```

3. Turn on RTL support in `app.json`:

   ```json
   "plugins": [["expo-localization", { "supportsRTL": true }]]
   ```

   This is a native setting, so make a new build afterwards (`npx expo prebuild`, then `npx expo run:android`).

4. Wrap the app. With Expo Router this goes in `app/_layout.tsx`:

   ```tsx
   import { LanguageProvider } from '@/language-kit';

   export default function RootLayout() {
     return (
       <LanguageProvider pickerColors={{ primary: '#1F5FD6' }}>
         <Stack />
       </LanguageProvider>
     );
   }
   ```

   The picker now appears once, on first launch, with the phone's language already selected.

5. Add a Settings > Language screen:

   ```tsx
   <LanguagePicker onBack={() => router.back()} />
   ```

   Leave out `onBack` if the screen already has a header.

6. Replace the text in `locales/app/*.json` with the app's own. The `demo` keys there are only a sample.

7. Add the check to `package.json` and run it before every build. It needs Node 22.18 or newer:

   ```json
   "check:languages": "node src/language-kit/scripts/check-translations.mjs"
   ```

If the app already uses i18next, merge its text into `locales/app` and remove its own `i18n.init` call. Two setups will conflict.

## Use it

```tsx
const { t } = useTranslation(['app', 'common']);

t('home.title');                 // this app's text, from locales/app
t('common:action.save');         // shared words, from locales/common
t('home.photos', { count: 3 });  // plural
formatDate(new Date());
formatNumber(1234.5);
formatCurrency(499, 'INR');      // formats only, does not convert
```

Outside a component, such as in a notification, use `i18n.t('home.title')`.

## What is in the folder

| File | Purpose |
|---|---|
| `config.ts` | The list of languages, and matching the phone's language |
| `locales/common/` | Words every app needs: buttons, errors, settings, dialogs |
| `locales/app/` | This app's own text |
| `LanguageProvider.tsx` | Restores the saved language, or shows the picker on first launch |
| `LanguagePicker.tsx` | The picker screen |
| `i18n.ts` | Setup, saving, loading and the RTL restart |
| `plurals.ts` | The same plural rules on every phone |
| `format.ts` | Dates, numbers and currency |
| `DirectionalIcon.tsx` | Mirrors arrows in RTL |
| `scripts/check-translations.mjs` | Fails on missing, extra or empty text, wrong plural forms and changed placeholders |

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
- To add a language, add it to `config.ts` and `resources.ts`, then add its two JSON files.
