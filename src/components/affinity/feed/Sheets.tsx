// 인연 홈 세로 피드 — 눌렀을 때 열리는 시트·화면(12-18 시안 "새로 열리는 화면" · 확정 12-19)
// 시트 규칙: 앱 BottomSheet(손잡이 · 제목 17 · 설명 14/22.4 · 버튼 52/14). 읽기만 하는 시트는 회색 [닫기] 한 개,
// 편지로 이어지는 시트는 [닫기](112) + [이 질문으로 편지 쓰기].
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../../tokens';
import { BottomSheet, Button, Icon, SheetHeader, T } from '../../../ui';
import { Icons } from '../../../icons';
import { CertBadge, RIcons } from '../icons';
import { regionText } from '../../FullProfile';
import { thumbUrl } from '../../../lib/img';
import { appNav } from '../../../lib/appNav';
import { openFeedProfile } from '../../../lib/feedProfile';
import { requireAuth } from '../../../lib/previewStore';
import { agoText, convoQuestion, type FeedPerson, type OnlinePerson, type TastePick, type TasteRow, type Visitor } from '../../../lib/homeFeed';
import { Bar, CommonBadge, CORAL, LockedPhoto, N, S, personLine, MUTE } from './parts';

const img = (src: string | null | undefined, w: number) => (src ? { uri: thumbUrl(src, w) ?? src } : null);
const goProfile = (id: string, close: () => void) => { if (!requireAuth('프로필은 로그인 후 볼 수 있어요')) return; close(); void openFeedProfile(id); };
const writeLetter = (p: FeedPerson, prefill: string, close: () => void) => {
  if (!requireAuth('편지는 로그인 후 쓸 수 있어요')) return;
  close();
  appNav({ kind: 'letterCompose', mode: 'new', receiver: { id: p.user_id, nickname: p.nickname, photo: p.photo }, prefill });
};

function CloseOnly({ onClose }: { onClose: () => void }) {
  return <View style={{ marginTop: 20 }}><Button label="닫기" variant="gray" size="sheet" block onPress={onClose} /></View>;
}
function CloseAndWrite({ onClose, onWrite, top = 16 }: { onClose: () => void; onWrite: () => void; top?: number }) {
  return (
    <View style={{ marginTop: top, flexDirection: 'row', gap: 8 }}>
      <Button label="닫기" variant="gray" size="sheet" onPress={onClose} style={{ width: 112 }} />
      <Button label="이 질문으로 편지 쓰기" size="sheet" onPress={onWrite} style={{ flex: 1 }} />
    </View>
  );
}

// 사람 한 줄 — 사진 48(새로 본 사람은 코랄 테두리) · 이름, 나이 · 사는 곳 · 오른쪽 끝
function PersonRow({ p, ring, right, onPress, height = 68 }: { p: FeedPerson; ring?: boolean; right?: React.ReactNode; onPress?: () => void; height?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={p.locked ? '가려진 프로필, 열어 보기' : `${personLine(p)}, ${regionText(p.region) ?? ''}, 프로필 보기`} style={{ height, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 48, height: 48, borderRadius: 24, padding: 2, backgroundColor: ring ? CORAL : 'transparent' }}>
        {p.locked
          ? <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#fff', overflow: 'hidden', backgroundColor: N[200] }}><LockedPhoto src={p.photo} blur={6} /></View>
          : <Image source={img(p.photo, 120)} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#fff' }} contentFit="cover" />}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        {p.locked ? (
          <><Bar w={72} line={21} /><Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 19, color: MUTE }}>열어 보면 볼 수 있어요</Text></>
        ) : (
          <>
            <Text numberOfLines={1} style={{ fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.text }}>{personLine(p)}</Text>
            <Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 19, color: MUTE }}>{regionText(p.region)}</Text>
          </>
        )}
      </View>
      {right ?? <Icon name="chevron-right" size={18} color={N[300]} />}
    </Pressable>
  );
}

// ② 나를 본 사람 전체
export function VisitorsSheet({ open, onClose, visitors }: { open: boolean; onClose: () => void; visitors: Visitor[] }) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <SheetHeader title="나를 본 사람" desc="최근 24시간 동안 내 프로필을 본 사람이에요." />
      <View style={{ marginTop: -8 }}>
        {visitors.map((v) => (
          <PersonRow key={v.user_id} p={v} ring={v.fresh} onPress={() => goProfile(v.user_id, onClose)}
            right={<Text style={{ fontSize: 12, lineHeight: 18, color: v.fresh ? CORAL : MUTE, fontWeight: v.fresh ? '600' : '400' }}>{agoText(v.viewed_at)}</Text>} />
        ))}
      </View>
      <CloseOnly onClose={onClose} />
    </BottomSheet>
  );
}

