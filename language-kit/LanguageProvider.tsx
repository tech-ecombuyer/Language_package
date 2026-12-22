import { useEffect, useState, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { registerAppTexts, restoreLanguage, type AppTexts } from './i18n';
import { LanguagePicker, type LanguagePickerColors } from './LanguagePicker';

interface LanguageProviderProps {
  children: ReactNode;
  /** The app's own text in all 20 languages, usually `import { appTexts } from './src/locales'`. */
  appTexts: AppTexts;
  /** Colours for the first-launch picker, to match the app. */
  pickerColors?: Partial<LanguagePickerColors>;
}

/** Wrap the whole app in this. It restores the saved language, or shows the picker once on first launch. */
export function LanguageProvider({ children, appTexts, pickerColors }: LanguageProviderProps) {
  registerAppTexts(appTexts); // Synchronous, so the text is there for the very first render
  const [stage, setStage] = useState<'loading' | 'choosing' | 'ready'>('loading');

  useEffect(() => {
    void restoreLanguage().then((restored) => setStage(restored ? 'ready' : 'choosing'));
  }, []);

  if (stage === 'loading') return null;
  if (stage === 'ready') return children;
  return (
    <SafeAreaProvider>
      <LanguagePicker mode="first-launch" colors={pickerColors} onDone={() => setStage('ready')} />
    </SafeAreaProvider>
  );
}
