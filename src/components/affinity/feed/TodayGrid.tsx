// 인연 홈 세로 피드 — 오늘의 밸런스 카드 + 오늘의 인연(시간대별 2열)  (12-18 시안 home-feed-1218 C안 · 확정 12-19)
// · 밸런스: 고르기 전 A/B 두 칸 → 고른 뒤 높이 그대로, 고른 쪽이 떠오르고 배경이 그쪽 색으로 물든다 + 흐린 얼굴과 안내 한 줄.
//   캐릭터 뒤의 띠는 없애고 흰 반짝임 두 개만(#14).
// · 오늘의 인연: "12시에 도착한 인연" 한 줄 + 2열 카드. 아직 안 온 시간은 "21시에 도착할 인연" + 공개 전 카드(#16).
//   카드 아래 버튼은 없앤다(12-19 시안 no-button-1219 A안). 열기 전은 카드 가운데 '인연 열어보기' 알약, 연 뒤는 카드를 누르면 프로필.
//   보냄 · 받음은 사진 오른쪽 위 흰 원 아이콘(받음은 붉은 점), 서로 호감 · 연결됨은 붉은 알약. 이름 줄은 '이름 + 배지 / 나이 · 사는 곳'.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { colors, ease, palette } from '../../../tokens';
import { Button, Icon, NATIVE, reduceMotion } from '../../../ui';
import { thumbUrl } from '../../../lib/img';
import { kstHour } from '../../../lib/deck';
import { ProfilePhoto } from '../ProfilePhoto';
import { CertBadge, HeartShine, LetterInFill, LetterSentFill, RIcons, TwoHearts } from '../icons';
import { ScaleMark } from '../balance/ScaleMark';
import { BAL_COLORS, type BalanceSide } from '../balance/content';
import { Blobs, type BalanceProps, type DiscoveryPerson, type GoneCard, type PendingCard } from '../DiscoveryGrid';
import { N, S, Section, SectionHead, Sub, MUTE } from './parts';

const HEART = require('../../../../assets/balance/heart-7-c3.png');
const DEEP = (a: number) => `rgba(26,33,38,${a})`;
const A = BAL_COLORS.a, B = BAL_COLORS.b;
const E = ease.out;

