// 야화 시연판 — 인연 · 프로필 · 계정 서버 함수(supabase.rpc) 목업.
// 실제 서버(supabase/migrations)의 같은 이름 함수와 같은 모양으로 돌려준다. 모든 쓰기는 목업 DB(db.ts)에 남는다.
// 가격·규칙을 바꿔 보고 싶으면 아래 PRICE · RULE만 고치면 돼요.
import {
  table, insertRows, updateRows, deleteRows, uid, requireUid, me, userById, now, nowIso, touch,
  onRowChange, DemoError, ME_ID, type Row,
} from '../db';
import { PEOPLE, SPARE_IDS } from '../people';
import { fullMeFields, myHeartRows, ALL_GUIDES_SEEN, manAge } from '../seed/users';
import type { Scenario } from '../scenario';
import type { BalanceQuestion, BalanceSide } from '../../components/affinity/balance/content';

// 오늘의 밸런스 질문 — 실제 서버(0196 balance_questions)와 같은 목록 · 순서. 12-01부터 하루(정오~정오)에 한 문제씩 돈다
const BALANCE_QS: BalanceQuestion[] = [{"text": "탕수육, 당신은?","a": {"label": "부먹","sub": "소스를 부어서","chip": "부먹파"},"b": {"label": "찍먹","sub": "소스에 찍어서","chip": "찍먹파"}},{"text": "당신의 하루는?","a": {"label": "아침형","sub": "해 뜨면 쌩쌩","chip": "아침형"},"b": {"label": "저녁형","sub": "밤에 살아나","chip": "저녁형"}},{"text": "첫 만남은?","a": {"label": "낮","sub": "밝을 때 카페","chip": "낮데이트파"},"b": {"label": "밤","sub": "저녁에 한잔","chip": "밤데이트파"}},{"text": "주말 데이트는?","a": {"label": "동네","sub": "편한 단골집","chip": "동네파"},"b": {"label": "핫플","sub": "요즘 뜨는 곳","chip": "핫플파"}},{"text": "연애할 때 연락은?","a": {"label": "자주","sub": "틈틈이 일상 공유","chip": "자주파"},"b": {"label": "가끔","sub": "만나서 몰아서","chip": "가끔파"}},{"text": "하루 동안 초능력이 생긴다면?","a": {"label": "순간이동","sub": "어디든 바로","chip": "순간이동파"},"b": {"label": "투명인간","sub": "아무도 모르게","chip": "투명인간파"}},{"text": "알람이 울리면?","a": {"label": "바로","sub": "한 번에 벌떡","chip": "칼기상파"},"b": {"label": "5분만","sub": "조금만 더…","chip": "5분만파"}},{"text": "민트초코, 당신은?","a": {"label": "민초","sub": "상쾌하고 달콤해","chip": "민초파"},"b": {"label": "반민초","sub": "치약 맛이야","chip": "반민초파"}},{"text": "기념일은?","a": {"label": "챙긴다","sub": "100일 · 1주년 꼭","chip": "기념일파"},"b": {"label": "평소에","sub": "매일이 기념일","chip": "평소파"}},{"text": "여행 일정은?","a": {"label": "빽빽","sub": "하나라도 더","chip": "알찬파"},"b": {"label": "느슨","sub": "쉬는 게 여행","chip": "여유파"}},{"text": "휴대폰 배터리는?","a": {"label": "꽉 채워","sub": "수시로 충전","chip": "완충파"},"b": {"label": "끝까지","sub": "빨간불까지 버티기","chip": "버티기파"}},{"text": "데이트 코스는?","a": {"label": "짜 온다","sub": "동선까지 완벽","chip": "계획파"},"b": {"label": "그때그때","sub": "발길 닿는 대로","chip": "즉흥파"}},{"text": "붕어빵, 어디부터?","a": {"label": "머리","sub": "머리부터 덥석","chip": "머리파"},"b": {"label": "꼬리","sub": "꼬리부터 바삭","chip": "꼬리파"}},{"text": "시간 여행을 한다면?","a": {"label": "과거","sub": "그때로 돌아가기","chip": "과거파"},"b": {"label": "미래","sub": "앞날 미리 보기","chip": "미래파"}},{"text": "내 방은?","a": {"label": "깔끔","sub": "모든 게 제자리","chip": "정리파"},"b": {"label": "자유","sub": "어디 있는지 다 알아","chip": "자유파"}},{"text": "붕어빵 속은?","a": {"label": "팥","sub": "역시 근본","chip": "팥붕파"},"b": {"label": "슈크림","sub": "부드럽게 달콤","chip": "슈붕파"}},{"text": "좋아하는 사람이 생기면?","a": {"label": "먼저","sub": "내가 먼저 다가가","chip": "직진파"},"b": {"label": "기다린다","sub": "신호를 기다려","chip": "기다림파"}},{"text": "훌쩍 떠난다면?","a": {"label": "바다","sub": "파도 소리","chip": "바다파"},"b": {"label": "산","sub": "숲 냄새","chip": "산파"}},{"text": "다퉜을 때","a": {"label": "바로","sub": "그날 바로 풀기","chip": "바로파"},"b": {"label": "천천히","sub": "생각 정리 후 대화","chip": "시간파"}},{"text": "샤워는 언제?","a": {"label": "아침","sub": "개운하게 시작","chip": "아침샤워파"},"b": {"label": "저녁","sub": "하루를 씻어내고","chip": "저녁샤워파"}},{"text": "라면 면발은?","a": {"label": "꼬들면","sub": "살짝 덜 익혀서","chip": "꼬들파"},"b": {"label": "퍼진면","sub": "푹 익혀서","chip": "퍼진면파"}},{"text": "급하지 않은 연락은?","a": {"label": "전화","sub": "목소리가 편해","chip": "전화파"},"b": {"label": "문자","sub": "글이 편해","chip": "문자파"}},{"text": "평생 하나만 먹는다면?","a": {"label": "밥","sub": "한식이 최고","chip": "밥파"},"b": {"label": "빵","sub": "빵 없인 못 살아","chip": "빵파"}},{"text": "데이트 비용은?","a": {"label": "번갈아","sub": "이번엔 내가","chip": "번갈아파"},"b": {"label": "모아서","sub": "데이트 통장","chip": "통장파"}},{"text": "치킨 시킬 때?","a": {"label": "양념","sub": "달콤하게 버무린","chip": "양념파"},"b": {"label": "후라이드","sub": "바삭한 그대로","chip": "후라이드파"}},{"text": "애정 표현은?","a": {"label": "말로","sub": "좋아한다고 자주","chip": "표현파"},"b": {"label": "행동으로","sub": "챙겨주는 걸로","chip": "행동파"}},{"text": "여행지에서 하루","a": {"label": "호캉스","sub": "좋은 숙소에서 쉬기","chip": "호캉스파"},"b": {"label": "관광","sub": "많이 보고 걷기","chip": "관광파"}},{"text": "메시지가 오면?","a": {"label": "바로","sub": "보자마자 답장","chip": "칼답파"},"b": {"label": "천천히","sub": "여유 있게 답장","chip": "느긋파"}},{"text": "중국집에서 고민 끝에","a": {"label": "짜장","sub": "달콤 고소하게","chip": "짜장파"},"b": {"label": "짬뽕","sub": "얼큰 시원하게","chip": "짬뽕파"}},{"text": "쉬는 날엔?","a": {"label": "집콕","sub": "집이 최고야","chip": "집콕파"},"b": {"label": "나들이","sub": "밖으로 나가야지","chip": "나들이파"}},{"text": "연애 중 휴대폰은?","a": {"label": "오픈","sub": "숨길 게 없어","chip": "오픈파"},"b": {"label": "각자","sub": "서로의 영역 존중","chip": "각자파"}},{"text": "한겨울에도 커피는?","a": {"label": "아아","sub": "얼죽아 그 자체","chip": "아아파"},"b": {"label": "따아","sub": "따뜻하게 호호","chip": "따아파"}},{"text": "만남은?","a": {"label": "자주","sub": "짧게라도 자주","chip": "자주봄파"},"b": {"label": "길게","sub": "주말에 하루 종일","chip": "주말파"}},{"text": "여행 짐은?","a": {"label": "가볍게","sub": "백팩 하나","chip": "미니멀파"},"b": {"label": "넉넉히","sub": "혹시 몰라서","chip": "만반파"}},{"text": "잠을 고를 수 있다면?","a": {"label": "4시간","sub": "짧게 자도 쌩쌩","chip": "쇼트슬리퍼"},"b": {"label": "10시간","sub": "푹 자고 행복","chip": "꿀잠파"}},{"text": "더 좋은 계절은?","a": {"label": "여름","sub": "쨍하고 뜨거운","chip": "여름파"},"b": {"label": "겨울","sub": "춥지만 포근한","chip": "겨울파"}},{"text": "매운 음식, 당신은?","a": {"label": "맵게","sub": "매울수록 신나","chip": "맵부심파"},"b": {"label": "순하게","sub": "맛있게 맵게만","chip": "순한맛파"}},{"text": "고깃집에서 집게는?","a": {"label": "내가","sub": "굽는 게 재밌어","chip": "집게파"},"b": {"label": "맡긴다","sub": "먹는 담당","chip": "먹방파"}},{"text": "영화 볼 때?","a": {"label": "영화관","sub": "큰 화면 큰 소리","chip": "영화관파"},"b": {"label": "집에서","sub": "누워서 편하게","chip": "집영화파"}},{"text": "연애는?","a": {"label": "공개","sub": "주변에 자랑","chip": "공개파"},"b": {"label": "비밀","sub": "우리끼리만","chip": "비밀파"}},{"text": "공항에는?","a": {"label": "일찍","sub": "3시간 전 도착","chip": "일찍파"},"b": {"label": "딱 맞게","sub": "아슬아슬하게","chip": "스릴파"}},{"text": "오늘 저녁 외식이라면?","a": {"label": "고기","sub": "지글지글 구워서","chip": "고기파"},"b": {"label": "회","sub": "싱싱하게 한 점","chip": "회파"}},{"text": "운동은 어디서?","a": {"label": "실내","sub": "헬스 · 필라테스","chip": "실내파"},"b": {"label": "야외","sub": "러닝 · 등산","chip": "야외파"}},{"text": "하나만 할 수 있다면?","a": {"label": "동물 말","sub": "반려동물과 수다","chip": "동물말파"},"b": {"label": "외국어","sub": "세상 모든 언어","chip": "외국어파"}},{"text": "장거리 연애, 가능?","a": {"label": "가능","sub": "마음만 있으면","chip": "가능파"},"b": {"label": "어려워","sub": "가까이 있어야","chip": "근거리파"}},{"text": "피자 테두리는?","a": {"label": "먹는다","sub": "끝까지 남김없이","chip": "테두리파"},"b": {"label": "남긴다","sub": "속만 쏙쏙","chip": "속살파"}},{"text": "사랑이 시작되는 건?","a": {"label": "첫눈에","sub": "첫인상이 전부","chip": "첫눈파"},"b": {"label": "천천히","sub": "알아갈수록 스며들게","chip": "스며듦파"}},{"text": "같이 산다면?","a": {"label": "강아지","sub": "꼬리 흔드는 다정함","chip": "강아지파"},"b": {"label": "고양이","sub": "도도한 매력","chip": "고양이파"}},{"text": "휴가는?","a": {"label": "몰아서","sub": "한 번에 길게","chip": "몰아쓰기파"},"b": {"label": "쪼개서","sub": "짧게 자주","chip": "쪼개기파"}},{"text": "국밥은?","a": {"label": "따로","sub": "밥은 따로","chip": "따로파"},"b": {"label": "말아서","sub": "처음부터 국에","chip": "말아파"}},{"text": "노래방에서 나는?","a": {"label": "부른다","sub": "마이크는 내 거","chip": "마이크파"},"b": {"label": "듣는다","sub": "탬버린 담당","chip": "탬버린파"}},{"text": "깜짝 이벤트는?","a": {"label": "좋아","sub": "설레는 서프라이즈","chip": "서프라이즈파"},"b": {"label": "미리","sub": "미리 말해줘","chip": "예고파"}},{"text": "일요일 밤엔?","a": {"label": "준비","sub": "내일을 미리","chip": "준비파"},"b": {"label": "논다","sub": "주말은 끝까지","chip": "끝까지파"}},{"text": "끌리는 사람은?","a": {"label": "비슷한","sub": "말이 잘 통하는","chip": "닮은꼴파"},"b": {"label": "반대인","sub": "나를 채워주는","chip": "반대파"}},{"text": "아침밥은?","a": {"label": "먹는다","sub": "든든하게 시작","chip": "아침밥파"},"b": {"label": "거른다","sub": "잠이 더 소중해","chip": "늦잠파"}},{"text": "멋진 풍경 앞에서","a": {"label": "찍는다","sub": "남는 건 사진","chip": "사진파"},"b": {"label": "본다","sub": "눈에 담기","chip": "눈으로파"}},{"text": "여행지에서 밥은?","a": {"label": "맛집","sub": "줄 서도 유명한 곳","chip": "맛집파"},"b": {"label": "골목집","sub": "현지인 단골집","chip": "골목파"}},{"text": "딱 하나만 고르면?","a": {"label": "단맛","sub": "달콤한 게 최고","chip": "단맛파"},"b": {"label": "짠맛","sub": "짭짤한 게 최고","chip": "짠맛파"}},{"text": "선물 고를 때","a": {"label": "실용","sub": "필요한 걸로","chip": "실용파"},"b": {"label": "감성","sub": "의미 있는 걸로","chip": "감성파"}},{"text": "받고 싶은 건?","a": {"label": "편지","sub": "마음 담은 글","chip": "편지파"},"b": {"label": "선물","sub": "손에 쥐는 마음","chip": "선물파"}}];
const BALANCE_START = Date.parse('2026-12-01T00:00:00Z');
function balanceQ(day: string): BalanceQuestion {
  const n = Math.floor((Date.parse(day + 'T00:00:00Z') - BALANCE_START) / 86_400_000);
  return BALANCE_QS[((n % BALANCE_QS.length) + BALANCE_QS.length) % BALANCE_QS.length];
}