// ⑧ 내가 본 인연 · 오늘 접속한 인연 전체 — 사람 목록 시트
export function PeopleSheet({ open, onClose, title, desc, people }: { open: boolean; onClose: () => void; title: string; desc: string; people: (FeedPerson | OnlinePerson)[] }) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <SheetHeader title={title} desc={desc} />
      <View style={{ marginTop: -8 }}>
        {people.map((p) => <PersonRow key={p.user_id} p={p} onPress={() => goProfile(p.user_id, onClose)} />)}
      </View>
      <CloseOnly onClose={onClose} />
    </BottomSheet>
  );
}

// 정의 목록(③ · ④)
function DefList({ rows, foot }: { rows: [string, string][]; foot: string }) {
  return (
    <View>
      {rows.map(([b, s]) => (
        <View key={b} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: N[100] }}>
          <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.text }}>{b}</Text>
          <Text style={{ marginTop: 2, fontSize: 13, lineHeight: 20, color: N[600] }}>{s}</Text>
        </View>
      ))}
      <Text style={{ marginTop: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: N[100], fontSize: 12, lineHeight: 19, color: MUTE }}>{foot}</Text>
    </View>
  );
}

// ③ 순위 집계 기준
export function RankInfoSheet({ open, onClose, pool }: { open: boolean; onClose: () => void; pool: number }) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <SheetHeader title="이번 주 순위 집계 기준" desc={`최근 7일 동안 활동 기록이 있는 추천 후보 ${pool}명을 비교해요. 동점은 같은 순위예요.`} />
      <DefList
        rows={[['관심', '호감을 보낸 사람 수'], ['편지', '환불되지 않은 편지를 보낸 사람 수'], ['이야기', '편지를 보낼 때 공개 소개를 인용한 사람 수'], ['급상승', '직전 7일보다 프로필을 본 사람 중 호감을 보낸 비율이 늘어난 폭']]}
        foot="상위 20% 안이면 TOP 비율로, 나머지는 인원으로 보여 줘요. 비교 대상이 20명보다 적으면 순위를 보여 주지 않아요."
      />
      <CloseOnly onClose={onClose} />
    </BottomSheet>
  );
}

// ④ 취향별 추천 안내
export function TasteInfoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <SheetHeader title="취향별 추천" desc="매일 낮 12시에 주제가 바뀌어요. 해시태그 주제 14개를 하루에 하나씩 돌아가며 소개해요." />
      <DefList
        rows={[['문장', '그 주제의 질문에 직접 쓴 답이에요.'], ['태그만 보일 때', '아직 그 주제의 질문에 답하지 않은 인연이에요.'], ['공통', '나와 상대가 함께 고른 태그예요. 그 태그 바로 뒤에 붙어요.']]}
        foot="어제 만난 인연은 빼고 최대 5명을 소개해요."
      />
      <CloseOnly onClose={onClose} />
    </BottomSheet>
  );
}

// 질문 카드(회색) · 편지에 담을 질문(하늘)
function QuoteCard({ row, topic, mine }: { row: TasteRow; topic: string; mine: Set<string> }) {
  if (row.line) {
    const tag = row.tags.find((t) => mine.has(t)) ?? row.tags[0];
    return (
      <View style={{ marginTop: 16, borderRadius: 16, backgroundColor: N[50], padding: 16 }}>
        {!!tag && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 13, lineHeight: 19, fontWeight: '600', color: S[600] }}>#{tag}</Text>
            {mine.has(tag) && <CommonBadge />}
          </View>
        )}
        {!!row.question && <Text style={{ marginTop: 10, fontSize: 12, lineHeight: 18, color: N[700] }}>{row.question}</Text>}
        <Text style={{ marginTop: 2, fontSize: 15, lineHeight: 23, fontWeight: '500', color: colors.text }}>“{row.line}”</Text>
      </View>
    );
  }
  return (
    <View style={{ marginTop: 16, borderRadius: 16, backgroundColor: N[50], padding: 16 }}>
      <Text style={{ fontSize: 12, lineHeight: 18, color: N[700] }}>{topic}에서 고른 태그</Text>
      <View style={{ marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 2 }}>
        {row.tags.map((t) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 15, lineHeight: 23, fontWeight: '600', color: S[600] }}>#{t}</Text>
            {mine.has(t) && <CommonBadge />}
          </View>
        ))}
      </View>
    </View>
  );
}
function AskCard({ label, q }: { label: string; q: string }) {
  return (
    <View style={{ marginTop: 10, borderRadius: 16, backgroundColor: S[50], paddingVertical: 14, paddingHorizontal: 16 }}>
      <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', color: S[700] }}>{label}</Text>
      <Text style={{ marginTop: 2, fontSize: 15, lineHeight: 23, fontWeight: '600', color: colors.text }}>{q}</Text>
    </View>
  );
}

