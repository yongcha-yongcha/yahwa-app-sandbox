// 야화 시연판 — 인연 홈 세로 피드(12-18 시안)의 새 섹션 목업. 앱은 get_home_feed 하나로 받는다(src/lib/homeFeed.ts).
// 사람은 목업 인물(내 성별의 반대)을 돌려 쓰고, 글·문장은 시안 문구를 그 사람들에게 붙였다.
import { ME_ID, me, now, table, uid, updateRows, type Row } from '../db';
import type { Scenario } from '../scenario';
import { rpc as affinity, feedFreeAll, feedFreeIds } from './affinity';

const H = 3600_000;
const iso = (msAgo: number) => new Date(now() - msAgo).toISOString();

function others(): Row[] {
  const g = me()?.gender ?? 'M';
  return table('users').filter((u) => u.id !== ME_ID && u.gender && u.gender !== g && !u.affinity_hidden);
}
const tagsOf = (id: string): string[] => table('user_hashtags').find((r) => r.user_id === id)?.tags ?? [];
const base = (u: Row) => ({ user_id: u.id, nickname: u.nickname, age: u.age ?? null, region: u.region ?? null, photo: u.photos?.[0] ?? null });
const pick = <T,>(arr: T[], i: number): T => arr[i % arr.length];

// 시연도구 상황 — 섹션 빈 상태를 볼 수 있게
const state = { noVisitors: false, fewRanking: false };
// 피드 상황(QA) — 가득(기본) · 비어 있음 · 조금 · 많음 · 긴 글자 · 후보 적음(순위 숨김) · 불러오기 실패
type FeedMode = 'full' | 'empty' | 'sparse' | 'many' | 'long' | 'smallPool' | 'error';
let mode: FeedMode = 'full';
const LONG = '아주아주아주긴닉네임을가진사람입니다정말로';
const LONG_LINE = '이 문장은 화면에서 줄이 넘칠 때 어떻게 보이는지 확인하려고 일부러 아주 길게 쓴 문장이에요. 줄임표로 잘리는지, 옆의 사진이나 버튼을 밀어내지 않는지, 카드 높이가 이상하게 늘어나지 않는지 봐 주세요.';
function applyMode(f: any, ppl: Row[]) {
  if (mode === 'full') return f;
  if (mode === 'empty') return { ...f, visitors: [], ranking: { like: [], letter: [], story: [], rising: [] }, sentence: null, online: [], taste: null, fresh: [], posts: [], seen: [] };
  if (mode === 'smallPool') return { ...f, ranking_pool: 12 };
  if (mode === 'sparse') return {
    ...f,
    visitors: f.visitors.slice(0, 2).map((v: any) => ({ ...v, fresh: false, scene: null, verified: false })),
    ranking: { like: f.ranking.like.slice(0, 1), letter: [], story: f.ranking.story.slice(0, 2), rising: [] },
    online: f.online.slice(0, 3).map((o: any, i: number) => ({ ...o, tags: i ? [] : o.tags, line: i === 1 ? null : o.line, balance_chip: null })),
    taste: { ...f.taste, rows: f.taste.rows.slice(3, 4), picks: [] },
    fresh: f.fresh.slice(0, 4),
    posts: f.posts.slice(0, 1).map((p: any) => ({ ...p, thumb: null, likes: 0, comments: 0 })),
    seen: f.seen.slice(0, 1),
  };
  if (mode === 'many') {
    const all = ppl.map((u, i) => ({ ...base(u), i }));
    return {
      ...f,
      visitors: all.map((b) => ({ ...b, viewed_at: iso((b.i * 2 + 0.05) * H), fresh: b.i < 7, scene: ppl[b.i].intro_want ?? null, verified: b.i % 2 === 0 })),
      ranking: Object.fromEntries(Object.keys(f.ranking).map((k) => [k, all.slice(0, 10).map((b) => ({ ...b, label: b.i < 4 ? `TOP ${b.i * 5 + 1}%` : `${30 - b.i}명`, top: b.i < 4 }))])),
      online: all.map((b) => ({ ...b, tags: tagsOf(b.user_id), line: ppl[b.i].intro_want ?? null, balance_chip: f.online[b.i % f.online.length]?.balance_chip ?? null })),
      taste: { ...f.taste, rows: all.map((b) => ({ ...b, line: b.i % 2 ? null : TASTE_LINES[b.i % 3][0], question: b.i % 2 ? null : TASTE_LINES[b.i % 3][1], tags: TASTE_TAGS[b.i % 5] })) },
      fresh: all.map((b) => ({ ...b, joined_days: b.i % 7 })),
      seen: all,
    };
  }
  // long — 긴 닉네임 · 긴 문장 · 긴 제목 · 나이와 지역 없음
  const lp = (x: any, i: number) => ({ ...x, nickname: LONG, age: i % 2 ? null : x.age, region: i % 2 ? null : '충청남도 천안시 서북구 성성동' });
  return {
    ...f,
    visitors: f.visitors.map((v: any, i: number) => ({ ...lp(v, i), scene: LONG_LINE })),
    ranking: Object.fromEntries(Object.entries(f.ranking).map(([k, l]) => [k, (l as any[]).map(lp)])),
    sentence: { ...lp(f.sentence, 0), question: LONG_LINE.slice(0, 70), answer: LONG_LINE },
    online: f.online.map((o: any, i: number) => ({ ...lp(o, i), line: LONG_LINE, tags: ['두번째약속은천천히', '천천히스며드는', '리액션부자'] })),
    taste: { ...f.taste, rows: f.taste.rows.map((r: any, i: number) => ({ ...lp(r, i), line: r.line ? LONG_LINE : null, tags: r.line ? r.tags : ['두번째약속은천천히', '천천히스며드는', '리액션부자', '호탕한웃음', '긍정적인편'] })) },
    fresh: f.fresh.map(lp),
    posts: f.posts.map((p: any) => ({ ...p, title: LONG_LINE, likes: 12345, comments: 6789 })),
    seen: f.seen.map(lp),
  };
}

