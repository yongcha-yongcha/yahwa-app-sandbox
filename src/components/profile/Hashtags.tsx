// 나를 담은 해시태그(12-03) — 상대 프로필 묶음 · 고르기 화면
// 시안: design-mockups/hashtag-profile-1203 C안(상세 프로필) · 시연본 '나를 담은 해시태그'(고르기, spec-shell §4.11)
// 칩 36 · 모서리 18 · 좌우 14 · 14/500 · 연회색 바탕. 나와 일치(상세) · 고름(고르기)은 진한 회색 채움 + 흰 글자 600 + 체크 14
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, layout, palette } from '../../tokens';
import { Button, DockArea, T } from '../../ui';
import { previewActions } from '../../lib/previewStore';
import { MAX_TAGS, TAG_REC, isSameTag, openTagPicker, sameTags, tagGroups } from '../../lib/hashtags';

const N = palette.neutral;
const DARK = N[800];

function Check({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M3 7.4l2.6 2.6L11 4.4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// 칩 하나 — on: 진하게(체크), off: 5개를 다 골라 더 못 고르는 칩(흐리게)
export function TagChip({ tag, on, off, onPress }: { tag: string; on?: boolean; off?: boolean; onPress?: () => void }) {
  const body = (
    <View style={{ height: 36, paddingLeft: on ? 11 : 14, paddingRight: 14, borderRadius: 18, backgroundColor: on ? DARK : colors.bgSoft, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: off ? 0.4 : 1 }}>
      {on ? <Check /> : <Text style={{ fontSize: 14, lineHeight: 20, color: colors.mute }}>#</Text>}
      <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: on ? '600' : '500', color: on ? '#FFFFFF' : N[900] }}>{tag}</Text>
    </View>
  );
  if (!onPress) return <View accessibilityLabel={on ? `${tag}, 나와 일치하는 태그` : tag}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }} accessibilityLabel={tag}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      {body}
    </Pressable>
  );
}

// 상대 프로필 — '기본 정보' 다음. mine이 있으면(남의 프로필) 일치하는 태그를 진하게 + '일치하는 태그 N개'.
// mine이 빈 배열(나는 아직 안 고름)이면 아래에 '내 태그를 고르면 겹치는 태그를 볼 수 있어요 · 고르기'(시안 hashtag-nudge-1203 A)
export function ProfileHashtags({ tags, mine }: { tags: string[]; mine?: string[] | null }) {
  const set = useMemo(() => sameTags(mine), [mine]);
  const same = mine ? tags.filter((t) => isSameTag(set, t)).length : 0;
  return (
    <View>
      <Text accessibilityRole="header" style={{ marginTop: 40, fontSize: 13, lineHeight: 17, fontWeight: '600', color: colors.text }}>나를 담은 해시태그</Text>
      <View style={{ marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {tags.map((t) => <TagChip key={t} tag={t} on={!!mine && isSameTag(set, t)} />)}
      </View>
      {same > 0 && (
        <Text style={{ marginTop: 12, fontSize: 12, lineHeight: 16, color: colors.mute }}>
          <Text style={{ fontWeight: '600', color: DARK }}>일치하는 태그</Text> {same}개
        </Text>
      )}
      {Array.isArray(mine) && mine.length === 0 && <PickMineRow />}
    </View>
  );
}

function PickMineRow() {
  return (
    <Pressable onPress={openTagPicker} accessibilityRole="button" accessibilityLabel="내 해시태그 고르기 — 고르면 겹치는 태그를 볼 수 있어요"
      style={({ pressed }) => ({ marginTop: 14, paddingVertical: 12, paddingLeft: 14, paddingRight: 12, borderRadius: 14, backgroundColor: pressed ? colors.muted : colors.bgSoft, flexDirection: 'row', alignItems: 'center', gap: 10 })}>
      <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: DARK, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' }}>#</Text>
      </View>
      <Text style={{ flex: 1, fontSize: 13, lineHeight: 19, color: colors.textSecondary }}>
        <Text style={{ fontWeight: '600', color: N[900] }}>내 태그를 고르면</Text>{'\n'}겹치는 태그를 볼 수 있어요
      </Text>
      <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: DARK, justifyContent: 'center' }}>
        <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: '#FFFFFF' }}>고르기</Text>
      </View>
    </Pressable>
  );
}

// 프로필 수정 — 묶음 미리보기(고른 태그만, 없으면 안내 한 줄)
export function HashtagSummary({ tags }: { tags: string[] }) {
  if (!tags.length) return <Text style={{ fontSize: 13, lineHeight: 19.5, color: colors.sub }}>아직 고른 해시태그가 없어요.</Text>;
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{tags.map((t) => <TagChip key={t} tag={t} />)}</View>;
}

