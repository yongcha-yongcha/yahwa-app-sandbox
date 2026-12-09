// 이번 주 도파민 — 서버(0198)
// · get_weekly_topic: 이번 주(월요일 낮 12시 ~ 다음 월요일 낮 12시) 질문 · 끝나는 때 · 내 선택 · 고른 사람 수 · 주제 글 수(답별)
//   시작 전이면 null → 카드를 숨긴다. 함수가 아직 없어도(0198 적용 전) null로 보고 숨긴다. 비회원도 질문은 본다(choice null)
// · pick_weekly_topic: 답 고르기(주마다 한 번, 바꿀 수 없음)
// · 주제 글: lounge_posts.topic_week = 이번 주. 답 · 답 글자는 서버 트리거가 채운다(앱은 topic_week만 보낸다)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import { getCurrentUserId } from './previewStore';
import { fetchBlockedIds } from './api';
import { rowToLoungePost } from './hooks';
import type { LoungePost } from '../data/mock';

export type TopicSide = 'a' | 'b';
export type WeeklyTopic = {
  week: string;            // 그 주가 시작한 날(월요일, YYYY-MM-DD)
  seq: number;
  text: string;
  a: string;
  b: string;
  ends_at: string;         // 끝나는 때(ISO)
  choice: TopicSide | null;
  picks: { a: number; b: number };
  posts: { a: number; b: number };
};

const KEY = (uid: string | null) => ['weekly-topic', uid ?? 'guest'] as const;

export function useWeeklyTopic() {
  const uid = getCurrentUserId();
  return useQuery({
    queryKey: KEY(uid),
    staleTime: 60_000,
    queryFn: async (): Promise<WeeklyTopic | null> => {
      const { data, error } = await supabase.rpc('get_weekly_topic' as never);
      if (error || !data) return null;
      return data as unknown as WeeklyTopic;
    },
  });
}

export function usePickWeeklyTopic() {
  const qc = useQueryClient();
  const uid = getCurrentUserId();
  return useMutation({
    mutationFn: async (choice: TopicSide): Promise<WeeklyTopic | null> => {
      const { data, error } = await supabase.rpc('pick_weekly_topic' as never, { p_choice: choice } as never);
      if (error) throw error;
      return (data ?? null) as unknown as WeeklyTopic | null;
    },
    // 누르는 즉시 고른 모습으로 — 서버 응답 전에 내 표를 더해 둔다. 실패하면 되돌린다
    onMutate: async (choice) => {
      await qc.cancelQueries({ queryKey: KEY(uid) });
      const prev = qc.getQueryData<WeeklyTopic | null>(KEY(uid));
      if (prev && !prev.choice) qc.setQueryData(KEY(uid), { ...prev, choice, picks: { ...prev.picks, [choice]: prev.picks[choice] + 1 } });
      return { prev };
    },
    onError: (_e, _c, ctx) => { if (ctx?.prev !== undefined) qc.setQueryData(KEY(uid), ctx.prev); },
    onSuccess: (r) => { if (r) qc.setQueryData(KEY(uid), r); },
  });
}

// 이 주제로 쓴 글 — 최신순 60개까지. 차단한 사람 글은 뺀다
export function useTopicPosts(week: string | null | undefined, enabled = true) {
  return useQuery<LoungePost[]>({
    queryKey: ['lounge', 'topic', week ?? ''],
    enabled: !!week && enabled,
    staleTime: 15_000,
    queryFn: async () => {
      const q = supabase.from('lounge_posts')
        .select('*, lounge_comments(count)')
        .is('lounge_comments.deleted_at', null)
        .eq('topic_week' as never, week as never)
        .order('created_at', { ascending: false }).limit(60);
      const [blockedIds, { data, error }] = await Promise.all([fetchBlockedIds(), q]);
      if (error) throw error;
      const blocked = new Set(blockedIds);
      return (data ?? []).filter((r: any) => !blocked.has(r.author_id)).map(rowToLoungePost);
    },
  });
}

// 비율(정수 %) — 아무도 안 골랐으면 반반
export function topicPct(t: Pick<WeeklyTopic, 'picks'>): { a: number; b: number } {
  const n = t.picks.a + t.picks.b;
  if (!n) return { a: 50, b: 50 };
  const a = Math.round((t.picks.a / n) * 100);
  return { a, b: 100 - a };
}

// 카드 접기 — 이 기기에서 그 주 동안만 기억한다(새 질문이 오면 다시 펼쳐진다)
const FOLD_KEY = 'yahwa-dopamine-folded';
let folded: string | null = null;   // 접어 둔 주
let foldLoaded = false;
const foldSubs = new Set<() => void>();
const foldEmit = () => foldSubs.forEach((f) => f());
async function loadFold() {
  if (foldLoaded) return;
  foldLoaded = true;
  try { folded = await AsyncStorage.getItem(FOLD_KEY); } catch { /* 저장소 없음 — 펼친 채로 */ }
  foldEmit();
}
export function setTopicFolded(week: string, on: boolean) {
  folded = on ? week : null;
  if (on) AsyncStorage.setItem(FOLD_KEY, week).catch(() => {}); else AsyncStorage.removeItem(FOLD_KEY).catch(() => {});
  foldEmit();
}
export function useTopicFolded(week: string | null | undefined): boolean {
  useEffect(() => { void loadFold(); }, []);
  const v = useSyncExternalStore((f) => { foldSubs.add(f); return () => { foldSubs.delete(f); }; }, () => folded, () => folded);
  return !!week && v === week;
}
