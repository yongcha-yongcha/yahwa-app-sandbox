// 인연 홈 세로 피드 — 오늘의 인연 아래 섹션들(12-18 시안 home-feed-1218 · 확정 12-19)
// 나를 본 사람 → 이번 주 주목받은 인연 → 오늘의 한 문장 → 오늘 접속한 인연 → 취향별 추천 → 새로 가입한 인연 → 지금 인기 있는 글 → 내가 본 인연 다시 보기
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../tokens';
import { Icon, usePress } from '../../../ui';
import { Icons } from '../../../icons';
import { AIcons, RIcons } from '../icons';
import { CIcon } from '../../community/cIcons';
import { regionText } from '../../FullProfile';
import { thumbUrl } from '../../../lib/img';
import { appNav } from '../../../lib/appNav';
import { openFeedProfile } from '../../../lib/feedProfile';
import { requireAuth } from '../../../lib/previewStore';
import { agoText, joinedText, type HomeFeed, type OnlinePerson, type RankTab, type TasteRow } from '../../../lib/homeFeed';
import { Bar, CommonBadge, CORAL, Empty, LockedPhoto, N, S, Section, SectionHead, Sub, TAB_OFF, TextLink, personLine, MUTE } from './parts';

const img = (src: string | null, w: number) => (src ? { uri: thumbUrl(src, w) ?? src } : null);
const openProfile = (id: string) => { if (requireAuth('프로필은 로그인 후 볼 수 있어요')) void openFeedProfile(id); };
const DEEP = (a: number) => `rgba(26,33,38,${a})`;

