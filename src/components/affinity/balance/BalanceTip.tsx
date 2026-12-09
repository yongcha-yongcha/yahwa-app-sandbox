// 오늘의 밸런스 알림 말풍선(시안 design-mockups/balance-notice-1202 D) — 인연 홈이 1번 인연부터 열려 왼쪽 밸런스 카드를 모르는 사람에게
// 왼쪽에 살짝 보이는 밸런스 카드를 가리킨다. 띄울지는 부모가 정한다(한 번도 답하지 않은 사람 · 오늘 아직 안 고름 · 밸런스 칸이 아닐 때).
// [다음에] · [해 볼게요] · 좌우로 넘기기 · 카드 누르기 — 무엇이든 하면 닫힌다(오늘 이 실행 동안).
// 해시태그 안내(12-03)도 이 말풍선을 쓴다 — icon · title · sub · goLabel을 바꾸고 꼬리는 뺀다(tail=false).
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ease, palette } from '../../../tokens';
import { NATIVE, reduceMotion } from '../../../ui';
import { keepAll } from '../ui';

const HEART = require('../../../../assets/balance/heart-7-c3.png');
const BG = palette.neutral[900];
const SUB = 'rgba(255,255,255,0.78)';
const QUIET = 'rgba(255,255,255,0.7)';

export function BalanceTip({ top, maxWidth, onLater, onGo, icon, title = '왼쪽에 오늘의 밸런스가 있어요', sub = '둘 중 하나만 고르면, 같은 쪽을 고른 한 사람을 소개해 드려요.', goLabel = '해 볼게요', tail = true }: {
  top: number;            // 카드 줄 위에서 말풍선 위쪽까지
  maxWidth: number;
  onLater: () => void;
  onGo: () => void;
  icon?: React.ReactNode; // 없으면 밸런스 하트
  title?: string;
  sub?: string;
  goLabel?: string;
  tail?: boolean;         // 왼쪽 꼬리(밸런스 카드를 가리킴)
}) {
  const v = useRef(new Animated.Value(reduceMotion() ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion()) return;
    // 홈이 자리 잡은 뒤 0.6초 뒤에 떠오른다
    const a = Animated.timing(v, { toValue: 1, duration: 320, delay: 600, easing: ease.out, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [v]);

  return (
    <Animated.View
      accessibilityRole="alert"
      style={{
        position: 'absolute', left: 14, top, zIndex: 5, width: Math.min(260, maxWidth),
        opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
      }}
    >
      {/* 왼쪽 꼬리 — 왼쪽 끝에 보이는 밸런스 카드를 가리킨다 */}
      {tail && <View style={{ position: 'absolute', left: -6, top: 24, width: 14, height: 14, borderRadius: 3, backgroundColor: BG, transform: [{ rotate: '45deg' }] }} />}
      <View style={{ paddingTop: 14, paddingBottom: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: BG, shadowColor: BG, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 8 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          {icon ?? <Image source={HEART} style={{ width: 40, height: 40, marginTop: -2 }} contentFit="contain" accessible={false} />}
          <View style={{ flex: 1 }}>
            <Text style={[keepAll, { fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#fff' }]}>{title}</Text>
            <Text style={[keepAll, { marginTop: 2, fontSize: 12.5, lineHeight: 18, color: SUB }]}>{sub}</Text>
          </View>
        </View>
        <View style={{ marginTop: 10, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
          <Pressable onPress={onLater} hitSlop={6} accessibilityRole="button" style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center' }}>
            <Text style={{ fontSize: 12.5, fontWeight: '600', color: QUIET }}>다음에</Text>
          </Pressable>
          <Pressable onPress={onGo} hitSlop={6} accessibilityRole="button" style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center', backgroundColor: '#fff' }}>
            <Text style={{ fontSize: 12.5, fontWeight: '600', color: BG }}>{goLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