// 오늘의 주제 '성격' — 질문에 답한 사람 셋(문장 줄) + 답이 없는 사람 둘(태그 줄)
const TASTE_LINES: [string, string][] = [
  ['제 박수 소리는 뒤에서도 바로 알아듣는대요.', '친구들이 말하는 나는 어떤 사람인가요?'],
  ['한참 있다가 생각나서 웃게 되는 농담을 잘한대요.', '친구들이 말하는 나는 어떤 사람인가요?'],
  ['건물 위에 적힌 연도를 보면 그때 사진을 찾아봐요.', '나와 빠르게 친해지는 방법은?'],
];
const TASTE_TAGS = [['리액션부자'], ['조용한유머'], ['호기심많음'], ['호탕한웃음', '잘들어주는'], ['리액션부자', '긍정적인편', '차분한편']];
const PICKS = [
  { label: '이야기하는 맛이 나게 반응해 주는 사람', tag: '리액션부자' },
  { label: '툭 던진 한마디가 재밌는 사람', tag: '조용한유머' },
  { label: '새로운 것에 눈이 반짝이는 사람', tag: '호기심많음' },
  { label: '웃음소리까지 시원한 사람', tag: '호탕한웃음' },
  { label: '좋은 쪽을 먼저 보는 사람', tag: '긍정적인편' },
];
const RANK_LABELS: Record<string, string[]> = {
  like: ['TOP 3%', 'TOP 6%', 'TOP 6%', 'TOP 12%'],
  letter: ['TOP 4%', 'TOP 18%', '9명', '7명'],
  story: ['TOP 5%', 'TOP 9%', 'TOP 15%', '6명'],
  rising: ['TOP 2%', 'TOP 8%', 'TOP 11%', 'TOP 19%'],
};

