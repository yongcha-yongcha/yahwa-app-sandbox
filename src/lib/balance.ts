// 오늘의 밸런스 — 서버(0196)
// · get_my_balance: 이번 배치(정오~정오)의 질문 · 내가 고른 답 · 그 답으로 소개받은 사람(인연 카드 한 장 모양)
//   시작 전 · 비회원 · 인연 자격 없음이면 null → 카드를 숨긴다. 함수가 아직 없어도(0196 적용 전) null로 보고 숨긴다
// · pick_balance: 답을 고르면 같은 쪽을 고른 한 사람을 붙인다(하루 한 번). 아직 없으면 다음에 열 때 서버가 채운다
// · get_balance_chips: 오늘 참여한 사람들의 고른 답 칩('부먹파')
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import { getCurrentUserId } from './previewStore';
import type { FriendProfile } from './api';
import type { BalanceQuestion, BalanceSide } from '../components/affinity/balance/content';

export type MyBalance = {
  day: string;
  question: BalanceQuestion;
  choice: BalanceSide | null;
  chip: string | null;
  profile: FriendProfile | null;
  ever_picked?: boolean;   // 한 번이라도 답했는지(0197). 0197 적용 전엔 없다
} | null;

export function useMyBalance(batchKey: string) {
  const uid = getCurrentUserId();
  return useQuery({
    queryKey: ['balance', uid ?? 'guest', batchKey],
    enabled: !!uid,
    staleTime: 60_000,
    queryFn: async (): Promise<MyBalance> => {
      const { data, error } = await supabase.rpc('get_my_balance' as never);
      if (error) return null;
      return (data ?? null) as unknown as MyBalance;
    },
  });
}

export function usePickBalance(batchKey: string) {
  const qc = useQueryClient();
  const uid = getCurrentUserId();
  return useMutation({
    mutationFn: async (choice: BalanceSide): Promise<MyBalance> => {
      const { data, error } = await supabase.rpc('pick_balance' as never, { p_choice: choice } as never);
      if (error) throw error;
      return data as unknown as MyBalance;
    },
    onSuccess: (r) => {
      if (uid) markBalancePicked(uid);
      qc.setQueryData(['balance', uid ?? 'guest', batchKey], r);
      qc.invalidateQueries({ queryKey: ['balance-chips'] });
    },
  });
}

// 오늘 참여한 사람들의 칩 — id → 칩
export function useBalanceChips(batchKey: string, ids: string[]) {
  const uid = getCurrentUserId();
  const sorted = [...new Set(ids)].sort().slice(0, 50);
  return useQuery({
    queryKey: ['balance-chips', uid ?? 'guest', batchKey, sorted.join(',')],
    enabled: !!uid && sorted.length > 0,
    staleTime: 60_000,
    queryFn: async (): Promise<Map<string, string>> => {
      const { data, error } = await supabase.rpc('get_balance_chips' as never, { p_ids: sorted } as never);
      if (error) return new Map();
      return new Map(((data ?? []) as { user_id: string; chip: string }[]).map((r) => [r.user_id, r.chip]));
    },
  });
}

// 칩 문구 → 오늘 질문의 어느 쪽인지(저울 기울기)
export function sideOfChip(q: BalanceQuestion | null | undefined, chip: string): BalanceSide {
  return q && chip === q.b.chip ? 'b' : 'a';
}

// 한 번이라도 답했는지 — 인연 홈 말풍선(한 번도 답하지 않은 사람에게만)을 정한다.
// 서버(0197 get_my_balance.ever_picked)가 기준. 0197 적용 전엔 오늘 고른 답 + 기기 기록(고를 때 남김)으로 대신한다.
// null = 아직 모름(기기 기록을 읽는 중 · 밸런스 없음) → 띄우지 않는다
const EVER_KEY = 'yahwa-balance-picked:';
let ever: { uid: string | null; v: boolean; loaded: boolean } = { uid: null, v: false, loaded: false };
const everSubs = new Set<() => void>();
let everVer = 0;
const everEmit = () => { everVer++; everSubs.forEach((f) => f()); };

async function loadEver(uid: string) {
  if (ever.uid === uid) return;
  ever = { uid, v: false, loaded: false };
  try { ever.v = (await AsyncStorage.getItem(EVER_KEY + uid)) === '1'; } catch { /* 저장소 없음 — 안 답한 것으로 */ }
  if (ever.uid === uid) { ever.loaded = true; everEmit(); }
}

export function markBalancePicked(uid: string) {
  if (ever.uid === uid && ever.v) return;
  ever = { uid, v: true, loaded: true };
  AsyncStorage.setItem(EVER_KEY + uid, '1').catch(() => {});
  everEmit();
}

export function useBalanceEverPicked(bal: MyBalance | null): boolean | null {
  const uid = getCurrentUserId();
  useSyncExternalStore((f) => { everSubs.add(f); return () => { everSubs.delete(f); }; }, () => everVer, () => everVer);
  useEffect(() => { if (uid) void loadEver(uid); }, [uid]);
  useEffect(() => { if (uid && bal?.choice) markBalancePicked(uid); }, [uid, bal?.choice]);
  if (!uid || !bal) return null;
  if (bal.choice) return true;
  if (typeof bal.ever_picked === 'boolean') return bal.ever_picked;
  if (ever.uid !== uid || !ever.loaded) return null;
  return ever.v;
}
