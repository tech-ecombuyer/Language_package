// Demo host for the kit. A real app installs the package and imports from '@ecombuyer/language-kit'.
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  currentLanguage,
  DirectionalIcon,
  formatCurrency,
  formatDate,
  formatNumber,
  LanguagePicker,
  LanguageProvider,
  LANGUAGES,
} from './language-kit';
import { appTexts } from './locales';

const COUNTS = [0, 1, 2, 3, 11, 100, 1000000];

function Home() {
  const { t } = useTranslation(['app', 'common']);
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (!picking) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPicking(false);
      return true;
    });
    return () => sub.remove();
  }, [picking]);

  if (picking) return <LanguagePicker onBack={() => setPicking(false)} />;

  const color = dark ? '#F2F4F7' : '#101828';
  return (
    <ScrollView
      style={{ backgroundColor: dark ? '#101418' : '#FFFFFF' }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}
    >
      <Text accessibilityRole="header" style={[styles.title, { color }]}>{t('demo.title')}</Text>
      <Text style={[styles.text, { color }]}>{t('demo.intro')}</Text>

      <Pressable testID="open-language" accessibilityRole="button" onPress={() => setPicking(true)} style={styles.row}>
        <Text style={[styles.text, styles.rowLabel, { color }]}>{t('common:settings.language')}</Text>
        <Text style={[styles.text, { color }]}>
          {LANGUAGES.find((l) => l.code === currentLanguage())?.nativeName}
        </Text>
        <DirectionalIcon>
          <View style={[styles.chevron, { borderColor: color }]} />
        </DirectionalIcon>
      </Pressable>

      <Text style={[styles.text, { color }]}>{t('demo.today', { date: formatDate(new Date()) })}</Text>
      <Text style={[styles.text, { color }]}>{t('demo.price', { price: formatCurrency(1234567.5, 'INR') })}</Text>
      <Text style={[styles.text, { color }]}>{formatNumber(9876543.21)}</Text>
      {COUNTS.map((count) => (
        <Text key={count} style={[styles.text, { color }]}>{t('demo.files', { count })}</Text>
      ))}
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <LanguageProvider appTexts={appTexts}>
        <Home />
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  text: { fontSize: 16 },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#98A2B3',
    paddingVertical: 10,
  },
  rowLabel: { flex: 1, fontWeight: '600' },
  chevron: {
    width: 10,
    height: 10,
    borderRightWidth: 2,
    borderTopWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
});