// ── 고르기 화면(시연본 §4.11) ─────────────────────────────────────────────
// 주제 아이콘(시연본 그래픽, 주제 순서와 같음)
const ICONS = ['M7 19Q7 11 12 11Q18 11 18 19M5 20Q12 18 20 20M12 3V6M4 7L6 9M20 7L18 9', 'M7 9Q12 4 17 9Q22 15 16 20Q9 23 5 16Q3 12 7 9M8 12h.1M16 12h.1M9 16Q12 19 15 16', 'M4 6Q12 4 20 7L20 16L13 17L7 21L7 17L4 16ZM8 10H16M8 13H13', 'M3 12L12 4L21 12M6 10V21H18V10M10 21V15H14V21', 'M5 9H16V16Q15 21 10 21Q5 20 5 16ZM16 10Q23 9 21 14Q20 17 16 16M8 6Q6 4 8 2M12 6Q14 4 12 2', 'M4 5Q8 3 12 6Q16 3 20 5V20Q16 18 12 21Q8 18 4 20ZM12 6V21', 'M5 8H20V21H4V8ZM9 8V4H15V8M8 9V20M16 9V20', 'M3 8H8L10 5H15L17 8H21V21H3ZM16 14A4 4 0 1 1 8 14A4 4 0 1 1 16 14'];
const FIRST = 10;

// doneLabel: 가입 단계에서 '태그 N개로 미리보기' · '건너뛰고 미리보기'(없으면 '완료')
export function HashtagPicker({ value, female, onChange, onDone, doneLabel }: { value: string[]; female: boolean; onChange: (v: string[]) => void; onDone: () => void; doneLabel?: string }) {
  const groups = useMemo<[string, string[]][]>(() => [['추천', TAG_REC], ...tagGroups(female)], [female]);
  const [cur, setCur] = useState(0);
  const [more, setMore] = useState(false);
  const picked = new Set(value);
  const full = value.length >= MAX_TAGS;
  const [title, tags] = groups[cur];
  const shown = more ? tags : tags.slice(0, FIRST);
  const toggle = (t: string) => {
    if (picked.has(t)) { onChange(value.filter((x) => x !== t)); return; }
    if (full) { previewActions.showToast(`${MAX_TAGS}개까지 고를 수 있어요. 하나를 빼고 골라 주세요`, 2200); return; }
    onChange([...value, t]);
  };
  return (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 13, paddingBottom: 24 }} stickyHeaderIndices={[1]}>
        <View style={{ paddingHorizontal: layout.gutter }}>
          <T v="stepTitleM">나를 담은 해시태그</T>
          <T v="intro" style={{ marginTop: 15 }}>나를 닮은 단어를 골라 주세요. 최대 {MAX_TAGS}개, 건너뛰어도 괜찮아요.</T>
        </View>
        {/* 주제 줄 — 위에 붙는다 */}
        <View style={{ backgroundColor: colors.bg, paddingTop: 14, paddingBottom: 12 }}>
          {/* 가로 스크롤은 밖을 잘라내니, 위로 튀어나온 배지 자리(6)를 안쪽 여백으로 둔다 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter - 4, paddingTop: 6 }} accessibilityRole="tablist">
            {groups.map(([name, list], i) => {
              const on = i === cur;
              const n = list.filter((t) => picked.has(t)).length;
              return (
                <Pressable key={name} onPress={() => { setCur(i); setMore(false); }} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${name}${n ? `, ${n}개 고름` : ''}`}
                  style={{ width: 68, alignItems: 'center' }}>
                  <View style={{ width: 46, height: 46, borderRadius: 17, borderWidth: 1.5, borderColor: on ? DARK : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: i === 0 ? N[900] : colors.bgSoft, alignItems: 'center', justifyContent: 'center' }}>
                      {i === 0
                        ? <Text style={{ fontSize: 18, lineHeight: 22, fontWeight: '600', color: '#FFFFFF' }}>#</Text>
                        : <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d={ICONS[i - 1]} stroke={N[700]} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
                    </View>
                    {n > 0 && (
                      <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: DARK, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: '600', color: '#FFFFFF', fontVariant: ['tabular-nums'] }}>{n}</Text>
                      </View>
                    )}
                  </View>
                  <Text numberOfLines={1} style={{ marginTop: 6, fontSize: 11, lineHeight: 15, fontWeight: on ? '600' : '400', color: on ? colors.text : colors.sub }}>{name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }} accessibilityLabel={`${title} 해시태그`}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {shown.map((t) => <TagChip key={t} tag={t} on={picked.has(t)} off={full && !picked.has(t)} onPress={() => toggle(t)} />)}
          </View>
          {!more && tags.length > FIRST && (
            <Pressable onPress={() => setMore(true)} accessibilityRole="button" style={({ pressed }) => ({ alignSelf: 'flex-start', marginTop: 12, height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: pressed ? colors.muted : colors.bgSoft, justifyContent: 'center' })}>
              <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.textSecondary }}>{tags.length - FIRST}개 더 보기</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
      <DockArea>
        <View style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text accessibilityLiveRegion="polite" style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
            {value.length ? <><Text style={{ fontWeight: '600', color: colors.text }}>{value.length}</Text> / {MAX_TAGS} 골랐어요</> : `${MAX_TAGS}개까지 고를 수 있어요`}
          </Text>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: MAX_TAGS }, (_, i) => <View key={i} style={{ width: 16, height: 4, borderRadius: 2, backgroundColor: i < value.length ? DARK : N[100] }} />)}
          </View>
        </View>
        <Button label={doneLabel ?? '완료'} size="dock" onPress={onDone} />
      </DockArea>
    </>
  );
}
