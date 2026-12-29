// 야화 — 인연 홈 탭 화면 (리뉴얼 1120 · 시안 #discovery, spec-dating §3.1)
// 세로 피드(12-18 시안): 머리(날짜 · 인연 홈 · 보유 리프 · 추천 설정) → 오늘의 밸런스 → 오늘의 인연 → 아래 섹션들. 쉬어가는 중이면 안내 카드만,
// 프로필 등록 전 · 공개 중지 회원은 gate(안내)만 보인다. 화면은 하단 메뉴 뒤까지 깔고 안쪽에서 메뉴 자리를 비운다.
import React, { useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, palette } from '../tokens';
import { serverNow } from '../lib/deck';
import { previewSelectors, usePreview, requireAuth } from '../lib/previewStore';
import { useOnScreenInactive } from '../components/KeepAlive';
import { HIDE_IOS_CURRENCY } from '../lib/flags';
import { AffinityDeckTab } from './AffinityDeck';
import { RestingCard } from '../components/affinity/HomeCards';
import { MyLine } from '../components/my/icons';
import { PrefsSheet } from '../components/affinity/PrefsSheet';
import { VisibilitySheet } from '../components/VisibilitySheet';
import { appNav } from '../lib/appNav';
import { LeafIcon, usePress, useTabBarClearance } from '../ui';

const COAST = require('../../assets/renewal/discovery-coast.jpg');

// 인연 홈 머리(12-18 시안 · 확정 12-19) — 날짜(12 mute) + "인연 홈"(26/40 700), 오른쪽 리프 칩 · 추천 설정. 피드와 함께 스크롤된다
// (예전: 제목 '오늘의 인연' + 일정 문구 — 일정 문구는 오늘의 인연 섹션 제목 아래로 옮겼다)
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
function todayText() {
  const k = new Date(serverNow() + 9 * 3600_000);
  return `${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일 ${DOW[k.getUTCDay()]}요일`;
}
function HomeHeader({ onOpenCharge, onOpenPrefs, prefsOpen, tools }: { onOpenCharge?: () => void; onOpenPrefs: () => void; prefsOpen: boolean; tools: boolean }) {
  const leaf = usePreview(previewSelectors.leafBalance);
  const leafPress = usePress(0.94);
  const filterPress = usePress(0.94);
  return (
    <View style={{ paddingTop: 24, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <View>
        <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '500', color: palette.neutral[600] }}>{todayText()}</Text>
        <Text accessibilityRole="header" style={{ fontSize: 26, lineHeight: 40, fontWeight: '700', color: colors.text }}>인연 홈</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingTop: 16, marginRight: -8 }}>
        {!HIDE_IOS_CURRENCY && (
          <Pressable
            onPress={onOpenCharge}
            onPressIn={leafPress.onPressIn}
            onPressOut={leafPress.onPressOut}
            accessibilityRole="button"
            accessibilityLabel={`보유 리프 ${leaf}개 · 리프 화면 열기`}
            style={{ height: 44, justifyContent: 'center' }}
          >
            <Animated.View style={[{ height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: colors.btnPrimaryBg, flexDirection: 'row', alignItems: 'center', gap: 6 }, leafPress.scaleStyle]}>
              <LeafIcon size={18} color={colors.btnPrimaryFg} />
              <Text style={{ fontSize: 14, lineHeight: 14, fontWeight: '600', letterSpacing: -0.2, color: colors.btnPrimaryFg, fontVariant: ['tabular-nums'] }}>{leaf.toLocaleString()}</Text>
            </Animated.View>
          </Pressable>
        )}
        {tools && (
          <Pressable
            onPress={onOpenPrefs}
            onPressIn={filterPress.onPressIn}
            onPressOut={filterPress.onPressOut}
            accessibilityRole="button"
            accessibilityLabel="인연 추천 설정"
            accessibilityState={{ expanded: prefsOpen }}
            style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: prefsOpen ? colors.muted : 'transparent' }}
          >
            <Animated.View style={filterPress.scaleStyle}><MyLine name="slider" size={22} color={colors.textSecondary} /></Animated.View>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Home({
  onOpenFriend,
  onOpenCharge,
  gate,
}: {
  // 프로필 등록 전·공개 중지 안내 — 있으면 머리 아래 카드 줄 대신 이것만 보인다
  gate?: React.ReactNode;
  onOpenFriend?: (userId: string) => void;  // 상대 프로필
  onOpenCharge?: () => void;
}) {
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  useOnScreenInactive(() => { setVisibilityOpen(false); setPrefsOpen(false); });
  const me = usePreview(previewSelectors.myProfile);
  const resting = !!(me?.affinityDeckPaused || me?.affinityHidden);
  const scrollRef = useRef<ScrollView>(null);
  const gnbSpace = useTabBarClearance(24);

  const header = (
    <HomeHeader
      onOpenCharge={onOpenCharge}
      prefsOpen={prefsOpen}
      onOpenPrefs={() => { if (requireAuth('취향 설정은 로그인 후 할 수 있어요')) setPrefsOpen(true); }}
      tools={!gate}
    />
  );
  // 맨 위 바다 결(시안 #discovery:before) — 높이 175 · 투명도 0.18 · 위아래로 사라진다(머리와 함께 스크롤)
  const coast = (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 175 }}>
      <Image source={COAST} style={[StyleSheet.absoluteFill, { opacity: 0.18 }]} contentFit="cover" />
      <LinearGradient colors={['#FFFFFF', 'rgba(255,255,255,0)', '#FFFFFF']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {gate || resting ? (
        <>
          {coast}
          {header}
          <View style={{ flex: 1, marginTop: 16 }}>
            {gate ?? <RestingCard onOpenVisibility={() => setVisibilityOpen(true)} />}
          </View>
        </>
      ) : (
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: gnbSpace }} showsVerticalScrollIndicator={false}>
          {coast}
          <AffinityDeckTab
            header={header}
            onOpenProfile={onOpenFriend}
            onOpenVisibility={() => setVisibilityOpen(true)}
            onOpenCharge={onOpenCharge}
            scrollToTop={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
          />
        </ScrollView>
      )}
      {/* 인연 공개 설정 — 쉬는 중 카드의 [다시 공개하기]에서 연다 */}
      <VisibilitySheet open={visibilityOpen} onClose={() => setVisibilityOpen(false)} />
      {/* 추천 설정 시트 — 나이 · 지역을 바로 바꾸고, 나머지는 '전체 조건'(취향 설정 화면)에서 */}
      <PrefsSheet open={prefsOpen} onClose={() => setPrefsOpen(false)} onOpenAll={() => { setPrefsOpen(false); appNav({ kind: 'matchPrefs' }); }} />
    </View>
  );
}