// ⑤ 취향 줄을 눌렀을 때 · ⑥ 끌리는 모습 고르기 → ⑦ 고른 뒤 — 같은 시트
export type TasteSheetState = { kind: 'row'; row: TasteRow } | { kind: 'pick' } | null;
export function TasteSheet({ state, onClose, topic, rows, picks, myTags }: {
  state: TasteSheetState; onClose: () => void; topic: string; rows: TasteRow[]; picks: TastePick[]; myTags: string[];
}) {
  const mine = useMemo(() => new Set(myTags), [myTags]);
  const [picked, setPicked] = useState<TastePick | null>(null);
  useEffect(() => { if (!state) setPicked(null); }, [state]);
  // 고른 태그를 가진 사람(공통 먼저 · 문장 먼저)
  const chosen = useMemo(() => {
    if (state?.kind === 'row') return state.row;
    if (!picked) return null;
    return rows.filter((r) => r.tags.includes(picked.tag)).sort((a, b) => Number(!!b.line) - Number(!!a.line))[0] ?? null;
  }, [state, picked, rows]);
  const q = chosen ? convoQuestion(topic, chosen.user_id) : '';

  let body: React.ReactNode = null;
  if (state?.kind === 'pick' && !picked) {
    body = (
      <>
        <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', color: S[600], marginBottom: 4 }}>오늘의 주제 · {topic}</Text>
        <SheetHeader title="어떤 모습에 끌리세요?" desc="하나를 고르면 그 태그를 고른 인연을 보여 드려요." />
        <View style={{ marginTop: -8 }}>
          {picks.map((c, i) => (
            <Pressable key={c.tag} onPress={() => setPicked(c)} accessibilityRole="button" style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i ? 1 : 0, borderTopColor: N[100] }}>
              <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, fontWeight: '500', color: colors.text }}>{c.label}</Text>
              {mine.has(c.tag) && <CommonBadge label="나도 고른 태그" />}
              <Icon name="chevron-right" size={18} color={N[300]} />
            </Pressable>
          ))}
        </View>
      </>
    );
  } else if (chosen) {
    body = (
      <>
        {state?.kind === 'pick' && (
          <Pressable onPress={() => setPicked(null)} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'flex-start', height: 32, marginTop: -8, marginBottom: 8, marginLeft: -4, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name="chevron-left" size={14} color={S[700]} />
            <Text style={{ fontSize: 13, fontWeight: '600', color: S[700] }}>다시 고르기</Text>
          </Pressable>
        )}
        <PersonRow p={chosen} height={56} onPress={() => goProfile(chosen.user_id, onClose)} />
        <QuoteCard row={chosen} topic={topic} mine={mine} />
        <AskCard label="편지에 담을 질문" q={q} />
        <Text style={{ marginTop: 10, fontSize: 12, lineHeight: 18, color: MUTE, textAlign: 'center' }}>편지를 보내기 전에 문장을 고칠 수 있어요.</Text>
        <CloseAndWrite onClose={onClose} onWrite={() => writeLetter(chosen, q, onClose)} />
      </>
    );
  } else if (state?.kind === 'pick' && picked) {
    body = (
      <>
        <SheetHeader title="아직 이 태그를 고른 인연이 없어요" desc="다른 모습을 골라 보세요." />
        <View style={{ marginTop: 16, flexDirection: 'row', gap: 8 }}>
          <Button label="닫기" variant="gray" size="sheet" onPress={onClose} style={{ width: 112 }} />
          <Button label="다시 고르기" size="sheet" onPress={() => setPicked(null)} style={{ flex: 1 }} />
        </View>
      </>
    );
  }
  return <BottomSheet open={!!state} onClose={onClose}>{body}</BottomSheet>;
}