// ── 오늘의 밸런스 ─────────────────────────────────────────────
export function BalanceFeedCard({ b, faces }: { b: BalanceProps; faces: string[] }) {
  const pick = b.pick;
  const tint = useRef(new Animated.Value(pick ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion()) { tint.setValue(pick ? 1 : 0); return; }
    Animated.timing(tint, { toValue: pick ? 1 : 0, duration: 420, useNativeDriver: NATIVE }).start();
  }, [pick, tint]);
  const opt = (side: BalanceSide) => {
    const o = side === 'a' ? b.q.a : b.q.b;
    const c = side === 'a' ? A : B;
    const on = pick === side;
    const off = !!pick && !on;
    return (
      <Pressable
        key={side}
        disabled={!!pick || b.busy}
        onPress={() => { b.onOpen(); b.onPick(side); }}
        accessibilityRole="button"
        accessibilityState={{ selected: on, disabled: !!pick }}
        accessibilityLabel={`${side.toUpperCase()}, ${o.label}, ${o.sub}`}
        style={{ flex: 1 }}
      >
        <View style={[
          { height: 66, borderRadius: 14, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
          on && { transform: [{ translateY: -3 }], shadowColor: '#273037', shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 10 }, elevation: 4, borderWidth: 1, borderColor: 'rgba(227,231,234,0.6)' },
          off && { opacity: 0.4, transform: [{ scale: 0.96 }] },
        ]}>
          <View style={{ width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c[4] : c[0] }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: on ? '#fff' : c[5] }}>{side.toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.text }}>{o.label}</Text>
            <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 17, color: N[600] }}>{o.sub}</Text>
          </View>
        </View>
      </Pressable>
    );
  };
  const picked = pick ? (pick === 'a' ? A : B) : null;
  return (
    <View style={{ marginTop: 14, marginHorizontal: 20, borderRadius: 22, overflow: 'hidden' }}>
      <LinearGradient colors={['#FBEEF2', '#F2EEFA', '#E7F1FB']} locations={[0, 0.48, 1]} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={StyleSheet.absoluteFill} />
      {/* 고른 뒤 — 고른 쪽 색으로 물든다 */}
      {!!picked && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: tint }]}>
          <LinearGradient colors={[`${picked[1]}F2`, `${picked[0]}73`, 'rgba(255,255,255,0)']} locations={[0, 0.45, 0.8]} start={{ x: pick === 'a' ? 0.1 : 0.9, y: 0.7 }} end={{ x: pick === 'a' ? 1 : 0, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}
      {/* 흰 반짝임 두 개 */}
      <Svg pointerEvents="none" width={170} height={100} viewBox="0 0 180 106" style={{ position: 'absolute', right: -8, top: -4 }}>
        <Path d="M35 22v10M30 27h10M146 56v14M139 63h14" stroke="#FFF" strokeLinecap="round" strokeWidth={3} />
      </Svg>
      <Image source={HEART} style={{ position: 'absolute', right: 8, top: 2, width: 98, height: 98 }} contentFit="contain" />
      <View style={{ paddingTop: 18, paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ScaleMark side={pick || 'a'} size={17} />
          <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: N[700] }}>오늘의 밸런스</Text>
        </View>
        <Text accessibilityRole="header" style={{ marginTop: 4, marginRight: 96, fontSize: 22, lineHeight: 32, fontWeight: '700', color: colors.text }}>{b.q.text}</Text>
        <View style={{ marginTop: 16, flexDirection: 'row', gap: 10 }}>{opt('a')}{opt('b')}</View>
        <View style={{ marginTop: 12, height: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          {pick ? (
            <>
              {faces.length > 0 && (
                <View style={{ flexDirection: 'row', marginRight: 6 }}>
                  {faces.slice(0, 5).map((f, i) => (
                    <View key={i} style={{ marginLeft: i ? -6 : 0, width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: i === 2 ? A[4] : '#fff', overflow: 'hidden', zIndex: i === 2 ? 1 : 0 }}>
                      <Image source={{ uri: f }} style={{ width: '100%', height: '100%' }} contentFit="cover" blurRadius={2} />
                    </View>
                  ))}
                </View>
              )}
              <Text style={{ fontSize: 13, lineHeight: 20, color: N[700] }}>같은 쪽을 고른 <Text style={{ fontWeight: '700', color: (pick === 'a' ? A : B)[5] }}>한 명</Text>을 소개해요</Text>
            </>
          ) : (
            <Text style={{ fontSize: 13, lineHeight: 20, color: N[700] }}>같은 답을 고른 한 사람을 소개해요</Text>
          )}
        </View>
      </View>
    </View>
  );
}

// ── 밸런스로 소개받은 인연 — 밸런스 카드 바로 아래 가로 카드(12-29 시안 balance-split-1229 A안) ──
// 12시 묶음에 끼우면 두 장씩 오는 묶음이 세 장이 돼 한 칸이 비어 보여서 따로 뺐다. 열기 전에는 작은 사진이 흐리고 이름 대신 '인연 열어보기'
export function BalanceIntroCard({ p, onReveal, onProfile }: { p: DiscoveryPerson; onReveal: (id: string) => boolean; onProfile: (id: string) => void }) {
  const c = p.balanceSide === 'b' ? B : A;
  const meta = [p.age != null ? `${p.age}세` : '', p.region ?? ''].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={() => (p.opened ? onProfile(p.id) : onReveal(p.id))}
      accessibilityRole="button"
      accessibilityLabel={p.opened ? `밸런스로 소개받은 인연, ${p.name}${meta ? `, ${meta}` : ''}, 프로필 보기` : '밸런스로 소개받은 인연 열어보기'}
      style={{ marginTop: 10, marginHorizontal: 20, borderWidth: 1, borderColor: N[100], borderRadius: 18, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff' }}
    >
      <ProfilePhoto src={p.photo} width={76} height={92} radius={13} blur={p.opened ? 0 : 10} scale={1.15} position={{ left: '50%', top: '30%' }} thumbWidth={240} />
      <View style={{ flex: 1, minWidth: 0 }}>
        {!!p.balanceChip && (
          <View style={{ alignSelf: 'flex-start', marginBottom: 5, height: 22, paddingLeft: 6, paddingRight: 8, borderRadius: 11, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c[0] }}>
            <ScaleMark side={p.balanceSide ?? 'a'} size={13} />
            <Text numberOfLines={1} style={{ fontSize: 11, lineHeight: 14, fontWeight: '700', color: colors.text }}>{p.balanceSame ? `같이 ${p.balanceChip}` : p.balanceChip}</Text>
          </View>
        )}
        {p.opened ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 17, lineHeight: 24, fontWeight: '700', color: colors.text }}>{p.name}</Text>
              {p.verified && <CertBadge size={18} hi={p.hiCert} />}
            </View>
            {!!meta && <Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, color: N[600] }}>{meta}</Text>}
          </>
        ) : (
          <>
            <Text numberOfLines={1} style={{ fontSize: 17, lineHeight: 24, fontWeight: '700', color: colors.text }}>인연 열어보기</Text>
            <Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, color: N[600] }}>같은 쪽을 고른 인연이 도착했어요</Text>
          </>
        )}
      </View>
      <Icon name="chevron-right" size={18} color={N[400]} />
    </Pressable>
  );
}