// ── 나를 본 사람 ──────────────────────────────────────────────
export function VisitorsSection({ feed, onOpenStory, onOpenLocked, onOpenAll }: { feed: HomeFeed; onOpenStory: (userId: string) => void; onOpenLocked: (userId: string) => void; onOpenAll: () => void }) {
  const list = feed.visitors.slice(0, 5);
  const fresh = feed.visitors.filter((v) => v.fresh).length;
  return (
    <Section>
      <SectionHead title="나를 본 사람" right={list.length ? '전체 보기' : undefined} onRight={onOpenAll} />
      {list.length ? (
        <>
          <Sub>최근 24시간{fresh ? ' · 새로 본 사람 ' : ''}{fresh ? <Text style={{ color: CORAL, fontWeight: '600' }}>{fresh}명</Text> : null}</Sub>
          <View style={{ marginTop: 14, flexDirection: 'row', justifyContent: list.length < 5 ? 'flex-start' : 'space-between', gap: list.length < 5 ? 12 : 0 }}>
            {list.map((v) => (
              <Pressable key={v.user_id} onPress={() => (v.locked ? onOpenLocked(v.user_id) : onOpenStory(v.user_id))} accessibilityRole="button" accessibilityLabel={v.locked ? `가려진 프로필, ${agoText(v.viewed_at)} 다녀감, 열어 보기` : `${v.nickname}, ${agoText(v.viewed_at)} 다녀감${v.fresh ? ', 새 방문' : ''}`} style={{ width: 60, alignItems: 'center' }}>
                <View style={{ width: 60, height: 60, borderRadius: 30, padding: 2, backgroundColor: v.fresh ? CORAL : 'transparent' }}>
                  {v.locked ? (
                    <View style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#fff', overflow: 'hidden', backgroundColor: N[200] }}>
                      <LockedPhoto src={v.photo} blur={6} />
                    </View>
                  ) : (
                    <Image source={img(v.photo, 120)} style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#fff' }} contentFit="cover" />
                  )}
                  {v.locked && (
                    <View pointerEvents="none" style={{ position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: N[100], alignItems: 'center', justifyContent: 'center' }}>
                      <AIcons.lock size={12} color={N[700]} />
                    </View>
                  )}
                </View>
                {v.locked
                  ? <View style={{ marginTop: 6 }}><Bar w={28} line={17} h={8} center /></View>
                  : <Text numberOfLines={1} style={{ marginTop: 6, fontSize: 12, lineHeight: 17, color: N[700] }}>{v.nickname}</Text>}
                <Text numberOfLines={1} style={{ fontSize: 11, lineHeight: 16, color: v.fresh ? CORAL : MUTE, fontWeight: v.fresh ? '600' : '400' }}>{agoText(v.viewed_at)}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <Empty title="아직 나를 본 사람이 없어요" desc="소개를 조금 더 채우면 더 많은 사람에게 보여요." action="프로필 채우러 가기" onAction={() => appNav({ kind: 'profileEdit' })} />
      )}
    </Section>
  );
}

// 잠긴 카드의 이름 줄 · 사는 곳 줄 자리(0208)
const LockedLines = () => <><Bar w={62} line={20} /><Bar w={48} line={17} h={8} /></>;

// ── 이번 주 주목받은 인연 ─────────────────────────────────────
const RANK_TABS: [RankTab, string][] = [['like', '관심'], ['letter', '편지'], ['story', '이야기'], ['rising', '급상승']];
export function RankingSection({ feed, onInfo }: { feed: HomeFeed; onInfo: () => void }) {
  const [tab, setTab] = useState<RankTab>('like');
  const label = RANK_TABS.find(([k]) => k === tab)![1];
  const list = feed.ranking[tab] ?? [];
  // 비교 대상이 20명보다 적으면 순위 섹션을 통째로 숨긴다(집계 기준 시트 안내와 같다)
  if (feed.ranking_pool < 20) return null;
  return (
    <Section>
      <SectionHead
        title="이번 주 주목받은 인연"
        after={(
          <Pressable onPress={onInfo} accessibilityRole="button" accessibilityLabel="순위 집계 기준" hitSlop={13} style={{ width: 18, height: 18 }}>
            <AIcons.info size={18} color={N[400]} />
          </Pressable>
        )}
      />
      <View accessibilityRole="tablist" style={{ marginTop: 10, flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: N[100] }}>
        {RANK_TABS.map(([k, t]) => {
          const on = k === tab;
          return (
            <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, height: 41, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: on ? '600' : '500', color: on ? colors.text : TAB_OFF }}>{t}</Text>
              {on && <View style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, backgroundColor: colors.text }} />}
            </Pressable>
          );
        })}
      </View>
      {list.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
          {list.map((r) => (
            <Pressable key={r.user_id} onPress={() => openProfile(r.user_id)} accessibilityRole="button" accessibilityLabel={r.locked ? `가려진 프로필, ${label} ${r.label}, 열어 보기` : `${personLine(r)}, ${label} ${r.label}`} style={{ width: 124 }}>
              {r.locked
                ? <View style={{ height: 158, borderRadius: 16, overflow: 'hidden', backgroundColor: N[200] }}><LockedPhoto src={r.photo} pill /></View>
                : <Image source={img(r.photo, 320)} style={{ height: 158, borderRadius: 16, backgroundColor: N[200] }} contentFit="cover" />}
              <Text style={{ marginTop: 8, fontSize: 11, lineHeight: 16, fontWeight: '600', color: r.top ? S[600] : N[600], fontVariant: ['tabular-nums'] }}>{label} {r.label}</Text>
              {r.locked ? <LockedLines /> : (
                <>
                  <Text numberOfLines={1} style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.text }}>{personLine(r)}</Text>
                  <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 17, color: MUTE }}>{regionText(r.region)}</Text>
                </>
              )}
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <Empty title={`${label} 순위를 모으는 중이에요`} desc="인연이 조금 더 모이면 순위를 보여 드릴게요." />
      )}
    </Section>
  );
}

