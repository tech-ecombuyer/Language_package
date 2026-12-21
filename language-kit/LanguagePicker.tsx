import { useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isRtlLanguage, searchLanguages, type LanguageCode } from './config';
import { DirectionalIcon } from './DirectionalIcon';
import i18n, { applyLanguage, currentLanguage, needsRestart, previewLanguage } from './i18n';

export interface LanguagePickerColors {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  primary: string;
  onPrimary: string;
}

const LIGHT: LanguagePickerColors = {
  background: '#FFFFFF',
  surface: '#F2F4F7',
  text: '#101828',
  mutedText: '#667085',
  border: '#D0D5DD',
  primary: '#1F5FD6',
  onPrimary: '#FFFFFF',
};

const DARK: LanguagePickerColors = {
  background: '#101418',
  surface: '#1D2329',
  text: '#F2F4F7',
  mutedText: '#98A2B3',
  border: '#344054',
  primary: '#84ADFF',
  onPrimary: '#101828',
};

interface LanguagePickerProps {
  /** "first-launch" previews each tap and saves on Continue. "settings" saves on each tap. */
  mode?: 'first-launch' | 'settings';
  /** Called when the user presses Continue on first launch. */
  onDone?: () => void;
  /** Shows a back arrow. Leave it out if your navigator already has a header. */
  onBack?: () => void;
  colors?: Partial<LanguagePickerColors>;
}

/** Asks before restarting. Resolves to false if the user cancels. */
function confirmRestart(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      i18n.t('common:language.restartTitle'),
      i18n.t('common:language.restartMessage'),
      [
        { text: i18n.t('common:action.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: i18n.t('common:action.restart'), onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Resolves to true once the language is saved and applied. */
async function chooseLanguage(code: LanguageCode): Promise<boolean> {
  if (needsRestart(code) && !(await confirmRestart())) return false;
  try {
    if (!(await applyLanguage(code))) {
      Alert.alert(i18n.t('common:language.restartTitle'), i18n.t('common:language.reopenMessage'), [
        { text: i18n.t('common:action.ok') },
      ]);
    }
    return true;
  } catch {
    Alert.alert(i18n.t('common:error.title'), i18n.t('common:error.saveFailed'), [
      { text: i18n.t('common:action.ok') },
    ]);
    return false;
  }
}

export function LanguagePicker({ mode = 'settings', onDone, onBack, colors }: LanguagePickerProps) {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const c = { ...(scheme === 'dark' ? DARK : LIGHT), ...colors };

  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const didScroll = useRef(false);

  const selected = currentLanguage();
  const rtl = isRtlLanguage(selected);
  const results = searchLanguages(query);
  const firstLaunch = mode === 'first-launch';

  const choose = async (code: LanguageCode) => {
    if (busy) return;
    setBusy(true);
    const applied = await chooseLanguage(code);
    setBusy(false);
    if (applied && firstLaunch) onDone?.();
  };

  return (
    <View
      style={[
        styles.screen,
        // The first-launch preview can differ from the direction the app started in
        { direction: rtl ? 'rtl' : 'ltr' },
        { backgroundColor: c.background, paddingTop: insets.top + 16, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.header}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('action.back')}
            style={styles.back}
          >
            <DirectionalIcon>
              <View style={[styles.chevron, { borderColor: c.text }]} />
            </DirectionalIcon>
          </Pressable>
        ) : null}
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          {t('language.title')}
        </Text>
      </View>
      {firstLaunch ? (
        <Text style={[styles.subtitle, { color: c.mutedText }]}>{t('language.subtitle')}</Text>
      ) : null}

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('language.search')}
        placeholderTextColor={c.mutedText}
        accessibilityLabel={t('language.search')}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={[
          styles.search,
          { backgroundColor: c.surface, borderColor: c.border, color: c.text, textAlign: rtl ? 'right' : 'left' },
        ]}
      />

      <ScrollView
        ref={scroll}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        accessibilityRole="radiogroup"
      >
        {results.map((l) => {
          const isSelected = l.code === selected;
          return (
            <Pressable
              key={l.code}
              testID={`language-${l.code}`}
              onPress={() => void (firstLaunch ? previewLanguage(l.code) : choose(l.code))}
              onLayout={(e) => {
                // Bring the preselected language into view when the screen opens
                if (!isSelected || didScroll.current) return;
                didScroll.current = true;
                scroll.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 80), animated: false });
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected, disabled: busy }}
              accessibilityLabel={`${l.nativeName}, ${l.englishName}`}
              style={[styles.row, { borderBottomColor: c.border }]}
            >
              <View style={styles.names}>
                <Text style={[styles.nativeName, { color: isSelected ? c.primary : c.text }]}>{l.nativeName}</Text>
                <Text style={[styles.englishName, { color: c.mutedText }]}>{l.englishName}</Text>
              </View>
              {isSelected ? (
                <View style={styles.tickBox}>
                  <View style={[styles.tick, { borderColor: c.primary }]} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
        {results.length === 0 ? (
          <Text style={[styles.empty, { color: c.mutedText }]}>{t('language.noMatch', { query })}</Text>
        ) : null}
      </ScrollView>

      {firstLaunch ? (
        <Pressable
          testID="language-continue"
          onPress={() => void choose(selected)}
          disabled={busy}
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: c.primary, opacity: busy ? 0.6 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: c.onPrimary }]}>{t('action.continue')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Heights are minimums and no lineHeight is set, so long words and tall scripts are never cut off.
const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  back: { minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  chevron: {
    width: 12,
    height: 12,
    borderLeftWidth: 2.5,
    borderBottomWidth: 2.5,
    transform: [{ rotate: '45deg' }],
  },
  title: { flex: 1, fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 15, marginTop: 6, paddingHorizontal: 20 },
  search: {
    minHeight: 48,
    marginTop: 16,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 12,
    fontSize: 16,
  },
  list: { flex: 1, marginTop: 8 },
  listContent: { paddingHorizontal: 20, paddingBottom: 16 },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  names: { flex: 1, alignItems: 'flex-start' },
  nativeName: { fontSize: 17, fontWeight: '600' },
  englishName: { fontSize: 13, marginTop: 2 },
  tickBox: { direction: 'ltr' }, // A tick is never mirrored
  tick: {
    width: 10,
    height: 18,
    marginHorizontal: 6,
    marginBottom: 4,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    transform: [{ rotate: '45deg' }],
  },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 32 },
  button: {
    minHeight: 52,
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
});
