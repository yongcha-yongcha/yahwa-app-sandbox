// 오늘의 밸런스 카드(앱 iOS · Android) — 웹 카드(BalanceCard.tsx)와 같은 모양 · 같은 props. 시안 design-mockups/balance-clean-1201
// 정한 조합: 표지 T1 · 7 정면(민트 · 라벤더 카드) / 뒷면 배경 물들기 · 민트 · 라벤더 · 마름모 VS · 같은 쪽 얼굴.
// 카드 실제 크기 그대로 그리고 내용은 가로 가운데에 놓는다. 늘리면(scale > 1) 글자가 흐려지므로 폭이 330보다 좁을 때만 줄인다.
// 같은 이유로 글자가 있는 고르기 카드는 확대 · 축소하지 않는다(고른 쪽은 떠오르기만, 안 고른 쪽은 옅어지기만).
// 뒷면 내용(높이 489)은 카드 세로 가운데.
// 움직임은 RN Animated(transform · opacity → 네이티브 드라이버). '동작 줄이기'면 흔들림 · 떠오름 · 출렁임 없이 바로 바뀐다.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { NATIVE, reduceMotion } from '../../../ui';
import { BAL_A, BAL_B, BAL_COLORS, type BalanceQuestion, type BalanceSide } from './content';

const BASE_W = 330;
const STAGE_H = 489;
const HEART = require('../../../../assets/balance/heart-7-c3.png');
const OUT = Easing.bezier(0.23, 1, 0.32, 1);
const IO = Easing.bezier(0.77, 0, 0.175, 1);
const SINE = Easing.inOut(Easing.ease);
const N = { n100: '#E3E7EA', n500: '#818C94', n600: '#69757E', n700: '#505C65', n800: '#39444D', n900: '#273037' };
const SIDES: BalanceSide[] = ['a', 'b'];
const run = (v: Animated.Value, toValue: number, duration: number, easing = OUT, delay = 0) =>
  Animated.timing(v, { toValue, duration, easing, delay, useNativeDriver: NATIVE });

// 고르기 전 흔들림(3.6초 한 바퀴) — B는 반 바퀴 늦게
const WIG_IN = [0, 0.06, 0.14, 0.22, 0.3, 0.38, 0.46, 1];
const WIG_OUT = [0, -5, 4, -2.5, 1.2, 0, 0, 0];
const WIG_IN_B = [0, 0.5, 0.56, 0.64, 0.72, 0.8, 0.88, 1];
const WIG_OUT_B = [0, 0, -5, 4, -2.5, 1.2, 0, 0];

// 저울 — 고른 쪽으로 기울고 그쪽 접시가 채워진다
function ScaleIcon({ pick = '', size = 16 }: { pick?: BalanceSide | ''; size?: number }) {
  const t = pick === 'a' ? 'rotate(-14 8 5)' : pick === 'b' ? 'rotate(14 8 5)' : undefined;
  const da = pick === 'a' ? 'translate(.15 1.21)' : pick === 'b' ? 'translate(.15 -1.21)' : undefined;
  const db = pick === 'a' ? 'translate(-.15 -1.21)' : pick === 'b' ? 'translate(-.15 1.21)' : undefined;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M8 2.5v11M5 13.5h6" stroke={N.n800} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      <Path d="M2.5 5h11" stroke={N.n800} strokeWidth={1.5} strokeLinecap="round" fill="none" transform={t} />
      <Path d="M1.2 9.2 3 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" fill={pick === 'a' ? BAL_A : 'none'} stroke={BAL_A} strokeWidth={1.4} strokeLinejoin="round" transform={da} />
      <Path d="M11.2 9.2 13 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" fill={pick === 'b' ? BAL_B : 'none'} stroke={BAL_B} strokeWidth={1.4} strokeLinejoin="round" transform={db} />
    </Svg>
  );
}