// ── 가격 · 규칙(리프 정책 v2 · 0187) ─────────────────────────────────────────
const EVENT_UNTIL = Date.parse('2027-01-01T00:00:00+09:00');   // 연말까지 오픈 특별가
const RULE = {
  deckSize: 8,             // 오늘의 인연 인원
  extraPerBuy: 2,          // 추가 소개 한 번에 받는 인원
  freeViewsPerDay: 10,     // 상세 무료 열람(덱 밖에서 연 프로필)
  overViewCost: 100,       // 무료 열람을 넘긴 뒤 1명당 리프
  contactCost: 100,        // 연락처 보기(예전 '오늘의 친구')
  unlockProfileCost: 30,   // 예전 잠금 해제
  missionLike: 5,          // 하루 첫·두 번째 관심 보상
  missionDeckRead: 3,      // 오늘의 인연 8명 모두 읽기 보상
  mindPhotoDays: 7,        // 마음함 사진이 선명한 기간
};
function priceTable(female: boolean, event: boolean) {
  const letter = female ? (event ? 5 : 15) : (event ? 15 : 45);
  const invite = female ? (event ? 8 : 25) : (event ? 25 : 70);
  return { letter, reply: letter, invite, upgrade: invite - letter, extra: 20, exchange: 10, mind_photo: 10 };
}
const eventOn = () => now() < EVENT_UNTIL;
const price = (k: keyof ReturnType<typeof priceTable>) => priceTable(me()?.gender === 'F', eventOn())[k];

// ── 날짜 · 공통 도우미 ──────────────────────────────────────────────────────
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const kstDate = (ms = now()) => new Date(ms + 9 * HOUR).toISOString().slice(0, 10);          // 한국 날짜
const batchDate = (ms = now()) => new Date(ms + 9 * HOUR - 12 * HOUR).toISOString().slice(0, 10);  // 정오 기준 배치 날짜
const kstHour = () => new Date(now() + 9 * HOUR).getUTCHours();
const opposite = (g: any): 'M' | 'F' | null => (g === 'F' ? 'M' : g === 'M' ? 'F' : null);
const isMe = (r: Row) => r.id === ME_ID;

function myRow(): Row {
  requireUid();
  const u = me();
  if (!u) throw new DemoError('로그인이 필요해요', 'not_authenticated');
  return u;
}
const eligible = (u?: Row) => !!u && !!u.profile_completed && !u.affinity_suspended;
function setMe(patch: Row) { updateRows('users', isMe, { ...patch, updated_at: nowIso() }); }

// 리프 차감(실제 charge_leaf_flat) — 부족하면 53100
function chargeLeaf(amount: number, reason: string, meta: Row = {}) {
  const u = myRow();
  if ((u.leaf_balance ?? 0) < amount) throw new DemoError('리프가 부족해요', '53100');
  setMe({ leaf_balance: (u.leaf_balance ?? 0) - amount });
  insertRows('transactions', { user_id: ME_ID, kind: 'unlock', amount: -amount, provider: 'system', meta: { reason, currency: 'leaf', ...meta } });
}

