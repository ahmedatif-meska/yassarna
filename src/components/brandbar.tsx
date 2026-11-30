import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { layout } from '@/theme/tokens';

const lockup = require('@/assets/images/brand/yassarna-lockup-on-light.png');

/** Header row with the light lockup at the inline-start corner. */
export function Brandbar() {
  return (
    <View style={styles.bar}>
      <Image source={lockup} style={styles.lockup} contentFit="contain" accessibilityLabel="يسّرنا" />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: layout.brandbarMinHeight,
  },
  lockup: {
    height: layout.lockupHeight,
    width: layout.lockupHeight * layout.lockupRatio,
  },
});