// ── 오늘의 한 문장 — 낮엔 연한 카드, 18시부터 "오늘 밤의 한 문장"(진한 카드 · 달) ──
const ANSWER_LINE = 29;
export function SentenceSection({ feed, hour, onWrite }: { feed: HomeFeed; hour: number; onWrite: () => void }) {
  const s = feed.sentence;
  // 긴 답은 4줄에서 줄이고, 누르면 그 자리에서 펼친다. 넘치는지는 보이지 않는 전체 글의 높이로 잰다
  const [open, setOpen] = useState(false);
  const [fullH, setFullH] = useState(0);
  if (!s) return null;
  const long = fullH > ANSWER_LINE * 4 + 1;
  const night = hour >= 18 || hour < 6;
  const fg = night ? '#fff' : colors.text;
  return (
    <Section>
      <SectionHead title={night ? '오늘 밤의 한 문장' : '오늘의 한 문장'} />
      <View style={{ marginTop: 14, borderRadius: 16, backgroundColor: night ? S[900] : S[50], paddingTop: 20, paddingHorizontal: 20, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          {night ? <Icons.moon size={14} stroke={1.35} color={S[200]} /> : <RIcons.sun size={14} color={S[700]} />}
          <Text numberOfLines={2} style={{ flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '500', color: night ? S[200] : S[700] }}>{s.question}</Text>
        </View>
        <Pressable disabled={!long} onPress={() => setOpen((v) => !v)} accessibilityRole={long ? 'button' : undefined} accessibilityLabel={long ? `${s.answer}, ${open ? '접기' : '더 보기'}` : undefined} style={{ marginTop: 8 }}>
          <Text numberOfLines={open ? undefined : 4} style={{ fontSize: 19, lineHeight: ANSWER_LINE, fontWeight: '600', color: fg }}>“{s.answer}”</Text>
          <Text aria-hidden onLayout={(e) => setFullH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, fontSize: 19, lineHeight: ANSWER_LINE, fontWeight: '600' }}>“{s.answer}”</Text>
          {long && <Text style={{ marginTop: 6, fontSize: 12, lineHeight: 18, fontWeight: '600', color: night ? S[200] : S[700] }}>{open ? '접기' : '더 보기'}</Text>}
        </Pressable>
        <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: night ? 'rgba(255,255,255,0.14)' : 'rgba(55,115,152,0.16)', flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable onPress={() => openProfile(s.user_id)} accessibilityRole="button" accessibilityLabel={`${personLine(s)} 프로필 보기`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Image source={img(s.photo, 96)} style={{ width: 36, height: 36, borderRadius: 18 }} contentFit="cover" />
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: fg }}>{personLine(s)}</Text>
          </Pressable>
          <Pressable onPress={onWrite} accessibilityRole="button" style={{ height: 36, paddingHorizontal: 14, borderRadius: 12, backgroundColor: night ? '#fff' : S[600], flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Icons.mailClosed size={14} stroke={1.6} color={night ? S[800] : '#fff'} />
            <Text style={{ fontSize: 13, fontWeight: '600', color: night ? S[800] : '#fff' }}>이 문장에 편지 쓰기</Text>
          </Pressable>
        </View>
      </View>
    </Section>
  );
}

// ── 오늘 접속한 인연 — 2열 4명 + 전체 보기 ─────────────────────
type OnlineFilter = 'all' | 'common' | 'balance';
const FILTERS: [OnlineFilter, string][] = [['all', '전체'], ['common', '공통 취향'], ['balance', '같은 밸런스']];
export function OnlineSection({ feed, myChip, onPickBalance, onOpenAll }: { feed: HomeFeed; myChip: string | null; onPickBalance: () => void; onOpenAll: () => void }) {
  const [f, setF] = useState<OnlineFilter>('all');
  const mine = useMemo(() => new Set(feed.my_tags), [feed.my_tags]);
  const list = useMemo(() => {
    const all = feed.online;
    if (f === 'common') return all.filter((p) => p.tags.some((t) => mine.has(t)));
    if (f === 'balance') return myChip ? all.filter((p) => p.balance_chip === myChip) : [];
    return all;
  }, [feed.online, f, mine, myChip]);
  if (!feed.online.length) return null;
  const shown = list.slice(0, 4);
  return (
    <Section>
      <SectionHead title="오늘 접속한 인연" right="전체 보기" onRight={onOpenAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 6 }}>
        {FILTERS.map(([k, t]) => {
          const on = k === f;
          return (
            <Pressable key={k} onPress={() => setF(k)} accessibilityRole="button" accessibilityState={{ selected: on }} hitSlop={{ top: 5, bottom: 5 }} style={{ height: 34, paddingHorizontal: 13, borderRadius: 17, justifyContent: 'center', backgroundColor: on ? N[900] : N[50] }}>
              <Text style={{ fontSize: 13, fontWeight: on ? '600' : '500', color: on ? '#fff' : N[700] }}>{t}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {f === 'balance' && !myChip ? (
        <Empty title="오늘의 밸런스를 먼저 골라 주세요" desc="고른 뒤에 같은 답을 고른 인연을 볼 수 있어요." action="밸런스 고르러 가기" onAction={onPickBalance} />
      ) : list.length ? (
        <View style={{ marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 20 }}>
          {shown.map((p) => <OnlineCard key={p.user_id} p={p} mine={mine} />)}
          {shown.length % 2 === 1 && <View style={{ width: '47%', flexGrow: 1 }} />}
        </View>
      ) : (
        <Empty title="지금은 보여 드릴 인연이 없어요" desc="다른 칩을 눌러 오늘 접속한 인연을 둘러보세요." />
      )}
    </Section>
  );
}
function OnlineCard({ p, mine }: { p: OnlinePerson; mine: Set<string> }) {
  // 공통 태그가 있으면 그것을 앞에
  const tags = [...p.tags].sort((a, b) => Number(mine.has(b)) - Number(mine.has(a)));
  return (
    <Pressable onPress={() => openProfile(p.user_id)} accessibilityRole="button" accessibilityLabel={`${personLine(p)}, ${regionText(p.region) ?? ''}`} style={{ width: '47%', flexGrow: 1 }}>
      <View style={{ height: 190, borderRadius: 16, overflow: 'hidden', backgroundColor: N[200] }}>
        <Image source={img(p.photo, 400)} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        {/* 사진 아래 어둠 — 이름 대비 6.6:1(12-19 #19) */}
        <LinearGradient colors={[DEEP(0), DEEP(0), DEEP(0.58), DEEP(0.8)]} locations={[0, 0.55, 0.72, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 11 }}>
          <Text numberOfLines={1} style={{ fontSize: 15, lineHeight: 21, fontWeight: '700', color: '#fff' }}>{personLine(p)}</Text>
          <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 17, color: 'rgba(255,255,255,0.88)' }}>{regionText(p.region)}</Text>
        </View>
      </View>
      {!!tags.length && (
        <Text numberOfLines={1} style={{ marginTop: 8, fontSize: 12, lineHeight: 17, fontWeight: '600', color: S[600] }}>
          #{tags[0]}{tags.length > 1 ? <Text style={{ color: MUTE, fontWeight: '500' }}> 외 {tags.length - 1}</Text> : null}
        </Text>
      )}
      {!!p.line && <Text numberOfLines={2} style={{ marginTop: 3, fontSize: 13, lineHeight: 20, color: N[700] }}>“{p.line}”</Text>}
    </Pressable>
  );
}

// ── 취향별 추천 — 문장 줄 먼저, 태그 줄 나중(각각 공통 먼저) ─────
export function TasteSection({ feed, onRow, onPick, onInfo }: { feed: HomeFeed; onRow: (r: TasteRow) => void; onPick: () => void; onInfo: () => void }) {
  const t = feed.taste;
  const mine = useMemo(() => new Set(feed.my_tags), [feed.my_tags]);
  const rows = useMemo(() => {
    if (!t) return [];
    const common = (r: TasteRow) => r.tags.some((x) => mine.has(x));
    const rank = (r: TasteRow) => (r.line ? 0 : 2) + (common(r) ? 0 : 1);
    return [...t.rows].sort((a, b) => rank(a) - rank(b)).slice(0, 5);
  }, [t, mine]);
  if (!t) return null;
  return (
    <Section>
      <SectionHead
        title="취향별 추천"
        after={(
          <Pressable onPress={onInfo} accessibilityRole="button" accessibilityLabel="취향별 추천 안내" hitSlop={13} style={{ width: 18, height: 18 }}>
            <AIcons.info size={18} color={N[400]} />
          </Pressable>
        )}
        right="내 취향 설정"
        onRight={() => { if (requireAuth('취향 설정은 로그인 후 할 수 있어요')) appNav({ kind: 'matchPrefs' }); }}
      />
      <View style={{ marginTop: 8, flexDirection: 'row' }}>
        <View style={{ height: 24, paddingHorizontal: 9, borderRadius: 12, backgroundColor: S[50], justifyContent: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: S[700] }}>오늘의 주제 · {t.topic}</Text>
        </View>
      </View>
      <View style={{ marginTop: 6 }}>
        {rows.map((r, i) => {
          const common = r.tags.filter((x) => mine.has(x));
          const lead = common[0] ?? r.tags[0];
          return (
            <Pressable key={r.user_id + i} onPress={() => onRow(r)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: i < rows.length - 1 ? 1 : 0, borderBottomColor: N[100] }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                {r.line ? (
                  <>
                    <Text numberOfLines={3} style={{ fontSize: 15, lineHeight: 22, fontWeight: '500', color: colors.text }}>{r.line}</Text>
                    <View style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 12, lineHeight: 18, color: MUTE }}>{r.nickname}</Text>
                      {!!lead && <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', color: S[600] }}>#{lead}</Text>}
                      {!!lead && mine.has(lead) && <CommonBadge />}
                    </View>
                  </>
                ) : (
                  <>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 2 }}>
                      {[...r.tags].sort((a, b) => Number(mine.has(b)) - Number(mine.has(a))).map((x) => (
                        <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Text style={{ fontSize: 15, lineHeight: 22, fontWeight: '600', color: S[600] }}>#{x}</Text>
                          {mine.has(x) && <CommonBadge />}
                        </View>
                      ))}
                    </View>
                    <Text numberOfLines={1} style={{ marginTop: 4, fontSize: 12, lineHeight: 18, color: MUTE }}>{r.nickname}  {t.topic} 태그 {r.tags.length}개</Text>
                  </>
                )}
              </View>
              <Image source={img(r.photo, 120)} style={{ width: 48, height: 48, borderRadius: 24 }} contentFit="cover" />
            </Pressable>
          );
        })}
      </View>
      {t.picks.length > 0 && <OutlineButton label="내가 끌리는 모습 찾기" onPress={onPick} />}
    </Section>
  );
}
function OutlineButton({ label, onPress }: { label: string; onPress: () => void }) {
  const press = usePress(0.98);
  return (
    <Pressable onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button" style={{ marginTop: 6, height: 44, borderRadius: 12, borderWidth: 1, borderColor: N[200], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: N[900] }}>{label}</Text>
      <Icon name="chevron-right" size={14} color={N[900]} />
    </Pressable>
  );
}