// 무료 리프 미션 지급(실제 grant_mission_reward) — 오늘 이미 받았으면 false
export function grantMission(mission: string, amount: number): boolean {
  const day = kstDate();
  if (table('reward_grants').some((r) => r.user_id === ME_ID && r.day === day && r.mission === mission)) return false;
  insertRows('reward_grants', { user_id: ME_ID, day, mission, amount });
  const u = me();
  setMe({ leaf_balance: (u?.leaf_balance ?? 0) + amount });
  insertRows('transactions', {
    user_id: ME_ID, kind: 'gift', amount, provider: 'event', provider_tx_id: `mission:${mission}:${ME_ID}:${day}`,
    meta: { feature: 'mission', mission, date: day, currency: 'leaf' },
    // 앱이 .eq('meta->>feature', 'mission')으로 찾는데 목업 조회기는 JSON 안을 못 봐서 같은 값을 칸으로도 둔다
    'meta->>feature': 'mission',
  });
  return true;
}

// ── 프로필 행(실제 friend_profile_rows) ───────────────────────────────────
const featuredIds = () => new Set(table('featured_profiles').map((r) => r.user_id));
function myApprovedCredentials(): Row[] {
  return table('profile_credentials').filter((c) => c.user_id === ME_ID && c.status === 'approved')
    .map((c) => ({ kind: c.kind, label: c.label, year: c.ref_year ?? null, verified_at: c.reviewed_at }));
}
const CRED_ORDER = ['school', 'company', 'income'];
function profileRow(u: Row, feat = featuredIds()): Row {
  const creds = (u.id === ME_ID ? myApprovedCredentials() : (u.demo_credentials ?? []).map((c: Row) => ({ kind: c.kind, label: c.label, year: null, verified_at: u.created_at })))
    .sort((a: Row, b: Row) => CRED_ORDER.indexOf(a.kind) - CRED_ORDER.indexOf(b.kind));
  return {
    user_id: u.id, nickname: u.nickname, age: u.age ?? null, gender: u.gender ?? null, region: u.region ?? null,
    headline: u.headline ?? null, photos: u.photos ?? [], mbti: u.mbti ?? null, height: u.height ?? null,
    smoking: u.smoking ?? null, drinking: u.drinking ?? null,
    intro_want: u.intro_want ?? null, intro_interest: u.intro_interest ?? null, intro_hobby: u.intro_hobby ?? null,
    created_at: u.created_at, univ_name: u.univ_name ?? null, job: u.job ?? null, religion: u.religion ?? null,
    politics: u.politics_public ? (u.politics ?? null) : null,
    extra_answers: u.extra_answers ?? [], education: u.education ?? null,
    featured: feat.has(u.id),
    basic_verified: !!u.gender && !!u.age_locked && !!String(u.phone ?? '').trim(),
    credentials: creds,
    // 오늘의 밸런스 — 오늘 참여한 사람이면 그 사람이 고른 답의 칩 문구(참여 안 했으면 null). 내 답과 같든 다르든 보인다
    balance_chip: u.id === ME_ID ? null : balanceChipOf(u.id),
  };
}
// 시연판의 다른 회원들이 오늘 고른 답 — 85%가 참여하고 답은 반반(배치 · 사람마다 고정). 밸런스로 소개받은 사람은 내 답과 같다
function theirBalance(id: string, mine: Row | undefined): BalanceSide | null {
  if (mine?.profile_id === id) return mine.choice;
  let h = hash(`balance:${batchDate()}:${id}`);
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;   // 비슷한 id끼리 답이 쏠리지 않게 섞는다
  if (h % 100 >= 85) return null;
  return (h >>> 7) % 2 ? 'b' : 'a';
}
function balanceChipOf(id: string): string | null {
  const viewer = uid();
  const mine = viewer ? table('balance_picks').find((b) => b.user_id === viewer && b.day === batchDate()) : undefined;
  const side = theirBalance(id, mine);
  return side ? balanceQ(batchDate())[side].chip : null;
}
// 보여 줄 수 있는 사람만(프로필 완성 · 공개 중지 아님 · 숨김 아님)
function rowsFor(ids: string[], includeHidden: boolean): Row[] {
  const feat = featuredIds();
  const viewer = uid();
  return ids.map((id) => userById(id))
    .filter((u): u is Row => !!u && u.id !== viewer && !!u.profile_completed && !u.affinity_suspended && (includeHidden || !u.affinity_hidden))
    .map((u) => profileRow(u, feat));
}

function myBalancePick(): Row | undefined {
  const viewer = uid();
  return viewer ? table('balance_picks').find((b) => b.user_id === viewer && b.day === batchDate()) : undefined;
}
function myBalanceChip(): string | null {
  const p = myBalancePick();
  return p ? balanceQ(batchDate())[p.choice as BalanceSide].chip : null;
}
function myBalance(): Row | null {
  if (!uid() || !eligible(me())) return null;
  const day = batchDate();
  const q = balanceQ(day);
  const p = myBalancePick();
  const prof = p?.profile_id ? rowsFor([p.profile_id], true)[0] ?? null : null;
  return { day, question: q, choice: p?.choice ?? null, chip: p ? q[p.choice as BalanceSide].chip : null, profile: prof, ever_picked: table('balance_picks').some((b) => b.user_id === uid()) };
}

