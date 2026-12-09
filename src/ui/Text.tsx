// 야화 UI 킷 — 글자 도우미. 프리셋 값은 tokens.type(spec-shell §1.4).
// <T v="tabTitle">마음함</T> · <T v="body2" color={colors.sub}>…</T>.
import React from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { type } from '../tokens';

export type TypeName = keyof typeof type;
// 한글은 낱말 단위로 줄을 바꾼다(시안 word-break: keep-all)
// 큰 제목 프리셋(예전 명조) — 화면 읽기에 제목으로 알린다
const HEADER = new Set<TypeName>(['display1', 'display2', 'title1', 'title2', 'title3', 'title4', 'tabTitle', 'stepTitle', 'stepTitleM', 'stepTitleS', 'sheetTitleSerif', 'quote']);
const KEEP_ALL = (Platform.OS === 'web' ? { wordBreak: 'keep-all' } : null) as TextStyle | null;

export function T({ v = 'body2', color, center, style, ...rest }: TextProps & { v?: TypeName; color?: string; center?: boolean }) {
  return (
    <Text
      lineBreakStrategyIOS="hangul-word"
      accessibilityRole={HEADER.has(v) && !rest.accessibilityRole ? 'header' : rest.accessibilityRole}
      {...rest}
      style={[type[v], KEEP_ALL, color ? { color } : null, center ? { textAlign: 'center' } : null, style]}
    />
  );
}
