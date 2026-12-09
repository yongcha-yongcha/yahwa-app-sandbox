// 이번 주 도파민 — 두 편 색 · 캐릭터 · 답 칩(카드 · 피드 · 글쓰기 · 주제 글 화면이 같이 쓴다)
// 색은 오늘의 밸런스와 같은 순서(A 민트 · B 라벤더, balance/content BAL_COLORS). ink는 흰 · soft 바탕 위 대비 4.5 이상(12px 칩)
import React from 'react';
import { Platform, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { BAL_COLORS } from '../affinity/balance/content';
import type { TopicSide } from '../../lib/weeklyTopic';

// 웹에서 한국어 질문이 낱자로 끊기지 않게(앱은 기본이 단어 단위)
export const KEEP_ALL = (Platform.OS === 'web' ? { wordBreak: 'keep-all' } : null) as object | null;

export const DOPA = {
  a: { ink: '#2A7660', soft: '#EDF8F4', fill: BAL_COLORS.a[3] },
  b: { ink: BAL_COLORS.b[5], soft: '#F4F1FB', fill: BAL_COLORS.b[3] },
} as const;

export const DOPA_CHAR = {
  a: require('../../../assets/dopamine/char-a.png'),
  b: require('../../../assets/dopamine/char-b.png'),
} as const;
export const DOPA_VS = require('../../../assets/dopamine/vs.png');

export function DopaChar({ side, size = 22, dim = false }: { side: TopicSide; size?: number; dim?: boolean }) {
  return <Image source={DOPA_CHAR[side]} style={{ width: size, height: size, opacity: dim ? 0.45 : 1 }} contentFit="contain" accessible={false} />;
}

// 고른 답 칩 — 피드 글 위 · 주제 글 목록(높이 26 · 그 편 캐릭터 16 + 답 12/600)
export function TopicAnswerChip({ side, answer, style }: { side: TopicSide; answer: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View accessibilityLabel={`고른 답 ${answer}`} style={[{ alignSelf: 'flex-start', height: 26, paddingLeft: 6, paddingRight: 10, borderRadius: 13, backgroundColor: DOPA[side].soft, flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      <DopaChar side={side} size={16} />
      <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '600', color: DOPA[side].ink }}>{answer}</Text>
    </View>
  );
}