// ── 오늘의 인연 배치(실제 deck_candidates · deck_pick · ensure_deck_batch) ─────────
function hash(s: string): number { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h >>> 0; }
function exchangedIds(): Set<string> {
  const me_ = uid();
  return new Set(table('profile_exchanges')
    .filter((e) => (e.requester_id === me_ || e.target_id === me_) && (e.status === 'accepted' || e.status === 'released'))
    .map((e) => (e.requester_id === me_ ? e.target_id : e.requester_id)));
}
function likedIds(): Set<string> {
  return new Set([
    ...table('interests').filter((i) => i.sender_id === ME_ID).map((i) => i.receiver_id),
    ...table('letters').filter((l) => l.sender_id === ME_ID).map((l) => l.receiver_id),
  ]);
}
// 본 사람 → 마지막으로 본 날짜
function seenDates(): Map<string, string> {
  const m = new Map<string, string>();
  const add = (pid: string, d: string) => { if (!m.has(pid) || (m.get(pid) as string) < d) m.set(pid, d); };
  table('friend_views').filter((r) => r.user_id === ME_ID).forEach((r) => add(r.profile_id, r.viewed_on));
  table('deck_views').filter((r) => r.user_id === ME_ID).forEach((r) => add(r.profile_id, r.batch_date));
  table('deck_reveals').filter((r) => r.user_id === ME_ID).forEach((r) => add(r.profile_id, r.batch_date));
  table('friend_deck_extras').filter((r) => r.user_id === ME_ID).forEach((r) => add(r.profile_id, r.day));
  return m;
}
// 피드 전체가 무료인 회원 — 여성 회원은 가림도 과금도 없다(0208)
export const feedFreeAll = () => me()?.gender === 'F';
// 피드에서 리프 없이 열리는 사람(0208) — 오늘 열어 본 사람 · 오늘 밸런스로 소개받은 사람 · 리프로 연 지 7일 이내.
// 실제는 오늘 소개받은 사람 전부와 최근 7일 안에 호감 · 편지를 주고받은 사람도 무료다. 시연판은 가짜 인물 대부분이
// 오늘의 인연 · 편지로 얽혀 있어 그러면 거의 다 무료가 되므로, 그 둘은 뺐다(가림과 리프 확인 창을 볼 수 있게)
export function feedFreeIds(): Set<string> {
  const batch = batchDate();
  const since = now() - 7 * 24 * HOUR;
  const mine = (t: string) => table(t).filter((r) => r.user_id === ME_ID);
  return new Set<string>([
    ...mine('friend_views').filter((r) => r.viewed_on >= batch),
    ...mine('deck_views').filter((r) => r.batch_date >= batch),
    ...mine('deck_reveals').filter((r) => r.batch_date >= batch),
    ...mine('balance_picks').filter((r) => r.day >= batch && r.profile_id),
    ...mine('home_feed_unlocks').filter((r) => Date.parse(r.created_at) >= since),
  ].map((r) => r.profile_id));
}
const norm = (s: string) => String(s ?? '').replace(/\s+/g, '');
const LEGACY_REGIONS = ['서울/강남', '서울/성동', '서울/마포', '서울/송파', '경기/수원', '경기/용인', '경기/성남', '경기/화성'];
function regionMatch(region: string | null, wanted: string[]): boolean {
  if (!region) return false;
  const mine = norm(region);
  return wanted.some((w0) => {
    const w = norm(w0);
    if (w === mine) return true;
    if (!w.includes('/') && w === mine.split('/')[0]) return true;
    return w.includes('/') && w.split('/')[1] === '기타' && w.split('/')[0] === mine.split('/')[0] && !LEGACY_REGIONS.includes(mine);
  });
}
const anyPref = (v: any) => !!v && v !== '상관없음';
// 나의 취향을 모두 만족하는지 + 가점
function prefCheck(u: Row, pf: Row): { ok: boolean; score: number } {
  let ok = true; let score = 0;
  if (!pf.ageAny && pf.minAge != null && pf.maxAge != null) {
    const inAge = u.age != null && u.age >= pf.minAge && u.age <= pf.maxAge;
    ok = ok && inAge; if (inAge) score += 3;
  }
  if (Array.isArray(pf.regions) && pf.regions.length) {
    const hit = regionMatch(u.region, pf.regions);
    ok = ok && hit; if (hit) score += 3;
  }
  if (Array.isArray(pf.mbtis) && pf.mbtis.length) {
    const hit = !!u.mbti && pf.mbtis.includes(u.mbti);
    ok = ok && hit; if (hit) score += 2;
  }
  if (anyPref(pf.religion)) { const hit = u.religion === pf.religion; ok = ok && hit; if (hit) score += 1; }
  if (anyPref(pf.politics)) { const hit = !!u.politics_public && u.politics === pf.politics; ok = ok && hit; if (hit) score += 1; }
  if (anyPref(pf.drinking)) { const hit = u.drinking === pf.drinking; ok = ok && hit; if (hit) score += 1; }
  if (anyPref(pf.smoking)) { const hit = u.smoking === pf.smoking; ok = ok && hit; if (hit) score += 1; }
  return { ok, score };
}
// 후보 순서 — 처음 보는 사람 → (본 사람은 오래전에 본 순) → 마음·편지 보낸 사람은 맨 뒤 · 취향 만족 먼저 · 가점 · 배치별 고정 셔플
// 프로필을 교환한 사람은 실제로는 빠진다. 시연판은 사람이 적어서, 8명이 안 차면 맨 뒤에 붙여 채운다(fillWithExchanged).
function rankedCandidates(batch: string, fillWithExchanged = false): string[] {
  const viewer = uid();
  const mine = viewer ? me() : undefined;
  const g = viewer ? opposite(mine?.gender) : 'M';   // 비회원은 남성 기준(실제와 같다)
  const pf: Row = mine?.match_prefs ?? {};
  const ex = viewer ? exchangedIds() : new Set<string>();
  const liked = viewer ? likedIds() : new Set<string>();
  const seen = viewer ? seenDates() : new Map<string, string>();
  const salt = mine?.demo_deck_salt ?? '';
  return table('users')
    .filter((u) => u.id !== viewer && u.profile_completed && !u.affinity_suspended && !u.affinity_hidden
      && (!g || u.gender === g) && (fillWithExchanged || !ex.has(u.id)))
    .map((u) => {
      const p = prefCheck(u, pf);
      return { id: u.id, ex: ex.has(u.id) ? 1 : 0, tier: liked.has(u.id) ? 2 : seen.has(u.id) ? 1 : 0, last: seen.get(u.id) ?? '', ok: p.ok ? 1 : 0, score: p.score, h: hash(`${batch}:${viewer ?? 'guest'}:${salt}:${u.id}`) };
    })
    .sort((a, b) => a.ex - b.ex || a.tier - b.tier || (a.tier === 1 ? a.last.localeCompare(b.last) : 0) || b.ok - a.ok || b.score - a.score || a.h - b.h)
    .map((c) => c.id);
}
function pickBatch(batch: string): string[] {
  // 추가 소개 전용 인물(people.ts spare)은 오늘의 인연 8명에 넣지 않는다
  const ranked = rankedCandidates(batch, true).filter((id) => !SPARE_IDS.has(id));
  const mine = uid() ? me() : undefined;
  // 비회원·가입 첫날은 추천 프로필 1~3명을 앞에
  const firstDay = !mine || kstDate(Date.parse(mine.created_at)) === kstDate();
  let feat: string[] = [];
  if (firstDay) {
    const f = featuredIds();
    feat = ranked.filter((id) => f.has(id)).slice(0, 1 + (hash(batch) % 3));
  }
  return [...feat, ...ranked.filter((id) => !feat.includes(id))].slice(0, RULE.deckSize);
}
// 내 이번 배치 8명 — 없으면 정해서 고정
function ensureBatch(): string[] {
  const viewer = uid();
  const batch = batchDate();
  if (!viewer) return pickBatch(batch);
  const hit = table('deck_batches').find((b) => b.user_id === viewer && b.batch_date === batch);
  if (hit) return hit.ids;
  const ids = pickBatch(batch);
  if (ids.length) insertRows('deck_batches', { user_id: viewer, batch_date: batch, ids });
  return ids;
}
// 다음 추가 소개 후보 n명(이번 배치 · 이번에 이미 받은 사람 제외)
function nextPids(n: number): string[] {
  const batch = batchDate();
  const inBatch = new Set(ensureBatch());
  const got = new Set(table('friend_deck_extras').filter((e) => e.user_id === ME_ID && e.day === batch).map((e) => e.profile_id));
  return rankedCandidates(batch).filter((id) => !inBatch.has(id) && !got.has(id)).slice(0, n);
}
// 나와 관련된 사람(실제 profile_visible_ids) — 이 사람들 프로필만 목록으로 내려간다
function visibleIds(): string[] {
  const viewer = uid();
  if (!viewer) return ensureBatch();
  const s = new Set<string>(ensureBatch());
  table('friend_deck_extras').filter((e) => e.user_id === viewer).forEach((e) => s.add(e.profile_id));
  table('interests').forEach((i) => { if (i.sender_id === viewer) s.add(i.receiver_id); if (i.receiver_id === viewer) s.add(i.sender_id); });
  table('letters').forEach((l) => { if (l.sender_id === viewer) s.add(l.receiver_id); if (l.receiver_id === viewer) s.add(l.sender_id); });
  table('profile_exchanges').forEach((x) => { if (x.requester_id === viewer) s.add(x.target_id); if (x.target_id === viewer) s.add(x.requester_id); });
  table('affinity_ratings').forEach((a) => { if (a.rater_id === viewer) s.add(a.ratee_id); if (a.ratee_id === viewer) s.add(a.rater_id); });
  table('friend_views').filter((v) => v.user_id === viewer).forEach((v) => s.add(v.profile_id));
  table('deck_views').filter((v) => v.user_id === viewer).forEach((v) => s.add(v.profile_id));
  s.delete(viewer);
  return [...s];
}

// ── 관심(마음) 보내기 뒤처리 — 실제 서버의 interests 트리거 몫 ───────────────────
// 앱은 supabase.from('interests').insert(...)로 보내므로, 그 행이 들어오면 여기서 미션 보상을 준다.
// 하루 첫·두 번째(처음 마음 보내는 상대만) 각 5리프.
onRowChange((e) => {
  if (e.table !== 'interests' || e.type !== 'INSERT' || e.row.sender_id !== ME_ID) return;
  const before = table('interests').some((i) => i !== e.row && i.id !== e.row.id && i.sender_id === ME_ID && i.receiver_id === e.row.receiver_id);
  if (before) return;
  if (!grantMission('like1', RULE.missionLike)) grantMission('like2', RULE.missionLike);
});

