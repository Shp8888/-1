import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function AppleSvg({ size = 56, countedNumber }: { size?: number; countedNumber?: number }) {
  return (
    <View style={styles.wrap}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d="M32 16 C32 10 35 6 39 6" stroke="#6E4F3A" strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <Path d="M33 13 C39 8 46 9 47 15 C41 18 35 16 33 13 Z" fill="#6FA86F" stroke="#437043" strokeWidth={1.5} />
        <Path d="M32 19 C22 14 10 21 11 36 C12 50 22 57 29 56 C31 55.5 32 54.5 32 54.5 C32 54.5 33 55.5 35 56 C42 57 52 50 53 36 C54 21 42 14 32 19 Z" fill="#D9534F" stroke="#9E3633" strokeWidth={2.5} />
        <Path d="M20 28 C19 32 20 38 22 41" stroke="#F5B2AE" strokeWidth={3.2} strokeLinecap="round" fill="none" opacity={0.85} />
      </Svg>
      {countedNumber !== undefined && (
        <View style={styles.badge}><Text style={styles.number}>{countedNumber}</Text></View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -3, right: -3, borderRadius: 14, width: 24, height: 24, borderWidth: 2, borderColor: '#fff', backgroundColor: '#5E7F69', alignItems: 'center', justifyContent: 'center' },
  number: { color: '#fff', fontWeight: '800', fontSize: 12 },
});
