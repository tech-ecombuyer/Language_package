import type { ReactNode } from 'react';
import { I18nManager, View } from 'react-native';

/** Mirrors back and forward arrows in RTL. Do not wrap logos or media playback controls. */
export function DirectionalIcon({ children }: { children: ReactNode }) {
  // direction: 'ltr' stops React Native swapping left and right inside the icon, which would undo the mirroring
  return <View style={{ direction: 'ltr', transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }}>{children}</View>;
}