// ── 서버 함수 ──────────────────────────────────────────────────────────────
export const rpc: Record<string, (args: any) => any> = {
  // 내 전체 행(setof users)
  get_me: () => { const u = me(); return uid() && u ? [{ ...u }] : []; },

  // 오늘의 인연 — 배치 8명(slot 0~7) + 이번 배치에 추가로 받은 사람(extra)
  get_my_deck: () => {
    const viewer = uid();
    if (viewer && !eligible(me())) return [];
    // 밸런스로 앞당겨 소개한 사람은 원래 칸에서 빼고 밸런스 자리에 보인다(시연판은 사람이 적어 배치 안에서 데려온다)
    const pulled = new Set(viewer ? table('balance_picks').filter((b) => b.user_id === viewer && b.day === batchDate() && b.profile_id).map((b) => b.profile_id) : []);
    const ids = ensureBatch().filter((id) => !pulled.has(id));
    const out: Row[] = rowsFor(ids, false).map((r) => ({ ...r, slot: ids.indexOf(r.user_id), extra: null, extra_at: null }));
    if (viewer) {
      const batch = batchDate();
      const extras = table('friend_deck_extras').filter((e) => e.user_id === viewer && e.day === batch && !ids.includes(e.profile_id));
      for (const e of extras) {
        const r = rowsFor([e.profile_id], true)[0];
        if (r) out.push({ ...r, slot: null, extra: e.bonus ? 'bonus' : 'paid', extra_at: e.created_at });
      }
    }
    return out;
  },
  // 이번 배치에서 볼 수 없게 된 자리(탈퇴 · 쉬어 가기 등) — 시연판 사람들은 그대로라 늘 없다(실제 0190)
  my_deck_gone_slots: () => [],
  deck_replace_gone: () => ({ ok: false, reason: 'none' }),
  deck_next_available: () => !uid() || nextPids(RULE.extraPerBuy).length >= RULE.extraPerBuy,

  // 추가 소개 — 20리프로 두 명, 배치당 한 번
  buy_extra_friend: () => {
    myRow();
    const batch = batchDate();
    if (table('friend_deck_extras').some((e) => e.user_id === ME_ID && e.day === batch && !e.bonus && !e.balance)) return 'limit';
    const pids = nextPids(RULE.extraPerBuy);
    if (pids.length < RULE.extraPerBuy) return 'none';
    chargeLeaf(price('extra'), 'deck_extra_friend');
    insertRows('friend_deck_extras', pids.map((pid) => ({ user_id: ME_ID, profile_id: pid, day: batch, bonus: false })));
    return 'ok';
  },

  // 오늘의 밸런스(실제 0196 get_my_balance) — 오늘의 질문 · 내 답 · 그 답으로 소개받은 사람(인연 카드 한 장 모양). 비회원 · 인연 자격 없음이면 null
  get_my_balance: () => myBalance(),
  // 답 고르기 — 하루 한 번. 같은 쪽을 고른 한 사람을 붙인다(실제는 같은 답을 고른 새 회원 중에서 고른다)
  pick_balance: ({ p_choice }: { p_choice: BalanceSide }) => {
    myRow();
    if (p_choice !== 'a' && p_choice !== 'b') throw new Error('invalid choice');
    if (!eligible(me())) throw new DemoError('프로필을 완성하면 참여할 수 있어요', '42501');
    const batch = batchDate();
    if (!table('balance_picks').some((b) => b.user_id === ME_ID && b.day === batch)) {
      // 같은 쪽 사람 — 이번 배치 밖의 새 사람이 먼저. 시연판은 사람이 적어서 없으면 아직 공개 전인 오늘의 인연을 앞당긴다
      const batchIds = ensureBatch();
      const kst = new Date(now() + 9 * HOUR).getUTCHours();
      const open = kst >= 21 ? 8 : kst >= 18 ? 6 : kst >= 15 ? 4 : kst >= 12 ? 2 : 8;
      const pid = nextPids(1)[0] ?? batchIds.slice(open).slice(-1)[0] ?? batchIds.slice(-1)[0] ?? null;
      insertRows('balance_picks', { user_id: ME_ID, day: batch, choice: p_choice, profile_id: pid });
      // 시연판은 사람이 적어 오늘의 인연 중 한 명을 앞당기므로, 그 사람이 원래 칸에서 빠지게 덱을 다시 읽힌다(실제 서버는 덱 밖의 새 사람이라 필요 없다)
      if (pid && batchIds.includes(pid)) setTimeout(() => { void import('../../lib/query').then((m) => m.queryClient.invalidateQueries({ queryKey: ['my-deck'] })); }, 0);
    }
    return myBalance();
  },
  // 오늘 참여한 사람들의 고른 답 칩(실제 0196 get_balance_chips)
  get_balance_chips: ({ p_ids }: { p_ids: string[] }) => {
    if (!uid()) return [];
    return (p_ids ?? []).slice(0, 50).map((id) => ({ user_id: id, chip: id === ME_ID ? myBalanceChip() : balanceChipOf(id) })).filter((r) => !!r.chip);
  },

  // 목록용 프로필 — 나와 관련된 사람만. target_user를 주면 그 한 명
  get_friend_profiles: ({ target_user, want_gender }: { target_user?: string | null; want_gender?: string | null }) => {
    if (uid() && !eligible(me())) return [];
    // 시연판은 상세 화면이 비지 않게 '관련된 사람' 조건 없이 한 명을 돌려준다(실제는 관련된 사람만)
    const rows = target_user ? rowsFor([target_user], true) : rowsFor(visibleIds(), false);
    return rows.filter((r) => !want_gender || r.gender === want_gender)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  },

  // 덱 카드 표지 열기 · 덱에서 프로필 열기 기록
  record_deck_reveal: ({ p_profile_id }: { p_profile_id: string }) => {
    const viewer = uid();
    if (!viewer || !p_profile_id || p_profile_id === viewer) return null;
    const batch = batchDate();
    const mine = table('deck_reveals').filter((r) => r.user_id === viewer && r.batch_date === batch);
    if (mine.length < 12 && !mine.some((r) => r.profile_id === p_profile_id)) insertRows('deck_reveals', { user_id: viewer, profile_id: p_profile_id, batch_date: batch });
    return null;
  },
  record_deck_view: ({ p_profile_id }: { p_profile_id: string }) => {
    const viewer = uid();
    if (!viewer || !p_profile_id || p_profile_id === viewer) return null;
    const batch = batchDate();
    const mine = table('deck_views').filter((r) => r.user_id === viewer && r.batch_date === batch);
    if (mine.length < 12 && !mine.some((r) => r.profile_id === p_profile_id)) insertRows('deck_views', { user_id: viewer, profile_id: p_profile_id, batch_date: batch });
    return null;
  },
  my_deck_history: () => {
    if (!uid()) return [];
    const seen = seenDates();
    const liked = likedIds();
    const ids = new Set([...seen.keys(), ...liked]);
    return [...ids].map((pid) => ({ profile_id: pid, liked: liked.has(pid), last_seen: seen.get(pid) ?? null }));
  },
  // 8명 모두 읽기 → 3리프(21시부터 판정)
  claim_deck_read_reward: ({ p_ids }: { p_ids: string[] }) => {
    myRow();
    const ids = [...new Set((p_ids ?? []).filter((x) => x !== ME_ID))];
    if (ids.length < RULE.deckSize) return { granted: false, reason: 'need_8' };
    const h = kstHour();
    if (h >= 12 && h <= 20) return { granted: false, reason: 'not_all_released' };
    const batch = batchDate();
    const seen = new Set([
      ...table('friend_views').filter((v) => v.user_id === ME_ID && ids.includes(v.profile_id) && v.viewed_on >= batch).map((v) => v.profile_id),
      ...table('deck_views').filter((v) => v.user_id === ME_ID && ids.includes(v.profile_id) && v.batch_date === batch).map((v) => v.profile_id),
    ]);
    if (seen.size < RULE.deckSize) return { granted: false, reason: 'not_viewed', seen: seen.size };
    const ok = grantMission('deck_read', RULE.missionDeckRead);
    return { granted: ok, amount: ok ? RULE.missionDeckRead : 0 };
  },

  // 피드에서 연 프로필(0204 → 0208) — 무료 대상이 아니면 리프 10. 하루 10명 계산에 들어가지 않는다
  unlock_feed_profile: ({ p_profile_id, p_pay }: { p_profile_id: string; p_pay?: boolean }) => {
    const cost = 10;
    const free = { needs_payment: false, charged: 0, cost };
    if (!p_profile_id || p_profile_id === ME_ID || !userById(p_profile_id)) return free;
    if (feedFreeAll() || feedFreeIds().has(p_profile_id)) return free;
    if (!p_pay) return { needs_payment: true, charged: 0, cost };
    chargeLeaf(cost, 'feed_profile_unlock', { feature: 'feed_profile_unlock', profile_id: p_profile_id });
    deleteRows('home_feed_unlocks', (r) => r.user_id === ME_ID && r.profile_id === p_profile_id);
    insertRows('home_feed_unlocks', { user_id: ME_ID, profile_id: p_profile_id, created_at: nowIso() });
    return { needs_payment: false, charged: cost, cost };
  },

  // 상세 열람 기록 — 하루 10명 무료, 넘으면 needs_payment → 리프 100
  record_friend_view: ({ p_profile_id, p_currency }: { p_profile_id: string; p_currency?: 'leaf' | 'point' | null }) => {
    const u = myRow();
    const empty = { views_today: 0, rewarded: false, charged: 0, needs_payment: false };
    if (!p_profile_id || p_profile_id === ME_ID || !userById(p_profile_id)) return empty;
    const today = kstDate();
    const todays = () => table('friend_views').filter((v) => v.user_id === ME_ID && v.viewed_on === today);
    const already = todays().some((v) => v.profile_id === p_profile_id);
    const exchanged = table('profile_exchanges').some((x) => x.status === 'accepted'
      && ((x.requester_id === ME_ID && x.target_id === p_profile_id) || (x.target_id === ME_ID && x.requester_id === p_profile_id)));
    const free = u.gender === 'F' || exchanged;
    let charged = 0;
    if (!already && todays().length >= RULE.freeViewsPerDay && !free) {
      if (!p_currency) return { views_today: todays().length, rewarded: false, charged: 0, needs_payment: true };
      if (p_currency === 'point') {
        if ((u.points ?? 0) < RULE.overViewCost) throw new DemoError('포인트가 부족해요', '53100');
        setMe({ points: (u.points ?? 0) - RULE.overViewCost });
      } else {
        chargeLeaf(RULE.overViewCost, 'friend_view_over_quota', { feature: 'friend_view_over_quota', profile_id: p_profile_id, date: today });
      }
      charged = RULE.overViewCost;
    }
    if (!already) insertRows('friend_views', { user_id: ME_ID, profile_id: p_profile_id, viewed_on: today });
    return { views_today: todays().length, rewarded: false, charged, needs_payment: false };
  },

  // 마음함 사진 7일 가림 · 다시 보기(10리프)
  mind_photo_state: () => {
    if (!uid()) return [];
    const m = new Map<string, Row>();
    const get = (pid: string) => { if (!m.has(pid)) m.set(pid, { profile_id: pid, received_at: null, sent_at: null, unlocked_until: null }); return m.get(pid) as Row; };
    for (const i of table('interests')) {
      if (i.receiver_id === ME_ID) { const r = get(i.sender_id); if (!r.received_at || i.created_at > r.received_at) r.received_at = i.created_at; }
      if (i.sender_id === ME_ID) { const r = get(i.receiver_id); if (!r.sent_at || i.created_at > r.sent_at) r.sent_at = i.created_at; }
    }
    for (const r of m.values()) r.unlocked_until = table('mind_photo_unlocks').find((x) => x.user_id === ME_ID && x.profile_id === r.profile_id)?.until ?? null;
    return [...m.values()];
  },
  unlock_mind_photo: ({ p_profile_id }: { p_profile_id: string }) => {
    myRow();
    if (!p_profile_id || p_profile_id === ME_ID) throw new DemoError('invalid profile', '22023');
    const times = table('interests')
      .filter((i) => (i.receiver_id === ME_ID && i.sender_id === p_profile_id) || (i.sender_id === ME_ID && i.receiver_id === p_profile_id))
      .map((i) => Date.parse(i.created_at));
    if (!times.length) throw new DemoError('마음을 주고받은 사람만 다시 볼 수 있어요', '22023');
    const base = Math.max(...times);
    const until = table('mind_photo_unlocks').find((x) => x.user_id === ME_ID && x.profile_id === p_profile_id)?.until;
    if (until && Date.parse(until) > now()) return until;                                     // 이미 열려 있음
    if (base > now() - RULE.mindPhotoDays * DAY) return new Date(base + RULE.mindPhotoDays * DAY).toISOString();  // 아직 안 가려짐
    chargeLeaf(price('mind_photo'), 'mind_photo_unlock');
    const next = new Date(now() + RULE.mindPhotoDays * DAY).toISOString();
    deleteRows('mind_photo_unlocks', (x) => x.user_id === ME_ID && x.profile_id === p_profile_id);
    insertRows('mind_photo_unlocks', { user_id: ME_ID, profile_id: p_profile_id, until: next });
    return next;
  },

  // 예전 '오늘의 친구' 연락처(연결이 수락된 사람만)
  has_connection_contact_unlock: ({ other_id }: { other_id: string }) =>
    table('connection_contact_unlocks').some((x) => x.user_id === uid() && x.other_user_id === other_id),
  get_connection_contact: ({ other_id }: { other_id: string }) => {
    const viewer = uid();
    const approved = table('connections').some((c) => c.status === 'approved'
      && ((c.requester_id === viewer && c.target_id === other_id) || (c.requester_id === other_id && c.target_id === viewer)));
    const opened = table('connection_contact_unlocks').some((x) => x.user_id === viewer && x.other_user_id === other_id);
    return approved && opened ? (userById(other_id)?.phone ?? null) : null;
  },
  unlock_connection_contact: ({ p_other_id, p_currency }: { p_other_id: string; p_currency: 'leaf' | 'point' }) => {
    const u = myRow();
    const approved = table('connections').some((c) => c.status === 'approved'
      && ((c.requester_id === ME_ID && c.target_id === p_other_id) || (c.requester_id === p_other_id && c.target_id === ME_ID)));
    if (!approved) throw new DemoError('연결이 수락된 친구만 연락처를 볼 수 있어요', 'P0001');
    if (table('connection_contact_unlocks').some((x) => x.user_id === ME_ID && x.other_user_id === p_other_id)) return true;
    if (u.gender === 'F') { insertRows('connection_contact_unlocks', { user_id: ME_ID, other_user_id: p_other_id, currency: 'leaf', cost: 0 }); return true; }
    if (p_currency === 'point') {
      if ((u.points ?? 0) < RULE.contactCost) throw new DemoError('포인트가 부족해요', '53100');
      setMe({ points: (u.points ?? 0) - RULE.contactCost });
    } else {
      chargeLeaf(RULE.contactCost, 'connection_contact', { feature: 'connection_contact', other_user_id: p_other_id });
    }
    insertRows('connection_contact_unlocks', { user_id: ME_ID, other_user_id: p_other_id, currency: p_currency, cost: RULE.contactCost });
    return true;
  },

  // 프로필 교환(커뮤니티)으로 이어진 사람
  exchanged_user_ids: () => (uid() ? [...exchangedIds()] : []),
  can_view_exchanged_profile: ({ p_other }: { p_other: string }) => {
    const viewer = uid();
    if (!viewer) return false;
    if (table('blocks').some((b) => b.blocker_id === viewer && b.blocked_id === p_other)) return false;
    const x = table('profile_exchanges').find((e) => e.status === 'accepted'
      && ((e.requester_id === viewer && e.target_id === p_other) || (e.target_id === viewer && e.requester_id === p_other)));
    if (!x) return false;
    const mineCol = x.requester_id === viewer ? 'requester_viewed_at' : 'target_viewed_at';
    const blockedByOther = table('blocks').some((b) => b.blocker_id === p_other && b.blocked_id === viewer);
    if (blockedByOther && x[mineCol]) return false;
    if (!x[mineCol]) updateRows('profile_exchanges', (e) => e.id === x.id, { [mineCol]: nowIso() });
    return true;
  },

  // 차단 관리 — 아는 사람만 이름 · 사진
  my_blocks: () => {
    const viewer = uid();
    if (!viewer) return [];
    const known = new Set(visibleIds());
    return table('blocks').filter((b) => b.blocker_id === viewer)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .map((b) => {
        const u = known.has(b.blocked_id) ? userById(b.blocked_id) : undefined;
        return { blocked_id: b.blocked_id, nickname: u?.nickname ?? null, photo: u?.photos?.[0] ?? null, created_at: b.created_at };
      });
  },

  // 가입 — 생년월일(만 19~39세), 한 번 정하면 못 바꿔요
  set_birth_date: ({ p_year, p_month, p_day }: { p_year: number; p_month: number; p_day: number }) => {
    const u = myRow();
    if (!p_year || p_year < 1900 || p_year > new Date(now()).getFullYear()) throw new DemoError('invalid year', '22023');
    if (!p_month || p_month < 1 || p_month > 12) throw new DemoError('invalid month', '22023');
    if (!p_day || p_day < 1 || p_day > 31) throw new DemoError('invalid day', '22023');
    const age = manAge(p_year, p_month, p_day, now());
    if (age < 19) throw new DemoError('만 19세 이상만 가입할 수 있어요', '42501');
    if (age >= 40) throw new DemoError('만 40세 이상은 가입할 수 없어요', '42501');
    if (u.age_locked) throw new DemoError('age already set', '42501');
    setMe({ age, age_locked: true, birth_year: p_year, birth_month: p_month, birth_day: p_day });
    return null;
  },
  touch_active_day: () => {
    const viewer = uid();
    const day = kstDate();
    if (viewer && !table('user_active_days').some((r) => r.user_id === viewer && r.day === day)) insertRows('user_active_days', { user_id: viewer, day });
    return null;
  },
  mark_tab_guide_seen: ({ p_key }: { p_key: string }) => {
    const u = myRow();
    if (!['profile', 'profile-0', 'profile-1', 'profile-2', 'community', 'place', 'my'].includes(p_key)) throw new DemoError('invalid key', '22023');
    const seen = { ...(u.tab_guides_seen ?? {}), [p_key]: true };
    setMe({ tab_guides_seen: seen });
    return seen;
  },

  // 무료 리프 미션 · 리프 가격 · 리프 전환 안내
  my_missions_today: () => {
    const day = kstDate();
    const out: Record<string, number> = {};
    table('reward_grants').filter((r) => r.user_id === uid() && r.day === day).forEach((r) => { out[r.mission] = r.amount; });
    return out;
  },
  ensure_min_leaf_100: () => {
    const u = myRow();
    if ((u.leaf_balance ?? 0) < 100) setMe({ leaf_balance: 100 });
    return null;
  },
  get_leaf_pricing: () => {
    const female = !!uid() && me()?.gender === 'F';
    return { event: eventOn(), event_until: new Date(EVENT_UNTIL).toISOString(), prices: priceTable(female, eventOn()), normal: priceTable(female, false) };
  },
  my_leaf_conversion: () => table('leaf_conversions').filter((c) => c.user_id === uid())
    .map((c) => ({ before: c.before, after: c.after, converted_at: c.converted_at, notice_seen_at: c.notice_seen_at ?? null })),
  ack_leaf_conversion: () => { updateRows('leaf_conversions', (c) => c.user_id === uid() && !c.notice_seen_at, { notice_seen_at: nowIso() }); return null; },

  // 인증(학력 · 직장 · 소득) — 종류마다 한 건, 다시 신청하면 검토 대기로
  submit_credential: ({ p_kind, p_label, p_proof_path }: { p_kind: string; p_label: string; p_proof_path: string }) =>
    upsertCredential(p_kind, p_label, { proof_path: p_proof_path, verified_email: null }, ['school', 'company', 'income']),
  submit_email_credential: ({ p_kind, p_label }: { p_kind: string; p_label: string }) =>
    // 실제는 30분 안에 학교·회사 메일 인증을 마쳐야 해요. 시연판은 메일 확인 없이 받아요
    upsertCredential(p_kind, p_label, { proof_path: null, verified_email: me()?.email ?? 'demo@yahwa.local' }, ['school', 'company']),
  withdraw_credential: ({ p_kind }: { p_kind: string }) => {
    myRow();
    const gone = deleteRows('profile_credentials', (c) => c.user_id === ME_ID && c.kind === p_kind);
    return gone[0]?.proof_path ?? null;
  },

  // ── 예전 화면용(지금 앱에서는 거의 안 불려요) ──
  get_profile_cards: () => {
    const viewer = uid();
    if (!viewer) return [];
    return table('users').filter((u) => u.id !== viewer && u.profile_completed && !u.affinity_suspended).slice(0, 100)
      .map((u) => ({ user_id: u.id, tags: [], visible: true, photo_count: (u.photos ?? []).length, cover_photo: u.photos?.[0] ?? null, nickname: u.nickname, age: u.age ?? null, region: u.region ?? null, headline: u.headline ?? null }));
  },
  get_profile_full: ({ target_id }: { target_id: string }) => {
    const viewer = requireUid();
    const u = userById(target_id);
    if (!u) return [];
    const unlocked = viewer === target_id || table('unlocks').some((x) => x.user_id === viewer && x.target_profile_id === target_id);
    return [{
      user_id: u.id, photos: unlocked ? (u.photos ?? []) : [], intro: unlocked ? (u.intro_want ?? null) : null,
      basic_info: unlocked ? { job: u.job, mbti: u.mbti, height: u.height } : null, tags: [],
      nickname: u.nickname, age: u.age ?? null, region: u.region ?? null, headline: u.headline ?? null, unlocked,
    }];
  },
  unlock_profile: ({ target_profile_id }: { target_profile_id: string }) => {
    const u = myRow();
    if (target_profile_id === ME_ID) throw new DemoError('cannot unlock self', '22023');
    if (table('unlocks').some((x) => x.user_id === ME_ID && x.target_profile_id === target_profile_id)) return 0;
    if (table('blocks').some((b) => (b.blocker_id === ME_ID && b.blocked_id === target_profile_id) || (b.blocker_id === target_profile_id && b.blocked_id === ME_ID))) {
      throw new DemoError('blocked', '42501');
    }
    const cost = u.gender === 'F' ? 0 : RULE.unlockProfileCost;
    if (cost > 0) chargeLeaf(cost, 'unlock_profile', { target_profile_id });
    insertRows('unlocks', { user_id: ME_ID, target_profile_id, cost_leaf: cost });
    return cost;
  },
};

