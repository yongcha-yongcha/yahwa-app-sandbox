// 이번 주 도파민 카드 — 익명 이야기 '전체' 탭 맨 위(시안 design-mockups/weekly-vote-flow-1202)
// 머리[이번 주 도파민 · 월요일 낮 12시 마감 · 접기] → 질문 19/28 → 고르기 전: 두 답 알약(캐릭터 + 답 · 가운데 VS)
//   → 고른 뒤: '답 · 비율' 한 줄(양끝) + 얇은 막대(내 편 색으로 차오름) + [이 주제로 쓴 글 N ›] · [이 주제로 글쓰기]
// 접으면 한 줄(이번 주 도파민 · 질문)만. 이 기기에서 그 주 동안 접힌 채로, 새 질문이 오면 다시 펼쳐진다.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, ease, palette } from '../../tokens';
import { Icon, reduceMotion, usePress } from '../../ui';
import { requireAuth, previewActions } from '../../lib/previewStore';
import { setTopicFolded, topicPct, usePickWeeklyTopic, useTopicFolded, type TopicSide, type WeeklyTopic } from '../../lib/weeklyTopic';
import { DOPA, DOPA_VS, DopaChar, KEEP_ALL } from './dopamine';

const N = palette.neutral;
const SKY = palette.sky;
const WHITE = '#FFFFFF';

export function DopamineCard({ t, onOpenTopic, onWrite }: { t: WeeklyTopic; onOpenTopic: () => void; onWrite: () => void }) {
  const folded = useTopicFolded(t.week);
  const pickMut = usePickWeeklyTopic();
  const pick = (side: TopicSide) => {
    if (t.choice || pickMut.isPending) return;
    if (!requireAuth('투표는 로그인 후 할 수 있어요')) return;
    justPicked.add(t.week);
    pickMut.mutate(side, { onError: () => previewActions.showToast('잠시 후 다시 시도해주세요', 2200) });
  };
  const posts = t.posts.a + t.posts.b;

  if (folded) {
    return (
      <Pressable onPress={() => setTopicFolded(t.week, false)} accessibilityRole="button" accessibilityLabel={`이번 주 도파민 펼치기 · ${t.text}`} style={[CARD, { marginTop: 16, paddingVertical: 6, paddingLeft: 18, paddingRight: 4, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
        <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: SKY[200] }}>이번 주 도파민</Text>
        <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 20, fontWeight: '500', color: WHITE }}>{t.text}</Text>
        <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-down" size={20} color={N[200]} /></View>
      </Pressable>
    );
  }

  return (
    <View style={[CARD, { marginTop: 16, paddingTop: 6, paddingHorizontal: 18, paddingBottom: 16 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: -12 }}>
        <Text accessibilityRole="header" style={{ flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '600', color: SKY[200] }}>이번 주 도파민</Text>
        <Text style={{ fontSize: 12, lineHeight: 16, color: N[200] }}>{dopaDueText(t.ends_at)}</Text>
        <Pressable onPress={() => setTopicFolded(t.week, true)} accessibilityRole="button" accessibilityLabel="이번 주 도파민 접기" hitSlop={4} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="chevron-down" size={20} color={N[200]} /></View>
        </Pressable>
      </View>
      <Text style={[{ marginTop: 2, fontSize: 19, lineHeight: 28, fontWeight: '600', color: WHITE }, KEEP_ALL]}>{t.text}</Text>
      {t.choice ? <DopamineResult t={t} dark /> : <Dial t={t} onPick={pick} busy={pickMut.isPending} />}
      {!!t.choice && (
        <View style={{ marginTop: 16, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={onOpenTopic} accessibilityRole="button" hitSlop={6} style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '500', color: N[200] }}>이 주제로 쓴 글 <Text style={{ fontWeight: '600', color: WHITE, fontVariant: ['tabular-nums'] }}>{posts}</Text></Text>
            <Icon name="chevron-right" size={16} color={N[400]} />
          </Pressable>
          <WriteButton onPress={onWrite} />
        </View>
      )}
    </View>
  );
}

// 카드 바탕 — 진한 남색(N800)으로 채워 흰 피드와 떨어뜨린다(12-05 파트너 피드백 · 시안 design-mockups/partner-feedback-1205 ②C). 글자는 흰색, 고르기 알약 · 글쓰기 버튼은 흰색
const CARD = { borderRadius: 20, backgroundColor: N[800] } as const;

// 마감 — 그 주가 끝나는 때(월요일 낮 12시)
export function dopaDueText(endsAt: string): string {
  const d = new Date(new Date(endsAt).getTime() + 9 * 3600_000);
  const day = ['일', '월', '화', '수', '목', '금', '토'][d.getUTCDay()];
  return `${day}요일 낮 12시 마감`;
}