// 오늘의 한 문장 → 그 사람에게 편지 쓰기
export function sentenceLetter(p: FeedPerson) {
  if (!requireAuth('편지는 로그인 후 쓸 수 있어요')) return;
  appNav({ kind: 'letterCompose', mode: 'new', receiver: { id: p.user_id, nickname: p.nickname, photo: p.photo } });
}

// ① 방문 하이라이트 — 사진 꽉 채움 + 아래 어두운 그라데이션(B안) · 화면 좌우를 눌러 넘김 · 화살표 없음
export function VisitorStory({ index, visitors, onClose, onSeen }: { index: number | null; visitors: Visitor[]; onClose: () => void; onSeen: (ids: string[]) => void }) {
  const { width: W, height: Hh } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(index ?? 0);
  useEffect(() => { if (index != null) setI(index); }, [index]);
  const v = index != null ? visitors[i] : null;
  useEffect(() => { if (v?.fresh) onSeen([v.user_id]); }, [v?.user_id]);  // eslint-disable-line react-hooks/exhaustive-deps
  if (index == null || !v) return null;
  const cardW = Math.min(W, 480) - 24;
  const cardH = Math.min(650, Hh - insets.top - insets.bottom - 76 - 60);
  const go = (d: number) => { const n = i + d; if (n < 0 || n >= visitors.length) { if (n >= visitors.length) onClose(); return; } setI(n); };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: colors.scrimDeep, alignItems: 'center', paddingTop: insets.top + 60 }}>
        <View style={{ width: cardW, height: cardH, borderRadius: 20, overflow: 'hidden', backgroundColor: N[200] }}>
          <Image source={img(v.photo, 900)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} contentFit="cover" />
          <LinearGradient colors={['rgba(26,33,38,0.42)', 'rgba(26,33,38,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 84 }} />
          {/* 좌우 누름 영역 — 왼쪽 1/3 이전 · 나머지 다음 */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
            <Pressable onPress={() => go(-1)} accessibilityRole="button" accessibilityLabel="이전 사람" style={{ flex: 1 }} />
            <Pressable onPress={() => go(1)} accessibilityRole="button" accessibilityLabel="다음 사람" style={{ flex: 2 }} />
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, top: 12, flexDirection: 'row', gap: 4 }}>
            {visitors.map((x, k) => <View key={x.user_id} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: k <= i ? '#fff' : 'rgba(255,255,255,0.4)' }} />)}
          </View>
          <View style={{ position: 'absolute', left: 16, right: 8, top: 24, height: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icons.eye size={16} stroke={1.6} color="#fff" />
            <Text style={{ flex: 1, fontSize: 13, fontWeight: '600', color: '#fff' }}>{agoText(v.viewed_at) === '방금' ? '방금 다녀갔어요' : `${agoText(v.viewed_at)}에 다녀갔어요`}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
                <Icons.close size={16} stroke={2} color="#fff" />
              </View>
            </Pressable>
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 120, paddingHorizontal: 20, paddingBottom: 20 }}>
            <LinearGradient pointerEvents="none" colors={['rgba(20,26,31,0)', 'rgba(20,26,31,0.72)', 'rgba(20,26,31,0.92)']} locations={[0, 0.38, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
            <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 22, lineHeight: 30, fontWeight: '600', letterSpacing: -0.3, color: '#fff' }}>{v.nickname}{v.age != null ? ` · ${v.age}세` : ''}</Text>
              {v.verified && <CertBadge size={22} onPhoto />}
            </View>
            {!!regionText(v.region) && <Text pointerEvents="none" style={{ fontSize: 14, lineHeight: 21, color: 'rgba(255,255,255,0.86)' }}>{regionText(v.region)}</Text>}
            {!!v.scene && (
              <View pointerEvents="none">
                <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <RIcons.sun size={14} color={S[100]} />
                  <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: '500', color: S[100] }}>이 사람의 한 장면</Text>
                </View>
                <Text numberOfLines={3} style={{ marginTop: 4, fontSize: 16, lineHeight: 25, fontWeight: '500', color: '#fff' }}>{v.scene}</Text>
              </View>
            )}
            <View style={{ marginTop: 18 }}>
              <Button label="프로필 보기" block rightIcon={(c) => <Icon name="chevron-right" size={16} color={c} />} onPress={() => goProfile(v.user_id, onClose)} />
            </View>
          </View>
        </View>
        <T v="label4" color="rgba(255,255,255,0.7)" style={{ marginTop: 14, textAlign: 'center' }}>{i + 1} / {visitors.length} · 화면 좌우를 눌러 넘겨요</T>
      </View>
    </Modal>
  );
}