function upsertCredential(kind: string, label0: string, extra: Row, kinds: string[]) {
  myRow();
  const label = String(label0 ?? '').replace(/\s+/g, ' ').trim();
  if (!kinds.includes(kind)) throw new DemoError('invalid kind', '22023');
  if (label.length < 2 || label.length > 40) throw new DemoError('invalid label', '22023');
  const old = table('profile_credentials').find((c) => c.user_id === ME_ID && c.kind === kind);
  const patch = {
    label, ref_year: kind === 'income' ? new Date(now() + 9 * HOUR).getUTCFullYear() - 1 : null, ...extra,
    status: 'pending', reject_reason: null, created_at: nowIso(), reviewed_at: null,
  };
  const row = old
    ? updateRows('profile_credentials', (c) => c === old, patch)[0]
    : insertRows('profile_credentials', { user_id: ME_ID, kind, ...patch })[0];
  const replaced = old?.proof_path && old.proof_path !== extra.proof_path ? old.proof_path : null;
  return { id: row.id, replaced_proof: replaced };
}

// ── 시연도구 오른쪽 패널에서 부르는 조작 ────────────────────────────────────
// 나와 관련된 인연 기록을 지운다(마음 · 열람 · 덱 · 사진 다시 보기 · 미션)
function clearMyAffinity() {
  deleteRows('interests', (i) => i.sender_id === ME_ID || i.receiver_id === ME_ID);
  deleteRows('notifications', (n) => n.user_id === ME_ID && n.kind === 'interest');
  for (const t of ['friend_views', 'deck_batches', 'deck_reveals', 'deck_views', 'friend_deck_extras', 'mind_photo_unlocks', 'balance_picks', 'home_feed_unlocks']) deleteRows(t, (r) => r.user_id === ME_ID);
}
// 처음 상태의 마음함(HEART_PLAN)을 지금 성별에 맞게 다시 깐다 — 미션 보상이 붙지 않게 표에 바로 넣는다
function reseedMyHearts(gender: 'M' | 'F') {
  const rows = myHeartRows(gender, now());
  table('interests').push(...rows.interests);
  table('notifications').push(...rows.notifications);
  table('friend_views').push(...rows.friend_views);
  touch();
}

