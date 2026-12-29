// 인연 홈 피드에서 상세 프로필 열기(12-28) — 이미 관련 있는 사람은 바로 열고,
// 리프가 드는 사람은 그 자리에서 확인 창만 띄운다(안내 화면을 거치지 않는다). 취소하면 피드에 그대로 남는다.
import { unlockFeedProfile } from './api';
import { appNav } from './appNav';
import { HIDE_IOS_CURRENCY } from './flags';
import { ensureMinLeaf100 } from './hooks';
import { previewActions } from './previewStore';
import { queryClient } from './query';

const go = (userId: string) => appNav({ kind: 'friend', userId, feed: true });

async function payAndOpen(userId: string, cost: number) {
  try {
    if (HIDE_IOS_CURRENCY) await ensureMinLeaf100();
    const res = await unlockFeedProfile(userId, true);
    queryClient.invalidateQueries({ queryKey: ['home-feed'] });
    if ((res?.charged ?? 0) > 0) queryClient.invalidateQueries({ queryKey: ['me'] });   // 화면의 리프 잔액
    if (!HIDE_IOS_CURRENCY && (res?.charged ?? 0) > 0) previewActions.showToast(`리프 ${cost}으로 열람했어요`, 2400);
    go(userId);
  } catch (e: any) {
    if (HIDE_IOS_CURRENCY) { go(userId); return; }   // 통화 개념 노출 금지 — 프로필 화면이 이어서 처리한다
    const msg = String(e?.message ?? '');
    if (e?.code === '53100' || msg.includes('insufficient')) previewActions.openPaywall(cost, `리프가 부족해요.\n이 프로필을 열려면 리프 ${cost}이 필요해요.`);
    else previewActions.showToast(msg || '열람 처리에 실패했어요', 2400);
  }
}

export async function openFeedProfile(userId: string) {
  let res: Awaited<ReturnType<typeof unlockFeedProfile>>;
  try { res = await unlockFeedProfile(userId, false); } catch { go(userId); return; }   // 확인 실패 — 프로필 화면이 다시 확인한다
  if (!res?.needs_payment) { go(userId); return; }
  const cost = Number(res.cost) || 0;
  if (HIDE_IOS_CURRENCY) { void payAndOpen(userId, cost); return; }
  previewActions.requestSpend({
    amount: cost,
    title: '이 인연의 프로필을 열어 볼까요?',
    body: `이 프로필을 열려면 리프 ${cost}이 필요해요.`,   // 리프가 모자라면 충전 안내에 이 문장이 나온다(확인 창에는 제목만)
    onConfirm: () => { void payAndOpen(userId, cost); },
  });
}
