// 야화 — 마음함 '편지' 탭(예전 편지함 화면, 12-30 마음함으로 합침)
// 보관 안내 글자 버튼 + 줄 목록. 줄을 누르면 편지 세부(받은 편지는 그때 읽음).
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, layout } from '../tokens';
import { appNav } from '../lib/appNav';
import type { LetterRow } from '../lib/api';
import { LetterList } from '../components/LetterList';
import { LetterKeepSheet } from '../components/letters/ui';
import { useOnScreenInactive } from '../components/KeepAlive';
import { useTabBarClearance } from '../ui';

export function LetterBox() {
  const bottomSpace = useTabBarClearance();
  const [infoOpen, setInfoOpen] = useState(false);
  useOnScreenInactive(() => setInfoOpen(false));
  const open = useCallback((l: LetterRow) => appNav({ kind: 'letterDetail', letterId: l.id }), []);
  // 편지 보관 안내 — 목록 맨 위 오른쪽 글자 버튼
  const header = (
    <Pressable
      onPress={() => setInfoOpen(true)}
      accessibilityRole="button"
      style={({ pressed }) => ({ alignSelf: 'flex-end', height: 48, paddingHorizontal: layout.gutter, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
    >
      <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>편지 보관 안내</Text>
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <Circle cx={12} cy={12} r={9} />
        <Path d="M12 11v5.5M12 7.6v.2" />
      </Svg>
    </Pressable>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <LetterList header={header} onOpen={open} contentContainerStyle={{ paddingBottom: bottomSpace }} />
      <LetterKeepSheet open={infoOpen} onClose={() => setInfoOpen(false)} />
    </View>
  );
}