// 잠긴 사람 표시(실제 0208 get_home_feed) — 나를 본 사람 · 주목받은 인연 · 새로 가입한 인연만. 이름 · 나이 · 사는 곳 · 한 장면은 서버가 뺀다
function lockFeed(f: any) {
  if (!f || feedFreeAll()) return f;
  const free = feedFreeIds();
  const lock = (list: any[]) => list.map((p) => (free.has(p.user_id) ? { ...p, locked: false } : { ...p, locked: true, nickname: '', age: null, region: null, scene: null }));
  return { ...f, visitors: lock(f.visitors), fresh: lock(f.fresh), ranking: Object.fromEntries(Object.entries(f.ranking).map(([k, l]) => [k, lock(l as any[])])) };
}

function homeFeed() {
  if (mode === 'error') throw new Error('demo: 피드를 불러오지 못했어요');
  const viewer = uid();
  const ppl = others();
  if (!ppl.length) return null;
  const myTags = viewer ? tagsOf(ME_ID) : [];

  // 나를 본 사람 — 최근 24시간, 최근 순. 앞의 셋은 아직 확인하지 않은 방문
  const seenVisits = new Set<string>((me()?.demo_visits_seen as string[] | undefined) ?? []);
  const visitAgo = [0.05, 2, 5, 10, 15];
  const visitors = state.noVisitors ? [] : visitAgo.map((h, i) => {
    const u = pick(ppl, i);
    return { ...base(u), viewed_at: iso(h * H), fresh: i < 3 && !seenVisits.has(u.id), scene: u.intro_want ?? u.headline ?? null, verified: true };
  });

  // 이번 주 주목받은 인연 — 탭마다 4명. 상위 20% 밖은 인원으로
  const ranking: Record<string, Row[]> = {};
  for (const [k, labels] of Object.entries(RANK_LABELS)) {
    if (k === 'rising' && state.fewRanking) { ranking[k] = []; continue; }
    const off = { like: 2, letter: 4, story: 1, rising: 3 }[k] ?? 0;
    ranking[k] = labels.map((label, i) => ({ ...base(pick(ppl, off + i)), label, top: label.startsWith('TOP') }));
  }

  // 오늘의 한 문장 — 낮엔 "오늘의 한 문장", 18시부터 "오늘 밤의 한 문장"(앱이 시각으로 고른다)
  const su = pick(ppl, 5);
  const sentence = { ...base(su), question: '친구들이 말하는 나는 어떤 사람인가요?', answer: '학교 앞 분식집을 찾아 친구들을 데리고 다니던 반장이었대요.' };

  // 오늘 접속한 인연 — 접속 순, 태그 · 소개 한 줄 · 오늘 밸런스 답
  const chips: { user_id: string; chip: string }[] = affinity.get_balance_chips({ p_ids: ppl.slice(0, 6).map((u) => u.id) }) ?? [];
  const online = ppl.slice(0, 6).map((u, i) => ({
    ...base(u),
    tags: tagsOf(u.id),
    line: u.intro_want ?? u.headline ?? null,
    balance_chip: chips.find((c) => c.user_id === u.id)?.chip ?? null,
  }));

  // 취향별 추천 — 문장 줄 먼저, 태그 줄 나중(각각 공통 태그가 있는 사람 먼저는 앱이 정렬)
  const rows = TASTE_TAGS.map((tags, i) => {
    const u = pick(ppl, i + 1);
    const ln = TASTE_LINES[i];
    return { ...base(u), line: ln?.[0] ?? null, question: ln?.[1] ?? null, tags };
  });

  // 새로 가입한 인연 — 최근 7일, 6명
  const fresh = [0, 0, 1, 2, 4, 6].map((d, i) => ({ ...base(pick(ppl, i + 2)), joined_days: d }));

  // 지금 인기 있는 글 — 공감 + 댓글 순 5개
  const comments = table('lounge_comments');
  const posts = table('lounge_posts')
    .filter((p) => !!p.title)
    .map((p) => ({ id: p.id, title: p.title, likes: p.likes ?? 0, comments: comments.filter((c) => c.post_id === p.id).length, thumb: p.attachments?.[0] ?? null }))
    .sort((a, b) => b.likes + b.comments - (a.likes + a.comments))
    .slice(0, 5);

  // 내가 본 인연 — 추천에서 직접 열어본 프로필(최근 순)
  const seenIds: string[] = [];
  for (const v of [...table('friend_views')].filter((r) => r.user_id === ME_ID).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))) {
    if (!seenIds.includes(v.profile_id)) seenIds.push(v.profile_id);
  }
  const seen = seenIds.map((id) => table('users').find((u) => u.id === id)).filter(Boolean).map((u) => base(u as Row));

  return applyMode({
    my_tags: myTags.length ? myTags : ['리액션부자', '산책메이트', '카페탐방러'],
    visitors,
    ranking,
    ranking_pool: 34,
    sentence,
    online,
    taste: { topic: '성격', rows, picks: PICKS },
    fresh,
    posts,
    seen,
  }, ppl);
}