// ── 오늘의 인연 카드(2열) ─────────────────────────────────────
const CARD_H = 232;
// 밸런스 칩 — 열기 전에는 위 가운데. 연 뒤에는 이름 위 작은 칩(MiniChip, 12-19 시안 chip-status-1219 A-5)으로 옮겨
// 사진 위쪽 오른쪽을 상태 표시만 쓰게 한다(카드 폭 169에 칩과 붉은 알약이 한 줄로 못 들어가서)
function Chip({ p }: { p: DiscoveryPerson }) {
  if (!p.balanceChip) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 16, alignItems: 'center' }}>
      <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.92)' }}>
        <ScaleMark side={p.balanceSide ?? 'a'} />
        <Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.text }}>{p.balanceSame ? `같이 ${p.balanceChip}` : p.balanceChip}</Text>
      </View>
    </View>
  );
}

// 이름 위 작은 칩 — 원래 칩 모양(흰 바탕 · 색 저울) 그대로, 높이 22 · 11px
function MiniChip({ p }: { p: DiscoveryPerson }) {
  if (!p.balanceChip) return null;
  return (
    <View style={{ alignSelf: 'flex-start', marginBottom: 6, height: 22, paddingLeft: 6, paddingRight: 8, borderRadius: 11, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.92)' }}>
      <ScaleMark side={p.balanceSide ?? 'a'} size={13} />
      <Text numberOfLines={1} style={{ fontSize: 11, lineHeight: 14, fontWeight: '700', color: colors.text }}>{p.balanceSame ? `같이 ${p.balanceChip}` : p.balanceChip}</Text>
    </View>
  );
}

// 사진 오른쪽 위 상태 표시 — 보냄 · 받음은 흰 원 아이콘(둘이면 위아래), 받음은 붉은 점. 서로 호감 · 연결됨은 붉은 알약
const ROSE = palette.red[500];
function hasMarks(p: DiscoveryPerson) { const r = p.relation; return !!(r.like || r.letter); }
function Marks({ p }: { p: DiscoveryPerson }) {
  const r = p.relation;
  const pill = (label: string) => (
    <View style={{ height: 30, paddingLeft: 7, paddingRight: 10, borderRadius: 15, backgroundColor: ROSE, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <TwoHearts color="#fff" bg={ROSE} shine={palette.red[300]} width={18} />
      <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '700', color: '#fff' }}>{label}</Text>
    </View>
  );
  const dot = <View style={{ position: 'absolute', right: -1, top: -1, width: 9, height: 9, borderRadius: 5, backgroundColor: ROSE, borderWidth: 2, borderColor: '#fff' }} />;
  const circle = (key: string, icon: React.ReactNode, inbound: boolean) => (
    <View key={key} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', shadowColor: '#1A2126', shadowOpacity: 0.14, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 2 }}>
      {icon}{inbound && dot}
    </View>
  );
  let body: React.ReactNode = null;
  if (r.letter === 'connected') body = pill('연결됨');
  else if (r.like === 'mutual') body = pill('서로 호감');
  else {
    const out: React.ReactNode[] = [];
    if (r.like === 'sent' || r.like === 'received') out.push(circle('like', <View style={{ marginTop: -1 }}><HeartShine size={20} color={palette.red[400]} /></View>, r.like === 'received'));
    if (r.letter === 'sent') out.push(circle('letter', <LetterSentFill size={18} color={palette.red[400]} />, false));
    else if (r.letter === 'received') out.push(circle('letter', <LetterInFill size={18} color={palette.red[400]} />, true));
    if (!out.length) return null;
    body = out;
  }
  return <View pointerEvents="none" style={{ position: 'absolute', top: 12, right: 12, alignItems: 'flex-end', gap: 6 }}>{body}</View>;
}

function relationText(p: DiscoveryPerson) {
  const r = p.relation;
  if (r.letter === 'connected') return '서로 연결됨';
  const t: string[] = [];
  if (r.like === 'mutual') t.push('서로 호감');
  else if (r.like === 'sent') t.push('호감 보냄');
  else if (r.like === 'received') t.push('호감 받음');
  if (r.letter === 'sent') t.push('편지 보냄');
  else if (r.letter === 'received') t.push('편지 받음');
  return t.join(', ');
}

// 열기 모션은 가로 덱(DiscoveryGrid PersonCard · ActionRow)과 같다 — 흐린 층이 1.2초에 걷히고, 사진이 살짝 큰 데서 물러나고,
// 아래 어둠이 깔린 뒤 이름 · 사는 곳이 차례로 떠오른다. 가운데 '인연 열어보기' 알약은 한 장면 글과 함께 사라진다.
// 열기 전에는 더 흐린 같은 사진이 4초마다 떠올랐다 가라앉는다(숨쉬기). 빛 덩이는 카드가 여러 장 보여서 움직이지 않게 둔다.
function PersonGridCard({ p, w, onReveal, onProfile }: {
  p: DiscoveryPerson; w: number; onReveal: (id: string) => boolean; onProfile: (id: string) => void;
}) {
  const [veil, setVeil] = useState(!p.opened);
  const wasOpen = useRef(p.opened);
  const out = useRef(new Animated.Value(0)).current;
  const clear = useRef(new Animated.Value(p.opened ? 1 : 0)).current;
  const zoom = useRef(new Animated.Value(p.opened ? 1 : 0)).current;
  const tint = useRef(new Animated.Value(p.opened ? 1 : 0)).current;
  const lines = useRef([0, 1].map(() => new Animated.Value(p.opened ? 1 : 0))).current;
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (p.opened === wasOpen.current) return;
    wasOpen.current = p.opened;
    if (!p.opened) { setVeil(true); [out, clear, zoom, tint, ...lines].forEach((v) => v.setValue(0)); return; }
    const t = (v: Animated.Value, duration: number, delay: number, easing = E) => Animated.timing(v, { toValue: 1, duration, delay, easing, useNativeDriver: NATIVE });
    if (reduceMotion()) {
      Animated.parallel([t(out, 200, 0), t(clear, 300, 0), t(tint, 300, 0), ...lines.map((v) => t(v, 200, 0))]).start(() => setVeil(false));
      zoom.setValue(1);
      return;
    }
    Animated.parallel([
      t(out, 200, 0, Easing.out(Easing.ease)),
      t(clear, 1200, 120),
      t(zoom, 1850, 120),
      t(tint, 1200, 540),
      ...lines.map((v, i) => t(v, 900, 650 + i * 70)),
    ]).start(() => setVeil(false));
  }, [p.opened]);  // eslint-disable-line react-hooks/exhaustive-deps

  const breathing = veil && !p.opened;
  useEffect(() => {
    if (!breathing || reduceMotion()) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
      Animated.timing(breath, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
    ]));
    loop.start();
    return () => { loop.stop(); breath.setValue(0); };
  }, [breathing, breath]);

  const rise = (v: Animated.Value) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] });
  const src = p.photo ? { uri: thumbUrl(p.photo, 480) ?? p.photo } : null;
  const marks = p.opened && hasMarks(p);
  const rel = p.opened ? relationText(p) : '';
  return (
    <View style={{ width: w }}>
      <Pressable
        onPress={() => (p.opened ? onProfile(p.id) : onReveal(p.id))}
        accessibilityRole="button"
        accessibilityLabel={p.opened ? `${p.name}${p.age != null ? `, ${p.age}세` : ''}${rel ? `, ${rel}` : ''}, 프로필 보기` : '인연 열어보기'}
        style={{ height: CARD_H, borderRadius: 20, overflow: 'hidden', backgroundColor: N[200] }}
      >
        {/* 선명한 사진 — 연 카드에만 올린다 */}
        {p.opened && !!src && (
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom.interpolate({ inputRange: [0, 1], outputRange: [1.038, 1] }) }] }]}>
            <Image source={src} style={{ width: '100%', height: '100%' }} contentFit="cover" contentPosition={{ top: '40%', left: '50%' }} cachePolicy="memory-disk" />
          </Animated.View>
        )}
        {/* 사진 아래 어둠 — 60% 지점부터(#15) */}
        {p.opened && (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: tint }]}>
            {/* 이름 위 칩이 있으면 글 묶음이 높아져 어둠을 50% 지점부터 */}
            {p.balanceChip
              ? <LinearGradient colors={[DEEP(0), DEEP(0), DEEP(0.6), DEEP(0.84)]} locations={[0, 0.5, 0.7, 1]} style={StyleSheet.absoluteFill} />
              : <LinearGradient colors={[DEEP(0), DEEP(0), DEEP(0.58), DEEP(0.8)]} locations={[0, 0.6, 0.77, 1]} style={StyleSheet.absoluteFill} />}
          </Animated.View>
        )}
        {/* 흐린 층 — 열면 서서히 걷힌다 */}
        {veil && (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: clear.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
            <ProfilePhoto src={p.photo} width={w} height={CARD_H} radius={0} blur={14} scale={1.25} thumbWidth={240} />
            {breathing && (
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: breath }]}>
                <ProfilePhoto src={p.photo} width={w} height={CARD_H} radius={0} blur={20} scale={1.25} thumbWidth={240} />
              </Animated.View>
            )}
            <Blobs w={w} live={false} strength={0.36} />
            <LinearGradient colors={[DEEP(0.24), DEEP(0.68), DEEP(0.82)]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
          </Animated.View>
        )}
        {/* 열기 전 글 — 한 장면 */}
        {veil && !!p.scene && (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, bottom: 14, opacity: out.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <RIcons.sun size={14} color={S[100]} />
              <Text style={{ fontSize: 12, lineHeight: 18, color: S[100] }}>이 사람의 한 장면</Text>
            </View>
            <Text numberOfLines={2} style={{ marginTop: 4, fontSize: 14, lineHeight: 22, fontWeight: '500', color: '#fff' }}>{p.scene}</Text>
          </Animated.View>
        )}
        {/* 열기 전 — 가운데 '인연 열어보기' 알약(누를 수 있다는 표시, 카드 어디를 눌러도 열린다) */}
        {veil && (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: CARD_H * 0.44 - 18, alignItems: 'center', opacity: out.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>
            <View style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', justifyContent: 'center' }}>
              <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#fff' }}>인연 열어보기</Text>
            </View>
          </Animated.View>
        )}
        {!p.opened && <Chip p={p} />}
        {marks && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: lines[1] }]}><Marks p={p} /></Animated.View>}
        {/* 연 뒤 글 — 이름 줄 · 사는 곳이 차례로 떠오른다 */}
        {p.opened && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, bottom: 14 }}>
            <Animated.View style={rise(lines[0])}><MiniChip p={p} /></Animated.View>
            <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, rise(lines[0])]}>
              <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 19, lineHeight: 26, fontWeight: '600', color: '#fff' }}>{p.name}</Text>
              {p.verified && <CertBadge size={20} hi={p.hiCert} onPhoto />}
            </Animated.View>
            {(p.age != null || !!p.region) && <Animated.Text numberOfLines={1} style={[{ fontSize: 12, lineHeight: 18, color: 'rgba(255,255,255,0.88)' }, rise(lines[1])]}>{[p.age != null ? `${p.age}세` : '', p.region ?? ''].filter(Boolean).join(' · ')}</Animated.Text>}
          </View>
        )}
      </Pressable>
    </View>
  );
}