export const controls = {
  // 내 성별 바꾸기 — 오늘의 인연이 반대 성별로 다시 뽑히고, 마음함도 그 성별 사람들로 다시 채워져요
  // 오늘의 밸런스 다시 하기 — 오늘 고른 답과 그 답으로 소개받은 사람을 지운다
  resetBalance() {
    const batch = batchDate();
    deleteRows('balance_picks', (b) => b.user_id === ME_ID && b.day === batch);
  },
  setMyGender(g: 'F' | 'M') {
    const u = me();
    if (!u) return;
    setMe({ gender: g, photos: u.profile_completed ? fullMeFields(g).photos : u.photos });
    clearMyAffinity();
    if (u.profile_completed) reseedMyHearts(g);
  },
  // 방금 가입한 회원처럼 — 앱이 가입(생년월일·성별) → 인연 프로필 등록 단계를 보여 줘요
  resetMeToNewUser() {
    clearMyAffinity();
    deleteRows('profile_credentials', (c) => c.user_id === ME_ID);
    deleteRows('reward_grants', (r) => r.user_id === ME_ID);
    deleteRows('blocks', (b) => b.blocker_id === ME_ID);
    setMe({
      nickname: '야화친구', gender: null, age: null, age_locked: false, birth_year: null, birth_month: null, birth_day: null,
      phone: null, kakao_id: null, region: null, photos: [], headline: null, bio: null,
      intro_want: null, intro_interest: null, intro_hobby: null, extra_answers: [],
      job: null, education: null, religion: null, politics: null, politics_public: false,
      mbti: null, height: null, smoking: null, drinking: null, univ_name: null,
      match_prefs: {}, tab_guides_seen: {}, profile_completed: false,
      affinity_suspended: false, affinity_suspended_reason: null, affinity_suspended_at: null, affinity_hidden: false,
      leaf_balance: 0, points: 0, created_at: nowIso(), privacy_agreed_at: null,
    });
  },
  // 인연 프로필을 다 채운 회원으로 — 마음함이 비어 있으면 처음 상태로 채워요
  completeMyProfile() {
    const u = me();
    if (!u) return;
    const g: 'M' | 'F' = u.gender === 'F' ? 'F' : 'M';
    setMe({ ...fullMeFields(g), tab_guides_seen: u.tab_guides_seen && Object.keys(u.tab_guides_seen).length ? u.tab_guides_seen : ALL_GUIDES_SEEN });
    if (!table('interests').some((i) => i.sender_id === ME_ID || i.receiver_id === ME_ID)) reseedMyHearts(g);
  },
  setMyLeaf(n: number) { setMe({ leaf_balance: Math.max(0, Math.floor(n)) }); },
};