// ── 새로 가입한 인연 — 3열 6명 ────────────────────────────────
export function FreshSection({ feed }: { feed: HomeFeed }) {
  if (!feed.fresh.length) return null;
  return (
    <Section>
      <SectionHead title="새로 가입한 인연" />
      <Sub>최근 7일</Sub>
      <View style={{ marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 18 }}>
        {feed.fresh.slice(0, 6).map((p, i) => (
          <Pressable key={p.user_id + i} onPress={() => openProfile(p.user_id)} accessibilityRole="button" accessibilityLabel={p.locked ? `가려진 프로필, ${joinedText(p.joined_days)}, 열어 보기` : `${personLine(p)}, ${joinedText(p.joined_days)}`} style={{ width: '30%', flexGrow: 1 }}>
            {p.locked
              ? <View style={{ height: 140, borderRadius: 14, overflow: 'hidden', backgroundColor: N[200] }}><LockedPhoto src={p.photo} pill /></View>
              : <Image source={img(p.photo, 300)} style={{ height: 140, borderRadius: 14, backgroundColor: N[200] }} contentFit="cover" />}
            <Text style={{ marginTop: 8, fontSize: 11, lineHeight: 16, fontWeight: '600', color: p.joined_days <= 0 ? S[600] : MUTE }}>{joinedText(p.joined_days)}</Text>
            {p.locked ? <LockedLines /> : (
              <>
                <Text numberOfLines={1} style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.text }}>{personLine(p)}</Text>
                <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 17, color: MUTE }}>{regionText(p.region)}</Text>
              </>
            )}
          </Pressable>
        ))}
        {Array.from({ length: (3 - (Math.min(feed.fresh.length, 6) % 3)) % 3 }, (_, k) => <View key={`pad${k}`} style={{ width: '30%', flexGrow: 1 }} />)}
      </View>
    </Section>
  );
}

