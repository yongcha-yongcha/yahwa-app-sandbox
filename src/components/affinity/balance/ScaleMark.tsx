// 오늘의 밸런스 칩의 기울어진 저울 — 고른 쪽으로 기울고 그쪽 접시가 채워진다(A 민트 · B 라벤더)
import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { BAL_A, BAL_B, type BalanceSide } from './content';

// color를 주면 선 · 접시를 모두 그 색으로(색 바탕 칩 위, 12-11)
export function ScaleMark({ side, size = 16, color }: { side: BalanceSide; size?: number; color?: string }) {
  const a = side === 'a';
  const r = a ? -14 : 14;
  const dy = 1.21;
  const line = color ?? '#39444D', ca = color ?? BAL_A, cb = color ?? BAL_B;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M8 2.5v11M5 13.5h6" stroke={line} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      <Path d="M2.5 5h11" stroke={line} strokeWidth={1.5} strokeLinecap="round" transform={`rotate(${r} 8 5)`} fill="none" />
      <Path d="M1.2 9.2 3 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" transform={`translate(.15 ${a ? dy : -dy})`} fill={a ? ca : 'none'} stroke={ca} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M11.2 9.2 13 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" transform={`translate(-.15 ${a ? -dy : dy})`} fill={a ? 'none' : cb} stroke={cb} strokeWidth={1.4} strokeLinejoin="round" />
    </Svg>
  );
}