// 표지 빛살 — 가운데(165, 268)에서 7도짜리 살이 18도마다, 바깥으로 갈수록 옅어진다
const RAYS = Array.from({ length: 20 }, (_, i) => {
  const a0 = (i * 18 * Math.PI) / 180, a1 = ((i * 18 + 7) * Math.PI) / 180, r = 280;
  return `M280 280L${280 + r * Math.sin(a0)} ${280 - r * Math.cos(a0)}L${280 + r * Math.sin(a1)} ${280 - r * Math.cos(a1)}Z`;
}).join('');

function Cover({ date, W, H0 }: { date: string; W: number; H0: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion()) return;
    const l = Animated.loop(Animated.sequence([run(bob, 1, 1600, SINE), run(bob, 0, 1600, SINE)]));
    l.start();
    return () => l.stop();
  }, [bob]);
  return (
    <View style={{ width: W, height: H0, backgroundColor: '#F6E9EC' }}>
      <Svg width={560} height={560} viewBox="0 0 560 560" style={{ position: 'absolute', left: W / 2 - 280, top: 268 - 280 }}>
        <Defs>
          <RadialGradient id="rayFade" cx="280" cy="280" r="280" gradientUnits="userSpaceOnUse">
            <Stop offset="0.3" stopColor="#fff" stopOpacity={0.55} />
            <Stop offset="0.72" stopColor="#fff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Path d={RAYS} fill="url(#rayFade)" />
      </Svg>
      <Svg width={W + 80} height={120} viewBox="0 0 410 120" preserveAspectRatio="none" style={{ position: 'absolute', left: -40, top: 230 }}>
        <Path d="M0 70C70 20 130 110 205 62S340 10 410 60" fill="none" stroke="#E4DDF2" strokeWidth={26} strokeLinecap="round" opacity={0.9} />
      </Svg>
      <View style={[s.row, { top: 22 }]}>
        <View style={s.tag}><ScaleIcon /><Text style={s.tagT}>둘 중 하나만 골라요</Text></View>
      </View>
      <Text style={s.ttl}>오늘의 밸런스</Text>
      <Text style={s.sub}>하루 한 판 · 같은 쪽을 고른 한 사람을 소개해요</Text>
      <View style={{ position: 'absolute', left: W / 2 - 145, top: 150, width: 290, height: 250 }}>
        {/* 바닥 그림자 — 120×14 타원(원을 세로로 눌러 만든다) */}
        <Animated.View style={{ position: 'absolute', left: 85, top: 183, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(57,68,77,.14)',
          opacity: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }), transform: [{ scaleX: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 0.78] }) }, { scaleY: 14 / 120 }] }} />
        <Animated.View style={{ position: 'absolute', left: 10, top: -14, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }}>
          <Image source={HEART} style={{ width: 270, height: 270 }} contentFit="contain" accessibilityLabel="양손에 A · B 카드를 든 하트 캐릭터" />
        </Animated.View>
      </View>
      <View style={[s.row, { bottom: 22 }]}>
        <View style={s.foot}><View style={s.dot} /><Text style={s.footT}>{date} 질문이 도착했어요</Text></View>
      </View>
    </View>
  );
}