// ── 시연도구 '상황 만들기' ─────────────────────────────────────────────────
function oppositePeople(): Row[] {
  const g = opposite(me()?.gender) ?? 'F';
  return PEOPLE.filter((p) => p.gender === g && !p.spare).map((p) => userById(p.id)).filter((u): u is Row => !!u && !!u.profile_completed);
}
function receiveHeart(from: Row) {
  const at = nowIso();
  insertRows('interests', { sender_id: from.id, receiver_id: ME_ID, created_at: at });
  insertRows('notifications', {
    user_id: ME_ID, kind: 'interest', title: '새로운 관심이 도착했어요',
    body: `${from.nickname} 님이 회원님에게 관심을 보냈어요. 호감 탭에서 확인해보세요.`,
    data: { kind: 'interest', otherUserId: from.id }, read: false, created_at: at,
  });
}
const lastAt = (pred: (i: Row) => boolean) => table('interests').filter(pred).reduce((m, i) => (i.created_at > m ? i.created_at : m), '');
let lastMutualId: string | null = null;

export const scenarios: Scenario[] = [
  {
    id: 'affinity-new-heart', group: '인연', label: '새 마음 받기',
    hint: '다른 성별 한 명이 나에게 마음을 보내요',
    run: () => {
      myRow();
      const list = oppositePeople();
      if (!list.length) return '마음을 보낼 사람이 없어요.';
      // 아직 나에게 마음을 안 보낸 사람 먼저, 다 보냈으면 가장 오래전에 보낸 사람
      const from = list.find((u) => !lastAt((i) => i.sender_id === u.id && i.receiver_id === ME_ID))
        ?? [...list].sort((a, b) => lastAt((i) => i.sender_id === a.id && i.receiver_id === ME_ID).localeCompare(lastAt((i) => i.sender_id === b.id && i.receiver_id === ME_ID)))[0];
      receiveHeart(from);
      return `${from.nickname} 님이 마음을 보냈어요. 마음함 '받은 호감'에서 볼 수 있어요.`;
    },
    go: { tab: 'heart' },
  },
  {
    id: 'affinity-mutual', group: '인연', label: '서로 마음 성사',
    hint: '내가 마음을 보낸 사람이 마음을 돌려줘요',
    run: () => {
      myRow();
      const list = oppositePeople();
      const sentTo = (u: Row) => !!lastAt((i) => i.sender_id === ME_ID && i.receiver_id === u.id);
      const gotFrom = (u: Row) => !!lastAt((i) => i.sender_id === u.id && i.receiver_id === ME_ID);
      let who = list.find((u) => sentTo(u) && !gotFrom(u));
      if (!who) {
        who = list.find((u) => !sentTo(u) && !gotFrom(u)) ?? list[0];
        if (!who) return '마음을 주고받을 사람이 없어요.';
        if (!sentTo(who)) table('interests').push({ id: `demo-int-${Date.now()}`, sender_id: ME_ID, receiver_id: who.id, created_at: new Date(now() - HOUR).toISOString() });
      }
      receiveHeart(who);
      lastMutualId = who.id;
      return `${who.nickname} 님과 서로 마음이 됐어요. 마음함 카드에 '서로 호감'이 붙어요.`;
    },
    // 실행한 뒤에 정해지는 사람으로 이동해요
    get go() { return lastMutualId ? { overlay: 'friendDetail', params: { friendUserId: lastMutualId } } : { tab: 'heart' as const }; },
  },
  {
    id: 'affinity-new-deck', group: '인연', label: '오늘의 인연 새로 받기',
    hint: '이번 배치 8명을 다시 뽑고 표지·추가 소개를 처음으로',
    run: () => {
      myRow();
      const batch = batchDate();
      deleteRows('deck_batches', (b) => b.user_id === ME_ID && b.batch_date === batch);
      deleteRows('deck_reveals', (r) => r.user_id === ME_ID && r.batch_date === batch);
      deleteRows('deck_views', (r) => r.user_id === ME_ID && r.batch_date === batch);
      deleteRows('friend_deck_extras', (r) => r.user_id === ME_ID && r.day === batch);
      setMe({ demo_deck_salt: Math.random().toString(36).slice(2, 8) });   // 순서가 바뀌게
      // 기기에 남은 '표지 연 기록'도 지워요(앱 화면은 새로고침 뒤에 표지부터 다시 보여요)
      try { localStorage.removeItem(`yahwa_deck_revealed:${ME_ID}`); localStorage.removeItem(`yahwa_deck_viewed:${ME_ID}`); } catch { /* 저장소 없음 */ }
      ensureBatch();
      const h = kstHour();
      const open = h < 12 ? RULE.deckSize : 2 * [12, 15, 18, 21].filter((x) => h >= x).length;
      return `새 인연 ${RULE.deckSize}명을 뽑았어요. 지금 시각엔 ${open}명이 열려 있어요. 표지부터 다시 보려면 페이지를 새로고침해 주세요.`;
    },
    go: { tab: 'affinity' },
  },
  {
    id: 'affinity-suspend', group: '인연', label: '프로필 공개 중지 ↔ 해제',
    hint: '운영팀이 내 인연 프로필 공개를 멈춘 상태를 켜고 꺼요',
    run: () => {
      const u = myRow();
      const on = !u.affinity_suspended;
      setMe(on
        ? { affinity_suspended: true, affinity_suspended_reason: '대표 사진에서 얼굴이 잘 보이지 않아요', affinity_suspended_at: nowIso(), affinity_review_requested_at: null }
        : { affinity_suspended: false, affinity_suspended_reason: null, affinity_suspended_at: null, affinity_review_requested_at: null });
      insertRows('notifications', {
        user_id: ME_ID, kind: on ? 'profile_suspended' : 'profile_restored',
        title: on ? '인연 프로필 공개가 중지됐어요' : '인연 프로필이 다시 공개됐어요',
        body: on ? '운영 정책에 맞지 않아 인연 프로필 공개를 잠시 중지했어요. MY에서 사유를 확인하고 프로필을 수정해 주세요.'
          : '프로필을 확인했어요. 다시 오늘의 인연에 소개돼요.',
        data: { reason: on ? '대표 사진에서 얼굴이 잘 보이지 않아요' : null }, read: false,
      });
      return on ? '공개 중지 상태예요. 인연 탭에 중지 안내가 보여요. 한 번 더 누르면 풀려요.' : '공개 중지를 풀었어요. 다시 오늘의 인연이 보여요.';
    },
    go: { tab: 'affinity' },
  },
  {
    id: 'affinity-credential-approve', group: '인연', label: '인증 심사 통과',
    hint: '검토 대기 중인 내 학력·직장·소득 인증을 승인해요',
    run: () => {
      myRow();
      const pending = table('profile_credentials').filter((c) => c.user_id === ME_ID && c.status === 'pending');
      if (!pending.length) return "검토 대기 중인 인증이 없어요. MY › 인증 관리에서 먼저 신청해 보세요.";
      const ko: Record<string, string> = { school: '학력', company: '직장', income: '소득' };
      for (const c of pending) {
        updateRows('profile_credentials', (x) => x === c, { status: 'approved', reviewed_at: nowIso(), proof_path: null, reject_reason: null });
        insertRows('notifications', {
          user_id: ME_ID, kind: 'credential_approved', title: `${ko[c.kind] ?? ''} 인증이 완료됐어요`,
          body: `'${c.label}' 인증이 프로필에 표시돼요. 제출한 자료는 검토가 끝나 바로 삭제돼요.`,
          data: { credentialId: c.id, credentialKind: c.kind }, read: false,
        });
      }
      return `인증 ${pending.length}건을 승인했어요. 내 프로필에 파란 배지가 붙어요.`;
    },
    go: { overlay: 'notifications' },
  },
];

