// 인연 홈 세로 피드 — 섹션 공통 조각(12-18 시안 home-feed-1218 · 확정 12-19)
// 섹션 틀: 위 8px 회색 띠(N50, 화면 전체 폭) + 안쪽 28/20/30. 첫 섹션(오늘의 인연)은 띠 없음.
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { colors, palette } from '../../../tokens';
import { Icon } from '../../../ui';
import { ProfilePhoto } from '../ProfilePhoto';

export const N = palette.neutral;
// 홈 피드 작은 글자 — 앱 공통 mute(N500)보다 한 단계 진하게(대비 4.5:1, 12-19). 다른 화면은 그대로
export const MUTE = palette.neutral[600];
export const S = palette.sky;
export const CORAL = palette.red[400];      // 나를 본 사람 — 새로 본 사람 테두리 · 시간(#E47A80)
export const TAB_OFF = N[600];              // 꺼진 탭 · 작은 회색 글자(12-19 #20)

export function Section({ first, children, style }: { first?: boolean; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ paddingTop: first ? 20 : 28, paddingHorizontal: 20, paddingBottom: 30, borderTopWidth: first ? 0 : 8, borderTopColor: N[50] }, style]}>
      {children}
    </View>
  );
}

// 섹션 머리 — 제목 18/26 600 + 오른쪽 글자 링크(13 600 진한 파랑 + 꺾쇠)
export function SectionHead({ title, big, right, onRight, after }: { title: string; big?: boolean; right?: string; onRight?: () => void; after?: React.ReactNode }) {
  return (
    <View style={{ minHeight: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
        <Text accessibilityRole="header" style={big ? { fontSize: 22, lineHeight: 32, fontWeight: '700', color: colors.text } : { fontSize: 18, lineHeight: 26, fontWeight: '600', color: colors.text }}>{title}</Text>
        {after}
      </View>
      {!!right && <TextLink label={right} onPress={onRight} />}
    </View>
  );
}

// 글자 링크 — 누르는 영역은 44 이상(보이는 크기는 그대로)
export function TextLink({ label, onPress, size = 13 }: { label: string; onPress?: () => void; size?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }} style={{ flexDirection: 'row', alignItems: 'center', gap: 1 }}>
      <Text style={{ fontSize: size, lineHeight: 20, fontWeight: '600', color: S[700] }}>{label}</Text>
      <Icon name="chevron-right" size={size + 1} color={S[700]} />
    </Pressable>
  );
}

export function Sub({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ marginTop: 2, fontSize: 12, lineHeight: 19, color: MUTE }, style]}>{children}</Text>;
}

// 빈 상태 상자 — 제목 14/600 + 한 줄 + (할 수 있는 일 링크)
export function Empty({ title, desc, action, onAction }: { title: string; desc: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ marginTop: 14, borderRadius: 16, backgroundColor: N[50], paddingVertical: 18, paddingHorizontal: 16 }}>
      <Text style={{ fontSize: 14, lineHeight: 21, fontWeight: '600', color: colors.text, marginBottom: 2 }}>{title}</Text>
      <Text style={{ fontSize: 13, lineHeight: 20, color: N[600] }}>{desc}</Text>
      {!!action && <View style={{ marginTop: 8, alignSelf: 'flex-start' }}><TextLink label={action} onPress={onAction} /></View>}
    </View>
  );
}

// '공통' 표시 — 나도 고른 태그 바로 뒤
export function CommonBadge({ label = '공통' }: { label?: string }) {
  return (
    <View style={{ height: 18, paddingHorizontal: 6, borderRadius: 9, backgroundColor: S[50], justifyContent: 'center' }}>
      <Text style={{ fontSize: 11, lineHeight: 18, fontWeight: '600', color: S[700] }}>{label}</Text>
    </View>
  );
}

export const personLine = (p: { nickname: string; age: number | null }) => `${p.nickname}${p.age != null ? `, ${p.age}` : ''}`;

// ── 잠긴 사람(0208) — 리프를 내야 열리는 프로필. 사진은 마음함의 가려진 카드와 같은 흐림(10 · 1.15배), 글자는 회색 막대 ──
const GRAY = Platform.OS === 'web' ? ({ filter: 'grayscale(0.3)' } as object) : null;
export function LockedPhoto({ src, pill, blur = 10 }: { src: string | null; pill?: boolean; blur?: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, GRAY]}>
      <ProfilePhoto src={src} width="100%" height="100%" radius={0} blur={blur} scale={1.15} position={{ left: '50%', top: '30%' }} thumbWidth={240} />
      {pill && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <View style={{ height: 28, paddingHorizontal: 11, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.92)', justifyContent: 'center' }}>
            <Text style={{ fontSize: 12, lineHeight: 17, fontWeight: '600', color: colors.text }}>열어 보기</Text>
          </View>
        </View>
      )}
    </View>
  );
}
// 가린 글자 자리 — 줄 높이는 그대로 두고 가운데에 막대만
export function Bar({ w, line, h = 10, center }: { w: number; line: number; h?: number; center?: boolean }) {
  return (
    <View style={{ height: line, justifyContent: 'center', alignItems: center ? 'center' : 'flex-start' }}>
      <View style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: N[100] }} />
    </View>
  );
}
