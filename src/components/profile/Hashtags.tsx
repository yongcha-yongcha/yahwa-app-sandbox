// 나를 담은 해시태그(12-03) — 상대 프로필 묶음 · 고르기 화면
// 시안: design-mockups/hashtag-profile-1203 C안(상세 프로필) · 시연본 '나를 담은 해시태그'(고르기, spec-shell §4.11)
// 칩 36 · 모서리 18 · 좌우 14 · 14/500 · 연회색 바탕. 나와 일치(상세) · 고름(고르기)은 진한 회색 채움 + 흰 글자 600 + 체크 14
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, layout, palette } from '../../tokens';
import { BottomSheet, Button, DockArea, Icon, T, reduceMotion } from '../../ui';
import { previewActions } from '../../lib/previewStore';
import { MIN_TAGS, TAG_REC, isSameTag, openTagPicker, sameTags, tagGroups, topicOfTag, useMaxTags, type TagTopic } from '../../lib/hashtags';
import { convoQuestion } from '../../lib/homeFeed';
import { CommonBadge } from '../affinity/feed/parts';

const N = palette.neutral;
const DARK = N[800];

function Check({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M3 7.4l2.6 2.6L11 4.4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// 칩 하나 — on: 진하게(체크), off: 10개를 다 골라 더 못 고르는 칩(흐리게)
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
// 이 사람과의 편지 — none: 아직 없음 · in: 받은 편지(답장 전) · out: 보낸 편지(답장 기다림) · declined: 보낸 편지가 거절됨 · connected: 연결됨
export type TagLetterState = 'none' | 'in' | 'out' | 'declined' | 'connected';
export type TagPerson = { id: string; nickname: string; extras: { q: string; a: string }[]; letter: TagLetterState; onLetter: (prefill: string) => void };
export function ProfileHashtags({ tags, mine, person }: { tags: string[]; mine?: string[] | null; person?: TagPerson }) {
  const set = useMemo(() => sameTags(mine), [mine]);
  const same = mine ? tags.filter((t) => isSameTag(set, t)).length : 0;
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View>
      <Text accessibilityRole="header" style={{ marginTop: 40, fontSize: 13, lineHeight: 17, fontWeight: '600', color: colors.text }}>나를 담은 해시태그</Text>
      <View style={{ marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {tags.map((t) => <TagChip key={t} tag={t} on={!!mine && isSameTag(set, t)} onPress={person ? () => setOpen(t) : undefined} />)}
      </View>
      {/* 남의 프로필 — 일치 줄 뒤에 누를 수 있다는 안내(12-18 확정 B안). 일치하는 태그가 없으면 안내만 */}
      {Array.isArray(mine) && (
        <Text style={{ marginTop: 12, fontSize: 12, lineHeight: 16, color: colors.sub }}>
          {same > 0 && <><Text style={{ fontWeight: '600', color: DARK }}>일치하는 태그</Text> {same}개 · </>}태그를 누르면 이야기를 볼 수 있어요
        </Text>
      )}
      {Array.isArray(mine) && mine.length === 0 && <PickMineRow />}
      {person && <TagSheet tag={open} same={!!open && isSameTag(set, open)} person={person} onClose={() => setOpen(null)} />}
    </View>
  );
}

const BTN: Record<TagLetterState, string> = { none: '이 질문으로 편지 쓰기', in: '이 질문으로 답장 쓰기', out: '보낸 편지 보기', declined: '보낸 편지 보기', connected: '연락처 보기' };
const STATE_TEXT: Record<Exclude<TagLetterState, 'none'>, (nick: string) => string> = {
  in: (n) => `${n} 님이 보낸 편지가 있어요. 답장에 담아 보세요.`,
  out: () => '보낸 편지에 답장을 기다리고 있어요.',
  declined: () => '보낸 편지에 답장을 받지 못했어요.',
  connected: () => '이미 연락처를 나눈 사이예요. 직접 물어보세요.',
};
function StateIcon({ kind }: { kind: TagLetterState }) {
  const c = palette.sky[600];
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
      {kind === 'in' && <><Path d="M4 3.5h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" stroke={c} strokeWidth={1.4} /><Path d="M2.5 4.5 8 8.5l5.5-4" stroke={c} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" /></>}
      {(kind === 'out' || kind === 'declined') && <><Path d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2z" stroke={c} strokeWidth={1.4} /><Path d="M8 5v3.2l2 1.3" stroke={c} strokeWidth={1.4} strokeLinecap="round" /></>}
      {kind === 'connected' && <><Path d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2z" stroke={c} strokeWidth={1.4} /><Path d="M5.5 8.2 7.2 10l3.5-4" stroke={c} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" /></>}
    </Svg>
  );
}

// 상대 프로필 태그를 눌렀을 때(12-19 확정 B-1 · 시안 design-mockups/tag-sheet-1219)
// 태그 주제의 질문에 그 사람이 답을 썼으면 그 답이 이 태그의 이야기 → 인용 카드 + 편지에 담을 질문(주제별 대화 질문)
// 답이 없으면 '아직 이야기를 쓰지 않았어요' + 그 주제 질문을 편지로 먼저 물어보게 한다
function TagSheet({ tag, same, person, onClose }: { tag: string | null; same: boolean; person: TagPerson; onClose: () => void }) {
  const topic = tag ? topicOfTag(tag) : null;
  const ask = topic?.desc.trim().endsWith('?') ? topic.desc : null;
  const story = ask ? person.extras.find((x) => x?.q === ask && !!x.a) : undefined;
  const q = story || !ask ? convoQuestion(topic?.name ?? '대화 방식', person.id) : ask;
  const S = palette.sky;
  const L = person.letter;
  return (
    <BottomSheet open={!!tag} onClose={onClose}>
      {!!topic && <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', color: S[600], marginBottom: 4 }}>{topic.name}</Text>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <T v="sheetTitle" accessibilityRole="header">#{tag}</T>
        {same && <CommonBadge label="나도 고른 태그" />}
      </View>
      {story ? (
        <View style={{ marginTop: 16, borderRadius: 16, backgroundColor: N[50], padding: 16 }}>
          <Text style={{ fontSize: 12, lineHeight: 18, color: N[700] }}>{story.q}</Text>
          <Text style={{ marginTop: 2, fontSize: 15, lineHeight: 23, fontWeight: '500', color: colors.text }}>“{story.a}”</Text>
        </View>
      ) : (
        <View style={{ marginTop: 16, borderRadius: 16, backgroundColor: N[50], padding: 16 }}>
          <Text style={{ fontSize: 14, lineHeight: 22, color: N[700] }}>
            {person.nickname} 님은 아직 이 태그에 대한 이야기를 쓰지 않았어요.{L === 'none' ? ` ${same ? '같은 태그를 고른 사이니까 ' : ''}편지로 먼저 물어보세요.` : ''}
          </Text>
        </View>
      )}
      {L !== 'out' && L !== 'declined' && (
        <View style={{ marginTop: 10, borderRadius: 16, backgroundColor: S[50], paddingVertical: 14, paddingHorizontal: 16 }}>
          <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', color: S[700] }}>{L === 'in' ? '답장에 담을 질문' : L === 'connected' ? '대화에 꺼낼 질문' : '편지에 담을 질문'}</Text>
          <Text style={{ marginTop: 2, fontSize: 15, lineHeight: 23, fontWeight: '600', color: colors.text }}>{q}</Text>
        </View>
      )}
      {L === 'none' ? (
        <Text style={{ marginTop: 10, fontSize: 12, lineHeight: 18, color: colors.mute, textAlign: 'center' }}>편지를 보내기 전에 문장을 고칠 수 있어요.</Text>
      ) : (
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <StateIcon kind={L} />
          <Text style={{ flex: 1, fontSize: 13, lineHeight: 19, color: N[700] }}>{STATE_TEXT[L](person.nickname)}</Text>
        </View>
      )}
      <View style={{ marginTop: 16, flexDirection: 'row', gap: 8 }}>
        <Button label="닫기" variant="gray" size="sheet" onPress={onClose} style={{ width: 112 }} />
        <Button label={BTN[L]} size="sheet" onPress={() => { onClose(); person.onLetter(q); }} style={{ flex: 1 }} />
      </View>
    </BottomSheet>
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

// 프로필 수정 — 묶음 미리보기(고른 태그 전부 줄바꿈, 없으면 안내 한 줄).
// 3개가 안 되면 모자란 만큼 점선 칩 '+ N개 더 고르기 · 필수'(12-18 확정 C안) — 누르면 고르기로(onNeed)
export function HashtagSummary({ tags, onNeed }: { tags: string[]; onNeed?: () => void }) {
  const lack = Math.max(0, MIN_TAGS - tags.length);
  if (!tags.length && !onNeed) return <Text style={{ fontSize: 13, lineHeight: 19.5, color: colors.sub }}>아직 고른 해시태그가 없어요.</Text>;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {tags.map((t) => <TagChip key={t} tag={t} />)}
      {lack > 0 && !!onNeed && (
        <Pressable onPress={onNeed} accessibilityRole="button" accessibilityLabel={`해시태그 ${lack}개 더 고르기, 필수`}
          style={({ pressed }) => ({ height: 36, paddingLeft: 10, paddingRight: 14, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.control, backgroundColor: pressed ? colors.bgSoft : colors.bg, flexDirection: 'row', alignItems: 'center', gap: 4 })}>
          <Icon name="plus" size={16} color={colors.focus} />
          <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.focus }}>{tags.length ? `${lack}개 더 고르기` : `${lack}개 고르기`} · 필수</Text>
        </Pressable>
      )}
    </View>
  );
}

// ── 고르기 화면(시연본 §4.11 → 12-18 가입 시안 signup-final) ─────────────────────────
// 주제 아이콘 줄(위에 붙음)은 그대로, 목록은 모든 주제를 한 페이지에 쌓고 탭을 누르면 그 자리로 내려간다('더 보기' 없음).
// 아래 칸: 'N / 10 골랐어요' + 고른 태그 칩 한 줄(×로 빼기) + 3개 전에는 꺼진 버튼('N개 더 골라 주세요').
// 주제 아이콘 — 24칸 · 선 1.6 · 둥근 끝. 기존 8개는 앱 그대로, 새 6개는 12-18 확정안(signup-icon)
const ICON: Record<string, string> = {
  '첫 만남': 'M11 4Q12 11 19 12Q12 13 11 20Q10 13 3 12Q10 11 11 4M19 3V7M17 5H21',
  '데이트': 'M12 21V12M12 12Q7 12 7 8Q7 4 12 6Q17 4 17 8Q17 12 12 12M12 17Q8 17 7 14M12 19Q16 19 17 16',
  '연락 습관': 'M7 3H17V21H7ZM11 18H13M10 6H14',
  '애정 표현': 'M12 20Q3 13 5 8Q7 4 12 8Q17 4 19 8Q21 13 12 20',
  '연애 스타일': 'M4 6Q12 4 20 7L20 16L13 17L7 21L7 17L4 16ZM12 14Q8 11 10 9Q11 8 12 10Q13 8 14 9Q16 11 12 14',
  '대화 방식': 'M4 6Q12 4 20 7L20 16L13 17L7 21L7 17L4 16ZM8 10H16M8 13H13',
  '성격': 'M7 9Q12 4 17 9Q22 15 16 20Q9 23 5 16Q3 12 7 9M8 12h.1M16 12h.1M9 16Q12 19 15 16',
  '나의 무드': 'M7 19Q7 11 12 11Q18 11 18 19M5 20Q12 18 20 20M12 3V6M4 7L6 9M20 7L18 9',
  '집과 일상': 'M3 12L12 4L21 12M6 10V21H18V10M10 21V15H14V21',
  '먹는 즐거움': 'M5 9H16V16Q15 21 10 21Q5 20 5 16ZM16 10Q23 9 21 14Q20 17 16 16M8 6Q6 4 8 2M12 6Q14 4 12 2',
  '문화·감성': 'M4 5Q8 3 12 6Q16 3 20 5V20Q16 18 12 21Q8 18 4 20ZM12 6V21',
  '여행': 'M5 8H20V21H4V8ZM9 8V4H15V8M8 9V20M16 9V20',
  '산책·운동': 'M3 19V9Q6 11 9 7Q11 13 16 13Q21 14 21 19ZM3 16H21M12 10L14 9',
  '취미': 'M3 8H8L10 5H15L17 8H21V21H3ZM16 14A4 4 0 1 1 8 14A4 4 0 1 1 16 14',
};
const TAB_W = 68;

function SmallX() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M4 4l6 6M10 4l-6 6" stroke={colors.mute} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

// doneLabel: 가입 단계에서 '태그 N개로 미리보기'(없으면 '완료'). 3개 전에는 어느 쪽이든 꺼지고 'N개 더 골라 주세요'
export function HashtagPicker({ value, female, onChange, onDone, doneLabel }: { value: string[]; female: boolean; onChange: (v: string[]) => void; onDone: () => void; doneLabel?: string }) {
  const { width: winW } = useWindowDimensions();
  const topics = useMemo<TagTopic[]>(() => [{ name: '추천', desc: '나와 닮은 모습부터 골라 보세요.', groups: [[null, TAG_REC]] }, ...tagGroups(female)], [female]);
  const [cur, setCur] = useState(0);
  const picked = new Set(value);
  const MAX_TAGS = useMaxTags();   // 서버가 받는 만큼 — 0204 전 5개, 뒤 10개
  const full = value.length >= MAX_TAGS;
  const lack = Math.max(0, MIN_TAGS - value.length);
  // 주제 자리로 내려가기 — 목록 시작(listY) + 주제 위치(secY) − 위에 붙은 주제 줄 높이(tabH)
  const scroll = useRef<ScrollView>(null);
  const tabRow = useRef<ScrollView>(null);
  const listY = useRef(0);
  const tabH = useRef(0);
  const secY = useRef<number[]>([]);
  const lockUntil = useRef(0);   // 탭을 눌러 내려가는 동안에는 스크롤로 탭을 바꾸지 않는다
  const showTab = (i: number) => tabRow.current?.scrollTo({ x: Math.max(0, i * TAB_W - (winW - TAB_W) / 2), animated: true });
  const jump = (i: number) => {
    setCur(i);
    showTab(i);
    lockUntil.current = Date.now() + 500;
    scroll.current?.scrollTo({ y: Math.max(0, listY.current + (secY.current[i] ?? 0) - tabH.current), animated: !reduceMotion() });
  };
  const onScroll = (y: number) => {
    if (Date.now() < lockUntil.current) return;
    let i = 0;
    secY.current.forEach((sy, k) => { if (listY.current + sy - tabH.current - 1 <= y) i = k; });
    if (i !== cur) { setCur(i); showTab(i); }
  };
  const toggle = (t: string) => {
    if (picked.has(t)) { onChange(value.filter((x) => x !== t)); return; }
    if (full) { previewActions.showToast(`${MAX_TAGS}개까지 고를 수 있어요. 하나를 빼고 골라 주세요`, 2200); return; }
    onChange([...value, t]);
  };
  const chips = (tags: string[]) => (
    <View style={{ paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {tags.map((t) => <TagChip key={t} tag={t} on={picked.has(t)} off={full && !picked.has(t)} onPress={() => toggle(t)} />)}
    </View>
  );
  return (
    <>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 13, paddingBottom: 24 }} stickyHeaderIndices={[1]}
        scrollEventThrottle={32} onScroll={(e) => onScroll(e.nativeEvent.contentOffset.y)}>
        <View style={{ paddingHorizontal: layout.gutter }}>
          <T v="stepTitleM">나를 담은 해시태그</T>
          <T v="intro" style={{ marginTop: 15 }}>나를 닮은 단어를 골라 주세요. {MIN_TAGS}개 이상, 최대 {MAX_TAGS}개예요.</T>
        </View>
        {/* 주제 줄 — 위에 붙는다 */}
        <View onLayout={(e) => { tabH.current = e.nativeEvent.layout.height; }} style={{ backgroundColor: colors.bg, paddingTop: 14, paddingBottom: 12 }}>
          {/* 가로 스크롤은 밖을 잘라내니, 위로 튀어나온 배지 자리(6)를 안쪽 여백으로 둔다 */}
          <ScrollView ref={tabRow} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter - 4, paddingTop: 6 }} accessibilityRole="tablist">
            {topics.map((tp, i) => {
              const on = i === cur;
              const n = tp.groups.reduce((s, [, list]) => s + list.filter((t) => picked.has(t)).length, 0);
              return (
                <Pressable key={tp.name} onPress={() => jump(i)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${tp.name}${n ? `, ${n}개 고름` : ''}`}
                  style={{ width: TAB_W, alignItems: 'center' }}>
                  <View style={{ width: 46, height: 46, borderRadius: 17, borderWidth: 1.5, borderColor: on ? DARK : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: i === 0 ? N[900] : colors.bgSoft, alignItems: 'center', justifyContent: 'center' }}>
                      {i === 0
                        ? <Text style={{ fontSize: 18, lineHeight: 22, fontWeight: '600', color: '#FFFFFF' }}>#</Text>
                        : <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d={ICON[tp.name] ?? ''} stroke={N[700]} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
                    </View>
                    {n > 0 && (
                      <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: DARK, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: '600', color: '#FFFFFF', fontVariant: ['tabular-nums'] }}>{n}</Text>
                      </View>
                    )}
                  </View>
                  <Text numberOfLines={1} style={{ marginTop: 6, fontSize: 11, lineHeight: 15, fontWeight: on ? '600' : '400', color: on ? colors.text : colors.sub }}>{tp.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        {/* 주제를 한 페이지에 쌓는다 — 주제 사이 회색 선(24 · 24), '데이트'만 작은 묶음 이름(회색) */}
        <View onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }} style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          {topics.map((tp, i) => (
            <View key={tp.name} onLayout={(e) => { secY.current[i] = e.nativeEvent.layout.y; }} accessibilityLabel={`${tp.name} 해시태그`}
              style={i ? { marginTop: 24, paddingTop: 24, borderTopWidth: 1, borderTopColor: colors.line } : undefined}>
              <Text accessibilityRole="header" style={{ fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.text }}>{tp.name}</Text>
              <Text style={{ marginTop: 2, fontSize: 12, lineHeight: 18, color: colors.sub }}>{tp.desc}</Text>
              {tp.groups.map(([sub, list]) => (
                <View key={sub ?? 'all'}>
                  {!!sub && <Text style={{ marginTop: 20, fontSize: 12, lineHeight: 16.8, fontWeight: '600', color: colors.sub }}>{sub}</Text>}
                  {chips(list)}
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <DockArea>
        <View style={{ marginBottom: value.length ? 8 : 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text accessibilityLiveRegion="polite" style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
            {value.length ? <><Text style={{ fontWeight: '600', color: colors.text }}>{value.length}</Text> / {MAX_TAGS} 골랐어요</> : `${MAX_TAGS}개까지 고를 수 있어요`}
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>{lack > 0 ? `${MIN_TAGS}개 이상 골라 주세요` : full ? '모두 골랐어요' : '이제 시작할 수 있어요'}</Text>
        </View>
        {/* 고른 태그 한 줄 — 옆으로 밀어서 보고, 누르면 뺀다 */}
        {value.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -layout.gutter, marginBottom: 12, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 6 }}>
            {value.map((t) => (
              <Pressable key={t} onPress={() => onChange(value.filter((x) => x !== t))} accessibilityRole="button" accessibilityLabel={`${t} 빼기`}
                style={({ pressed }) => ({ height: 32, paddingLeft: 12, paddingRight: 8, borderRadius: 16, backgroundColor: pressed ? colors.muted : colors.bgSoft, flexDirection: 'row', alignItems: 'center', gap: 4 })}>
                <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '500', color: N[900] }}>{t}</Text>
                <SmallX />
              </Pressable>
            ))}
          </ScrollView>
        )}
        <Button label={lack ? `${lack}개 더 골라 주세요` : doneLabel ?? '완료'} size="dock" disabled={lack > 0} onPress={onDone} />
      </DockArea>
    </>
  );
}