export function BalanceCard({ w, h, q, opened, pick, date, faces, onPress, onPick }: {
  w: number; h: number;
  q: BalanceQuestion;              // 오늘의 질문
  opened: boolean;                 // 표지를 열었는지(뒤집힌 상태)
  pick: BalanceSide | '';          // 오늘 고른 답
  date: string;                    // '11월 28일'
  faces: string[];                 // 같은 쪽을 고른 사람들 사진(흐리게) — 가운데가 소개받은 사람. 비었으면 아직 찾는 중
  onPress: () => void;             // 카드 아무 데나 누름(옆 카드면 넘어오기 · 표지면 열기)
  onPick: (side: BalanceSide) => void;
}) {
  const k = Math.min(1, w / BASE_W);   // 330보다 좁을 때만 줄인다(늘리지 않는다)
  const W = w / k;
  const H0 = h / k;
  const box = { position: 'absolute' as const, width: W, height: H0, left: (w - W) / 2, top: (h - H0) / 2, transform: k < 1 ? [{ scale: k }] : [] };
  const [two, setTwo] = useState(false);
  const V = () => new Animated.Value(0);
  const a = useRef({
    flip: new Animated.Value(opened ? 1 : 0),
    wig: V(), amp: new Animated.Value(1), lift: V(), bob: V(), dim: V(), hide: V(), tint: V(), res: V(), one: V(),
    rise: [V(), V(), V(), V(), V()], wave: [V(), V(), V(), V(), V()],
  }).current;
  const facesRef = useRef(faces);
  facesRef.current = faces;
  // 두 줄 질문 — 26px로 쟀을 때 두 줄이면 24px로 줄인다(줄인 뒤 다시 재지 않는다). 질문이 바뀌면 다시
  useEffect(() => setTwo(false), [q.text]);

  // 뒤집기 — 처음부터 열려 있으면 움직임 없이
  useEffect(() => { run(a.flip, opened ? 1 : 0, reduceMotion() ? 0 : 640, IO).start(); }, [opened, a]);

  // 흔들림 — 고르기 전에만. 고르면 흔들리던 각도에서 0도로 부드럽게(amp → 0)
  const wigLoop = useRef<Animated.CompositeAnimation | null>(null);
  const startWiggle = () => {
    if (wigLoop.current || reduceMotion()) return;
    a.wig.setValue(0);
    wigLoop.current = Animated.loop(Animated.timing(a.wig, { toValue: 1, duration: 3600, easing: Easing.linear, useNativeDriver: NATIVE }));
    wigLoop.current.start();
  };
  const stopWiggle = () => { wigLoop.current?.stop(); wigLoop.current = null; };
  useEffect(() => () => stopWiggle(), []);  // eslint-disable-line react-hooks/exhaustive-deps

  // 이 카드가 보이는 동안 고르면 움직임과 함께, 이미 고른 채로 그려지면 끝난 모습 그대로
  const sawUnpicked = useRef(!pick);
  useEffect(() => {
    const loops: Animated.CompositeAnimation[] = [];
    const waves: Animated.CompositeAnimation[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const reduce = reduceMotion();
    const all = [a.lift, a.bob, a.dim, a.hide, a.tint, a.res, a.one, ...a.rise, ...a.wave];
    if (!pick) {
      sawUnpicked.current = true;
      all.forEach((v) => v.setValue(0));
      a.amp.setValue(1);
      startWiggle();
      return;
    }
    const bobLoop = () => {
      if (reduce) return;
      const l = Animated.loop(Animated.sequence([run(a.bob, 1, 1600, SINE), run(a.bob, 0, 1600, SINE)]));
      loops.push(l); l.start();
    };
    const hasFaces = () => facesRef.current.length > 0;
    if (!sawUnpicked.current || reduce) {
      stopWiggle();
      a.amp.setValue(0);
      [a.lift, a.dim, a.hide, a.tint, a.res, ...a.rise].forEach((v) => v.setValue(1));
      a.wave.forEach((v) => v.setValue(0));
      a.one.setValue(0);
      if (!sawUnpicked.current) a.one.setValue(hasFaces() ? 1 : 0);
      else timers.push(setTimeout(() => { if (hasFaces()) a.one.setValue(1); }, 300));
      bobLoop();
    } else {
      run(a.amp, 0, 320).start(() => stopWiggle());
      run(a.lift, 1, 700).start(({ finished }) => { if (finished) bobLoop(); });
      run(a.dim, 1, 300).start();
      run(a.hide, 1, 200).start();
      run(a.tint, 1, 900).start();
      run(a.res, 1, 300, OUT, 650).start();
      a.rise.forEach((v, i) => run(v, 1, 360, OUT, 750 + i * 70).start());
      // 다 올라오면 로딩 점처럼 왼쪽부터 차례로 출렁인다(1초 한 바퀴: 22%에 -7, 50%에 제자리)
      a.wave.forEach((v, i) => timers.push(setTimeout(() => {
        const l = Animated.loop(Animated.sequence([run(v, 1, 220, SINE), run(v, 0, 280, SINE), Animated.delay(500)]));
        waves.push(l); l.start();
      }, 1100 + i * 110)));
      // 그중 한 명 — 출렁임을 제자리로 멈추고 가운데 얼굴을 콕 집는다
      timers.push(setTimeout(() => {
        if (!hasFaces()) return;
        waves.forEach((l) => l.stop());
        a.wave.forEach((v) => run(v, 0, 260).start());
        run(a.one, 1, 280).start();
      }, 2600));
    }
    return () => { timers.forEach(clearTimeout); [...loops, ...waves].forEach((l) => l.stop()); };
  }, [pick]);  // eslint-disable-line react-hooks/exhaustive-deps

  const p = pick;
  const C = p ? BAL_COLORS[p] : BAL_COLORS.a;
  const st = (H0 - STAGE_H) / 2;      // 뒷면 내용 판의 위치
  const T = two
    ? { lbl: 18, qq: 40, opt: 130, optH: 184, vs: 222, hint: 346, res: 350, lift: -12, bob: -6 }
    : { lbl: 22, qq: 48, opt: 114, optH: 196, vs: 212, hint: 338, res: 342, lift: -18, bob: -9 };
  const lin = (v: Animated.Value, from: number, to: number) => v.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const flipFront = a.flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const flipBack = a.flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const card = (side: BalanceSide) => {
    const mine = p === side, other = !!p && p !== side, col = BAL_COLORS[side];
    const deg = Animated.multiply(a.wig.interpolate({ inputRange: side === 'a' ? WIG_IN : WIG_IN_B, outputRange: side === 'a' ? WIG_OUT : WIG_OUT_B }), a.amp)
      .interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] });
    return (
      <Animated.View key={side} style={{ position: 'absolute', top: T.opt, left: W / 2 + (side === 'a' ? -143 : 5), width: 138, height: T.optH, zIndex: 2,
        transformOrigin: '50% 88%', transform: [{ rotate: deg }] }}>
        {mine && (
          <Animated.View style={{ position: 'absolute', left: 13, bottom: -18, opacity: Animated.multiply(a.lift, lin(a.bob, 1, 0.55)),
            transform: [{ scaleX: lin(a.bob, 0.86, 0.7) }] }}>
            {/* 납작한 타원 그림자 — 원 그라데이션을 세로로 눌러 가장자리가 흐려지게 */}
            <Svg width={112} height={14} viewBox="0 0 112 112" preserveAspectRatio="none">
              <Defs><RadialGradient id={`shd${side}`} cx="56" cy="56" r="56" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={N.n900} stopOpacity={0.22} /><Stop offset="1" stopColor={N.n900} stopOpacity={0} />
              </RadialGradient></Defs>
              <Ellipse cx={56} cy={56} rx={56} ry={56} fill={`url(#shd${side})`} />
            </Svg>
          </Animated.View>
        )}
        <Animated.View style={{ flex: 1, transform: mine ? [{ translateY: Animated.add(lin(a.lift, 0, T.lift), lin(a.bob, 0, T.bob)) }] : [] }}>
          <Pressable
            onPress={() => (opened && !pick ? onPick(side) : onPress())}
            accessibilityRole="button" accessibilityLabel={`${q[side].label} 고르기`}
            style={({ pressed }) => [{ flex: 1 }, pressed && opened && !pick && { transform: [{ scale: 0.96 }] }]}>
            <Animated.View style={[s.pk, other && { opacity: lin(a.dim, 1, 0.4) }]}>
              <View style={[s.mk, { backgroundColor: mine ? col[4] : col[0] }]}>
                <Text style={[s.mkT, { color: mine ? '#fff' : col[5] }]}>{side.toUpperCase()}</Text>
              </View>
              <Text style={s.ans} numberOfLines={1} adjustsFontSizeToFit>{q[side].label}</Text>
              <Text style={s.sub2} numberOfLines={1}>{q[side].sub}</Text>
            </Animated.View>
          </Pressable>
        </Animated.View>
      </Animated.View>
    );
  };

  const shown = faces.slice(0, 5);
  return (
    <Pressable onPress={onPress} style={{ width: w, height: h, borderRadius: 22, overflow: 'hidden' }}>
      {/* 앞 — 표지 */}
      <Animated.View pointerEvents={opened ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden', transform: [{ perspective: 1400 }, { rotateY: flipFront }] }]}>
        <View style={box}>
          <Cover date={date} W={W} H0={H0} />
        </View>
      </Animated.View>
      {/* 뒤 — 오늘의 질문 */}
      <Animated.View pointerEvents={opened ? 'box-none' : 'none'} style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden', transform: [{ perspective: 1400 }, { rotateY: flipBack }] }]}>
        <View pointerEvents="box-none" style={box}>
          <LinearGradient colors={['#F1F4F6', '#E9EEF1']} style={StyleSheet.absoluteFill} />
          {/* 배경 물들기 — 고른 쪽부터 그 색으로 은은하게 */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: a.tint }]}>
            {!!p && (
              <Svg width={W} height={H0}>
                <Defs>
                  <RadialGradient id="tint" gradientUnits="userSpaceOnUse" cx={W * (p === 'a' ? 0.26 : 0.74)} cy={H0 * 0.44} r={Math.max(W * 1.1, H0 * 0.75)}>
                    <Stop offset="0" stopColor={C[1]} stopOpacity={0.95} />
                    <Stop offset="0.45" stopColor={C[0]} stopOpacity={0.45} />
                    <Stop offset="0.75" stopColor={C[0]} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Rect x={0} y={0} width={W} height={H0} fill="url(#tint)" />
              </Svg>
            )}
          </Animated.View>
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: st, height: STAGE_H }}>
            <View style={[s.row, { top: T.lbl, gap: 6 }]}>
              <ScaleIcon /><Text style={s.lbl}>오늘의 밸런스 · {date}</Text>
            </View>
            <Text style={[s.qq, { top: T.qq }, two && s.qq2]} onTextLayout={(e) => { if (!two && e.nativeEvent.lines.length > 1) setTwo(true); }}>{q.text}</Text>
            {SIDES.map(card)}
            {/* VS — 마름모(45도 돌린 진한 둥근 사각 + 흰 테두리), 글자는 똑바로 놓고 그 자리에서 기울인다 */}
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 - 20, top: T.vs - 20, width: 40, height: 40, zIndex: 3, alignItems: 'center', justifyContent: 'center',
              opacity: lin(a.hide, 1, 0), transform: [{ scale: lin(a.hide, 1, 0.8) }] }}>
              <View style={s.vsRing} />
              <View style={s.vsBox} />
              <Text style={s.vsT}>VS</Text>
            </Animated.View>
            <Animated.Text style={[s.hint, { top: T.hint, opacity: lin(a.hide, 1, 0) }]}>마음이 가는 쪽을 눌러요</Animated.Text>
            {/* 같은 쪽 얼굴 — 흐린 얼굴이 출렁이다 가운데 한 명을 콕 집는다. 아직 없으면 찾는 중 한 줄 */}
            {!!p && (
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 24, right: 24, top: T.res, zIndex: 3, opacity: a.res, transform: [{ translateY: lin(a.res, 8, 0) }] }}>
                {shown.length > 0 ? (
                  <>
                    <View style={s.faces}>
                      {shown.map((src, i) => {
                        const mid = i === 2;
                        return (
                          <Animated.View key={i} style={{ marginLeft: i ? -9 : 0, zIndex: mid ? 2 : 1,
                            transform: [{ translateY: lin(a.wave[i], 0, -7) }] }}>
                            <Animated.View style={{ width: 34, height: 34,
                              opacity: mid ? a.rise[i] : Animated.multiply(a.rise[i], lin(a.one, 1, 0.45)),
                              transform: [{ translateY: lin(a.rise[i], 8, 0) }, { scale: mid ? lin(a.one, 1, 1.18) : 1 }] }}>
                              {mid && <Animated.View style={[s.ring, { top: -4.5, left: -4.5, right: -4.5, bottom: -4.5, borderRadius: 21.5, backgroundColor: C[4], opacity: a.one }]} />}
                              <View style={[s.ring, { top: -2.5, left: -2.5, right: -2.5, bottom: -2.5, borderRadius: 19.5, backgroundColor: '#F0F3F5' }]} />
                              <View style={s.face}>
                                <Image source={{ uri: src }} blurRadius={4} contentFit="cover" style={{ width: 34, height: 34, transform: [{ scale: 1.25 }] }} />
                              </View>
                            </Animated.View>
                          </Animated.View>
                        );
                      })}
                    </View>
                    <View style={{ height: 20 }}>
                      <Animated.Text style={[s.ln, s.abs, { opacity: lin(a.one, 1, 0), transform: [{ translateY: lin(a.one, 0, -6) }] }]}>
                        나랑 같은 쪽을 고른 사람이 <Text style={{ fontWeight: '800', color: C[5] }}>여럿</Text> 있어요
                      </Animated.Text>
                      <Animated.Text style={[s.ln, s.abs, { opacity: a.one, transform: [{ translateY: lin(a.one, 6, 0) }] }]}>
                        그중 <Text style={{ fontWeight: '800', color: C[5] }}>한 명</Text>을 소개할게요
                      </Animated.Text>
                    </View>
                  </>
                ) : (
                  <Text style={s.ln}>같은 쪽 사람을 찾고 있어요</Text>
                )}
              </Animated.View>
            )}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1.5, borderColor: N.n800 },
  tagT: { fontSize: 12, lineHeight: 14, fontWeight: '700', color: N.n800 },
  ttl: { position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', fontSize: 40, lineHeight: 48, fontWeight: '800', letterSpacing: -1.8, color: N.n800 },
  sub: { position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 13, lineHeight: 18, fontWeight: '800', letterSpacing: 0.2, color: N.n800 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 14, borderRadius: 15, backgroundColor: 'rgba(255,255,255,.8)' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#B26073' },
  footT: { fontSize: 12, lineHeight: 14, fontWeight: '600', color: N.n700 },
  lbl: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: N.n600 },
  qq: { position: 'absolute', left: 20, right: 20, textAlign: 'center', fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -1, color: N.n900, zIndex: 3 },
  qq2: { fontSize: 24, lineHeight: 30, letterSpacing: -0.8 },
  pk: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: N.n100,
    shadowColor: N.n900, shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
  mk: { width: 40, height: 40, borderRadius: 20, marginBottom: 14, alignItems: 'center', justifyContent: 'center' },
  mkT: { fontSize: 18, lineHeight: 22, fontWeight: '800' },
  ans: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -1, color: N.n900, paddingHorizontal: 8 },
  sub2: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: N.n600 },
  vsRing: { position: 'absolute', width: 40, height: 40, borderRadius: 11, backgroundColor: '#fff', transform: [{ rotate: '45deg' }],
    shadowColor: N.n900, shadowOpacity: 0.25, shadowRadius: 7, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  vsBox: { position: 'absolute', width: 34, height: 34, borderRadius: 9, backgroundColor: N.n900, transform: [{ rotate: '45deg' }] },
  vsT: { fontSize: 15, lineHeight: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.5, paddingLeft: 0.5, transform: [{ skewX: '-10deg' }] },
  hint: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 13, lineHeight: 18, fontWeight: '600', color: N.n500 },
  faces: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  ring: { position: 'absolute' },
  face: { width: 34, height: 34, borderRadius: 17, overflow: 'hidden', backgroundColor: '#CFD5DA' },
  ln: { textAlign: 'center', fontSize: 14, lineHeight: 20, fontWeight: '600', color: N.n700 },
  abs: { position: 'absolute', left: 0, right: 0 },
});
