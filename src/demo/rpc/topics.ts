// 야화 시연판 — 이번 주 도파민(실제 0198) · 나를 담은 해시태그(실제 0200) 목업.
// 질문 목록 · 순서는 실제 서버와 같다: 2026-11-30(월)부터 한 주(월요일 낮 12시 ~ 다음 월요일 낮 12시)에 한 문제.
import { table, insertRows, onRowChange, uid, now, type Row } from '../db';

const TOPICS: { text: string; a: string; b: string }[] = [{"text": "전 연인과 찍은 사진, 애인이 아직 갖고 있다면?", "a": "지워 줬으면", "b": "그냥 둬도 돼"}, {"text": "애인이 이성 친구와 단둘이 저녁 먹는다면?", "a": "괜찮다", "b": "싫다"}, {"text": "사귀기 전 단둘이 여행, 간다?", "a": "간다", "b": "안 간다"}, {"text": "결혼 전 동거, 어떻게 생각해?", "a": "찬성", "b": "반대"}, {"text": "헤어진 연인과 친구로 지낼 수 있다?", "a": "가능", "b": "불가능"}, {"text": "연인끼리 위치 공유, 할까?", "a": "한다", "b": "안 한다"}, {"text": "소개팅 상대가 사진과 다르다면?", "a": "끝까지 본다", "b": "일찍 끝낸다"}, {"text": "애인이 다른 이성 SNS에 '좋아요'를 누른다면?", "a": "상관없다", "b": "싫다"}, {"text": "친구 애인의 바람을 봤다면?", "a": "말한다", "b": "모른 척한다"}, {"text": "애인 없는 술자리, 귀가 시간은?", "a": "자정 전 귀가", "b": "늦어도 OK"}, {"text": "애인에게 전 연인이 연락해 왔다면?", "a": "알려 줘야 해", "b": "몰라도 돼"}, {"text": "썸 단계, 밀당은?", "a": "필요하다", "b": "필요 없다"}, {"text": "결혼하면 돈 관리는?", "a": "합친다", "b": "따로 한다"}, {"text": "데이트 중 애인이 휴대폰만 본다면?", "a": "바로 말한다", "b": "참는다"}, {"text": "처음 만난 날 계산은?", "a": "내가 낸다", "b": "반반"}, {"text": "애인이 이성 동료와 매일 연락한다면?", "a": "괜찮다", "b": "싫다"}, {"text": "애인이 내 친구들과 친해지는 건?", "a": "좋다", "b": "싫다"}, {"text": "애인의 사소한 거짓말, 봐준다?", "a": "봐준다", "b": "못 참는다"}, {"text": "헤어진 연인에게 온 연락, 받는다?", "a": "받는다", "b": "안 받는다"}, {"text": "결혼, 꼭 해야 할까?", "a": "해야 한다", "b": "안 해도 된다"}, {"text": "첫 만남에 늦은 상대, 몇 분까지?", "a": "10분까진 OK", "b": "늦으면 안 됨"}, {"text": "고백은 어떻게?", "a": "직접 만나서", "b": "메시지로"}, {"text": "애인에게 이성 친구가 있다면?", "a": "있어도 된다", "b": "없어야 한다"}, {"text": "애인의 가족 모임, 얼마나 가야 할까?", "a": "자주 간다", "b": "명절만"}, {"text": "이상형이 아닌 사람, 만날 수 있다?", "a": "만난다", "b": "이상형만"}, {"text": "연애 중에도 각자 시간은?", "a": "꼭 필요하다", "b": "늘 같이"}, {"text": "나이 차이, 몇 살까지 괜찮아?", "a": "5살까지", "b": "상관없다"}, {"text": "애인의 연봉, 언제 알고 싶어?", "a": "사귀자마자", "b": "결혼 얘기 때"}, {"text": "애인과 나, 연애 경험은?", "a": "비슷해야 해", "b": "상관없다"}, {"text": "연애 공백기가 길어진다면?", "a": "괜찮다", "b": "못 견딘다"}];
const HOUR = 3_600_000;
const START = Date.parse('2026-11-30T00:00:00Z');
// 지금 주의 시작일(월요일, KST 정오 기준)
function weekStart(ms = now()): string | null {
  const day = Date.parse(new Date(ms + 9 * HOUR - 12 * HOUR).toISOString().slice(0, 10) + 'T00:00:00Z');
  if (day < START) return null;
  const w = Math.floor((day - START) / (7 * 86_400_000));
  return new Date(START + w * 7 * 86_400_000).toISOString().slice(0, 10);
}
function seqFor(week: string): number {
  const n = Math.floor((Date.parse(week + 'T00:00:00Z') - START) / (7 * 86_400_000));
  return ((n % TOPICS.length) + TOPICS.length) % TOPICS.length;
}
function hash(s: string): number { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h >>> 0; }
// 다른 회원들이 고른 수 — 주마다 고정된 가짜 숫자(시연판은 사람이 적어서)
const basePicks = (week: string, side: 'a' | 'b') => 40 + (hash(`topic:${week}:${side}`) % 90);

function topic(): Row | null {
  const week = weekStart();
  if (!week) return null;
  const seq = seqFor(week);
  const q = TOPICS[seq];
  const viewer = uid();
  const mine = viewer ? table('weekly_topic_picks').find((p) => p.user_id === viewer && p.week === week) : undefined;
  const count = (side: 'a' | 'b') => basePicks(week, side) + table('weekly_topic_picks').filter((p) => p.week === week && p.choice === side).length;
  const posts = (side: 'a' | 'b') => table('lounge_posts').filter((p) => p.topic_week === week && p.topic_choice === side).length;
  const ends = new Date(Date.parse(week + 'T00:00:00Z') + 7 * 86_400_000 + 12 * HOUR - 9 * HOUR).toISOString();
  return { week, seq, text: q.text, a: q.a, b: q.b, ends_at: ends, choice: mine?.choice ?? null, picks: { a: count('a'), b: count('b') }, posts: { a: posts('a'), b: posts('b') } };
}

export const rpc: Record<string, (args: any) => any> = {
  get_weekly_topic: () => topic(),
  pick_weekly_topic: ({ p_choice }: { p_choice: 'a' | 'b' }) => {
    const viewer = uid();
    if (!viewer) throw Object.assign(new Error('로그인이 필요해요'), { code: '42501' });
    const week = weekStart();
    if (!week) return null;
    if (p_choice !== 'a' && p_choice !== 'b') throw Object.assign(new Error('invalid choice'), { code: '22023' });
    if (!table('weekly_topic_picks').some((p) => p.user_id === viewer && p.week === week)) {
      insertRows('weekly_topic_picks', { user_id: viewer, week, seq: seqFor(week), choice: p_choice });
    }
    return topic();
  },
};

// 글의 주제 열(실제 0198 트리거) — 앱이 보낸 topic_week가 이번 주이고 글쓴이가 그 주에 골랐을 때만 남기고, 답 · 답 글자를 채운다
onRowChange((e) => {
  if (e.type !== 'INSERT' || e.table !== 'lounge_posts') return;
  const r = e.row;
  const week = weekStart();
  const pick = r.topic_week && r.topic_week === week ? table('weekly_topic_picks').find((p) => p.user_id === r.author_id && p.week === week) : undefined;
  if (!pick) { r.topic_week = null; r.topic_seq = null; r.topic_choice = null; r.topic_answer = null; return; }
  const q = TOPICS[pick.seq];
  r.topic_seq = pick.seq; r.topic_choice = pick.choice; r.topic_answer = pick.choice === 'a' ? q.a : q.b;
});