export const rpc: Record<string, (args: any) => any> = {
  get_home_feed: () => lockFeed(homeFeed()),
  // 나를 본 사람 목록을 닫으면 그 방문은 '확인함'(코랄 테두리가 사라진다)
  mark_visits_seen: ({ p_ids }: { p_ids: string[] }) => {
    const prev: string[] = (me()?.demo_visits_seen as string[] | undefined) ?? [];
    updateRows('users', (u) => u.id === ME_ID, { demo_visits_seen: [...new Set([...prev, ...(p_ids ?? [])])] });
    return null;
  },
};

const setMode = (m: FeedMode, msg: string) => () => { mode = m; return msg; };
export const scenarios: Scenario[] = [
  { id: 'feed-full', group: '인연 홈 피드 상황', label: '가득(기본)', run: setMode('full', '피드를 기본 상태로 돌렸어요') },
  { id: 'feed-empty', group: '인연 홈 피드 상황', label: '전부 비어 있음', hint: '새로 연 서비스처럼 아무 기록이 없을 때', run: setMode('empty', '피드의 모든 섹션을 비웠어요') },
  { id: 'feed-sparse', group: '인연 홈 피드 상황', label: '조금만 있음', hint: '본 사람 2 · 접속 3 · 새 가입 4 · 글 1', run: setMode('sparse', '피드를 조금만 채웠어요') },
  { id: 'feed-many', group: '인연 홈 피드 상황', label: '아주 많음', hint: '본 사람 11 · 순위 10 · 접속 11', run: setMode('many', '피드를 가득 넘치게 채웠어요') },
  { id: 'feed-long', group: '인연 홈 피드 상황', label: '긴 글자', hint: '긴 닉네임 · 긴 문장 · 나이와 지역 없음', run: setMode('long', '긴 글자로 바꿨어요') },
  { id: 'feed-small-pool', group: '인연 홈 피드 상황', label: '후보 20명 미만', hint: '순위 섹션이 숨겨져요', run: setMode('smallPool', '비교 대상을 12명으로 줄였어요') },
  { id: 'feed-error', group: '인연 홈 피드 상황', label: '불러오기 실패', run: setMode('error', '피드를 불러오지 못하게 했어요') },
  { id: 'home-no-visitors', group: '인연 홈', label: '나를 본 사람 없음 ↔ 있음', run: () => { state.noVisitors = !state.noVisitors; return state.noVisitors ? '나를 본 사람을 비웠어요' : '나를 본 사람을 되돌렸어요'; } },
  { id: 'home-few-ranking', group: '인연 홈', label: '급상승 순위 비움 ↔ 채움', run: () => { state.fewRanking = !state.fewRanking; return state.fewRanking ? '급상승 순위를 비웠어요(급상승 탭 빈 상태)' : '급상승 순위를 되돌렸어요'; } },
  { id: 'home-visits-reset', group: '인연 홈', label: '나를 본 사람 다시 새로 보기', run: () => { updateRows('users', (u) => u.id === ME_ID, { demo_visits_seen: [] }); return '방문을 다시 새로 본 것으로 돌렸어요'; } },
];