function PendingGridCard({ c, w }: { c: PendingCard; w: number }) {
  return (
    <View style={{ width: w }}>
      <View accessible accessibilityLabel={`${c.hour}시 공개 예정, ${c.hoursLeft}시간 뒤`} style={{ height: CARD_H, borderRadius: 20, overflow: 'hidden', backgroundColor: N[700] }}>
        {!!c.photo && <ProfilePhoto src={c.photo} width={w} height={CARD_H} radius={0} blur={16} scale={1.25} thumbWidth={240} />}
        <LinearGradient pointerEvents="none" colors={[DEEP(0.24), DEEP(0.68), DEEP(0.82)]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
        <Text style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 20, lineHeight: 26, fontWeight: '700', color: 'rgba(255,255,255,0.88)', fontVariant: ['tabular-nums'] }}>{c.hour}:00</Text>
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: 0.4, color: '#fff' }}>공개 예정</Text>
          <View style={{ marginTop: 8, paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.22)' }}>
            <Text style={{ fontSize: 12, lineHeight: 20, color: '#fff' }}>{c.hoursLeft}시간 뒤에 만나요</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// 더 볼 수 없게 된 자리(탈퇴 · 쉬어 가기 등, 0190) — '다시 소개받기'로 그 자리만 새 사람으로
function GoneGridCard({ g, w, busy, onReplace }: { g: GoneCard; w: number; busy: boolean; onReplace: (slot: number) => void }) {
  return (
    <View style={{ width: w }}>
      <View style={{ height: CARD_H, borderRadius: 20, backgroundColor: N[50], alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 }}>
        <Text style={{ fontSize: 15, lineHeight: 22, fontWeight: '600', color: colors.text, textAlign: 'center' }}>더 볼 수 없는 인연이에요</Text>
        <Text style={{ marginTop: 4, fontSize: 13, lineHeight: 20, color: N[600], textAlign: 'center' }}>이 자리에 새 인연을{'\n'}소개받을 수 있어요</Text>
      </View>
      <View style={{ marginTop: 10 }}>
        <Button label="다시 소개받기" variant="secondary" block loading={busy} onPress={() => onReplace(g.slot)} style={{ height: 46, borderRadius: 12 }} textStyle={{ fontSize: 15 }} />
      </View>
    </View>
  );
}

type Group = { hour: number | null; label: string; people: DiscoveryPerson[]; pending: PendingCard[]; gone: GoneCard[] };

export function TodaySection({ people, pending, gone = [], onReplaceGone, replacing, width, more, onReveal, onProfile, onLetter, header }: {
  people: DiscoveryPerson[]; pending: PendingCard[]; width: number;
  gone?: GoneCard[]; onReplaceGone?: (slot: number) => void; replacing?: number | null;
  more?: { count: number; done: boolean; busy: boolean; onMore: () => void };
  onReveal: (id: string) => boolean; onProfile: (id: string) => void; onLetter: (letterId: string) => void;
  header?: React.ReactNode;
}) {
  const cardW = Math.floor((width - 40 - 12) / 2);
  const yday = kstHour() < 12 ? '어제 ' : '';
  // 시간대별로 묶는다 — 밸런스로 소개받은 사람은 여기 넣지 않고(밸런스 카드 아래 BalanceIntroCard), 추가로 받은 사람은 맨 뒤 묶음
  const groups: Group[] = [];
  const byHour = new Map<number, Group>();
  for (const h of [12, 15, 18, 21]) {
    const g: Group = { hour: h, label: `${h}시`, people: [], pending: [], gone: [] };
    byHour.set(h, g);
  }
  const extras = people.filter((p) => p.hour == null && p.extra !== 'balance');
  for (const p of people) if (p.hour != null) byHour.get(p.hour)?.people.push(p);
  for (const c of pending) byHour.get(c.hour)?.pending.push(c);
  for (const c of gone) byHour.get(c.hour)?.gone.push(c);
  for (const h of [12, 15, 18, 21]) { const g = byHour.get(h)!; if (g.people.length || g.pending.length || g.gone.length) groups.push(g); }
  if (extras.length) groups.push({ hour: null, label: '', people: extras, pending: [], gone: [] });

  return (
    <Section first>
      {header}
      <SectionHead title="오늘의 인연" big />
      <Sub>매일 12시 · 15시 · 18시 · 21시, 두 명씩</Sub>
      {groups.map((g, gi) => (
        <View key={gi}>
          <Text style={{ marginTop: 22, fontSize: 15, lineHeight: 22, color: colors.text }}>
            {g.hour == null ? '새로 도착한 인연' : (
              <>
                {g.people.length || g.gone.length ? yday : ''}<Text style={{ fontWeight: '700', color: N[900], letterSpacing: 0.4 }}>{g.label}</Text>
                {g.people.length || g.gone.length ? '에 도착한 인연' : '에 도착할 인연'}
              </>
            )}
          </Text>
          <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 18 }}>
            {g.people.map((p) => <PersonGridCard key={p.id} p={p} w={cardW} onReveal={onReveal} onProfile={onProfile} />)}
            {g.gone.map((c) => <GoneGridCard key={`g${c.slot}`} g={c} w={cardW} busy={replacing === c.slot} onReplace={(s) => onReplaceGone?.(s)} />)}
            {g.pending.map((c, i) => <PendingGridCard key={`p${i}`} c={c} w={cardW} />)}
          </View>
        </View>
      ))}
      {!!more && (
        <Pressable
          onPress={more.onMore}
          disabled={more.done || more.busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: more.done }}
          style={{ marginTop: 20, height: 52, borderRadius: 12, backgroundColor: more.done ? N[100] : S[100], alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontSize: 15, fontWeight: '600', color: more.done ? MUTE : S[700] }}>{more.done ? '오늘은 모두 소개받았어요' : `${more.count}명 더 소개받기`}</Text>
        </Pressable>
      )}
    </Section>
  );
}