// 고르기 전 — 두 답 알약(높이 48 · 모서리 24 · 회색). 답 앞 캐릭터 22, 가운데 젤리 VS 34
function Dial({ t, onPick, busy }: { t: WeeklyTopic; onPick: (s: TopicSide) => void; busy: boolean }) {
  return (
    <View style={{ marginTop: 16, height: 48, borderRadius: 24, backgroundColor: colors.surface, flexDirection: 'row' }}>
      {(['a', 'b'] as const).map((side) => (
        <Pressable key={side} onPress={() => onPick(side)} disabled={busy} accessibilityRole="button" accessibilityLabel={`${t[side]} 고르기`}
          style={({ pressed }) => ({ flex: 1, minWidth: 0, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: pressed ? 0.7 : 1 })}>
          <DopaChar side={side} />
          <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.textSecondary }}>{t[side]}</Text>
        </Pressable>
      ))}
      <Image source={DOPA_VS} style={{ position: 'absolute', left: '50%', top: 7, width: 34, height: 34, marginLeft: -17 }} contentFit="contain" pointerEvents="none" accessible={false} />
    </View>
  );
}

// 고른 뒤 — 위 한 줄 양끝에 두 답 · 비율, 아래 얇은 막대(10). 글자 자리는 비율과 상관없이 반반이라 치우쳐도 넘치지 않는다.
// 내가 고른 쪽만 그 편 색, 반대쪽은 회색 · 캐릭터 흐리게. 방금 골랐으면 막대가 반반에서 비율로 640ms 동안 찬다
// dark — 남색 카드 위(글자 흰색 · 막대 빈칸 N600). 주제 글 화면은 흰 바탕 그대로
export function DopamineResult({ t, dark = false }: { t: WeeklyTopic; dark?: boolean }) {
  const track = dark ? N[600] : N[100];
  const other = dark ? N[400] : N[600];
  const pct = topicPct(t);
  const mine = t.choice as TopicSide;
  const [fromHalf] = useState(() => justPicked.has(t.week) && !reduceMotion());
  const grow = useRef(new Animated.Value(fromHalf ? 50 : pct.a)).current;
  useEffect(() => {
    justPicked.delete(t.week);
    const a = Animated.timing(grow, { toValue: pct.a, duration: reduceMotion() ? 0 : 640, easing: ease.out, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [pct.a, grow, t.week]);
  const side = (s: TopicSide) => {
    const me = s === mine;
    return (
      <View style={{ flexShrink: 1, minWidth: 0, flexDirection: s === 'b' ? 'row-reverse' : 'row', alignItems: 'center', gap: 5 }}>
        <DopaChar side={s} dim={!me} />
        <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 14, lineHeight: 22, fontWeight: me ? '600' : '500', color: me ? (dark ? WHITE : DOPA[s].ink) : other }}>{t[s]}</Text>
        <Text style={{ fontSize: 13, lineHeight: 22, fontWeight: '600', color: me ? (dark ? WHITE : DOPA[s].ink) : other, fontVariant: ['tabular-nums'] }}>{pct[s]}%</Text>
      </View>
    );
  };
  return (
    <View accessibilityLabel={`결과 · ${t.a} ${pct.a}% · ${t.b} ${pct.b}% · 내 선택 ${t[mine]}`} style={{ marginTop: 16, height: 48, paddingTop: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>{side('a')}{side('b')}</View>
      <View style={{ marginTop: 10, height: 10, flexDirection: 'row', gap: 3 }}>
        <Animated.View style={{ width: grow.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), minWidth: 6, maxWidth: '98%', borderRadius: 5, backgroundColor: mine === 'a' ? DOPA.a.fill : track }} />
        <View style={{ flex: 1, minWidth: 6, borderRadius: 5, backgroundColor: mine === 'b' ? DOPA.b.fill : track }} />
      </View>
    </View>
  );
}
// 방금 고른 주 — 그때만 막대가 반반에서 차오른다(화면 복귀 · 새로고침은 바로 그 자리)
const justPicked = new Set<string>();

// [이 주제로 글쓰기] — 남색 카드 위 흰 알약(높이 40 · 좌우 16 · 14 600)
function WriteButton({ onPress }: { onPress: () => void }) {
  const press = usePress();
  return (
    <Pressable onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button">
      <Animated.View style={[{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center' }, press.scaleStyle]}>
        <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: N[800] }}>이 주제로 글쓰기</Text>
      </Animated.View>
    </Pressable>
  );
}