// ── 지금 인기 있는 글 — 5개 ───────────────────────────────────
export function PostsSection({ feed }: { feed: HomeFeed }) {
  if (!feed.posts.length) return null;
  const go = () => appNav({ kind: 'tab', tab: 'lounge' });
  return (
    <Section style={{ paddingBottom: 24 }}>
      <SectionHead title="지금 인기 있는 글" right="더 보기" onRight={go} />
      <View style={{ marginTop: 6 }}>
        {feed.posts.slice(0, 5).map((p, i, a) => (
          <Pressable key={p.id} onPress={() => appNav({ kind: 'loungePost', postId: p.id })} accessibilityRole="button" accessibilityLabel={`${i + 1}위, ${p.title}, 공감 ${p.likes}, 댓글 ${p.comments}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, borderBottomWidth: i < a.length - 1 ? 1 : 0, borderBottomColor: N[100] }}>
            <Text style={{ width: 14, alignSelf: 'flex-start', textAlign: 'center', fontSize: 15, lineHeight: 22, fontWeight: '700', color: S[600], fontVariant: ['tabular-nums'] }}>{i + 1}</Text>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ fontSize: 15, lineHeight: 22, fontWeight: '500', color: colors.text }}>{p.title}</Text>
              <View style={{ marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><CIcon name="heart" size={14} color={MUTE} /><Text style={{ fontSize: 12, lineHeight: 18, color: MUTE }}>공감 {p.likes}</Text></View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><CIcon name="chat" size={14} color={MUTE} /><Text style={{ fontSize: 12, lineHeight: 18, color: MUTE }}>댓글 {p.comments}</Text></View>
              </View>
            </View>
            {!!p.thumb && <Image source={img(p.thumb, 120)} style={{ width: 44, height: 44, borderRadius: 10 }} contentFit="cover" />}
          </Pressable>
        ))}
      </View>
    </Section>
  );
}

// ── 내가 본 인연 다시 보기 ─────────────────────────────────────
export function SeenRow({ feed, onOpen }: { feed: HomeFeed; onOpen: () => void }) {
  if (!feed.seen.length) return null;
  return (
    <Pressable onPress={onOpen} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 18, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: N[100] }}>
      <Icons.clock size={18} stroke={1.6} color={N[800]} />
      <Text style={{ flex: 1, fontSize: 14, fontWeight: '500', color: colors.text }}>내가 본 인연 다시 보기</Text>
      <Text style={{ fontSize: 13, color: MUTE }}>{feed.seen.length}명</Text>
      <Icon name="chevron-right" size={16} color={N[400]} />
    </Pressable>
  );
}

export { TextLink };
