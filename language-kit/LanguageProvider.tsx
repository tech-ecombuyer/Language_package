import { useEffect, useState, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { restoreLanguage } from './i18n';
import { LanguagePicker, type LanguagePickerColors } from './LanguagePicker';

interface LanguageProviderProps {
  children: ReactNode;
  /** Colours for the first-launch picker, to match the app. */
  pickerColors?: Partial<LanguagePickerColors>;
}

/** Wrap the whole app in this. It restores the saved language, or shows the picker once on first launch. */
export function LanguageProvider({ children, pickerColors }: LanguageProviderProps) {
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
