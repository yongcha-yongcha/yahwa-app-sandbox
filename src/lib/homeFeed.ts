// 야화 — 인연 홈 세로 피드(12-18 시안 home-feed-1218)의 새 섹션 데이터.
// 오늘의 밸런스 · 오늘의 인연은 기존 덱(get_my_deck · 밸런스)을 그대로 쓰고, 나머지 섹션은 서버 함수 get_home_feed 하나로 받는다.
// 나를 본 사람 · 주목받은 인연 · 오늘의 한 문장 · 오늘 접속한 인연 · 취향별 추천 · 새로 가입한 인연 · 인기 글 · 내가 본 인연.
import { useQuery } from '@tanstack/react-query';
import { supabase } from './supabase';
import { getCurrentUserId } from './previewStore';

export type FeedPerson = {
  user_id: string;
  nickname: string;
  age: number | null;
  region: string | null;
  photo: string | null;
  // 리프를 내야 열리는 사람(0208) — 이름 · 나이 · 사는 곳은 서버가 빼고 준다. 값이 없으면(적용 전) 지금처럼 그린다
  locked?: boolean;
};

export type Visitor = FeedPerson & {
  viewed_at: string;     // 마지막으로 내 프로필을 본 때
  fresh: boolean;        // 내가 아직 확인하지 않은 방문(코랄 테두리 · 코랄 시간)
  scene: string | null;  // 방문 하이라이트의 "이 사람의 한 장면"
  verified: boolean;
};

export type RankTab = 'like' | 'letter' | 'story' | 'rising';
export type Ranked = FeedPerson & { label: string; top: boolean };  // label: 'TOP 3%' 또는 '9명'(상위 20% 밖)

export type Sentence = FeedPerson & { question: string; answer: string };

export type OnlinePerson = FeedPerson & {
  tags: string[];             // 나를 담은 해시태그
  line: string | null;        // 소개 한 줄
  balance_chip: string | null;  // 오늘의 밸런스에서 고른 답 칩
};

export type TasteRow = FeedPerson & {
  line: string | null;        // 오늘 주제 질문에 쓴 답(없으면 태그 줄)
  question: string | null;    // 그 답의 질문
  tags: string[];             // 오늘 주제에서 고른 태그
};
export type TastePick = { label: string; tag: string };
export type Taste = { topic: string; rows: TasteRow[]; picks: TastePick[] };

export type FreshPerson = FeedPerson & { joined_days: number };
export type HotPost = { id: string; title: string; likes: number; comments: number; thumb: string | null };

export type HomeFeed = {
  my_tags: string[];
  visitors: Visitor[];
  ranking: Record<RankTab, Ranked[]>;
  ranking_pool: number;        // 비교 대상 인원 — 20명 미만이면 급상승 순위를 숨긴다
  sentence: Sentence | null;
  online: OnlinePerson[];
  taste: Taste | null;
  fresh: FreshPerson[];
  posts: HotPost[];
  seen: FeedPerson[];          // 내가 본 인연(추천에서 직접 열어본 프로필)
};

// 잠긴 사람은 이름이 빈 채로 온다 — 화면이 글자 대신 막대를 그리도록 빈 글자로 맞춘다
function unlockedNames(feed: HomeFeed | null): HomeFeed | null {
  if (!feed) return feed;
  const fix = <T extends FeedPerson>(list: T[] | undefined): T[] => (list ?? []).map((p) => (p.locked ? { ...p, nickname: '' } : p));
  const ranking = { ...feed.ranking };
  (Object.keys(ranking) as RankTab[]).forEach((k) => { ranking[k] = fix(ranking[k]); });
  return { ...feed, visitors: fix(feed.visitors), fresh: fix(feed.fresh), ranking };
}

export async function fetchHomeFeed(): Promise<HomeFeed | null> {
  const { data, error } = await (supabase as any).rpc('get_home_feed');
  // 서버 함수(0204)가 아직 없으면 새 섹션만 숨긴다 — 다시 조르지 않고, DB가 들어가면 다음 새로 고침부터 앱 업데이트 없이 보인다
  if (error?.code === 'PGRST202' || error?.code === '42883') return null;
  if (error) throw error;
  return unlockedNames((data ?? null) as HomeFeed | null);
}

export function useHomeFeed() {
  const uid = getCurrentUserId();
  return useQuery({ queryKey: ['home-feed', uid ?? 'guest'], queryFn: fetchHomeFeed, staleTime: 60_000 });
}

// 방문 시간 — "방금" · "N분 전" · "N시간 전"(24시간 안만 보인다)
export function agoText(iso: string, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (m < 10) return '방금';
  if (m < 60) return `${m}분 전`;
  return `${Math.floor(m / 60)}시간 전`;
}

// 가입일 — "오늘 가입" · "12월 17일 가입"
export function joinedText(days: number, now = Date.now()): string {
  if (days <= 0) return '오늘 가입';
  const d = new Date(now - days * 86_400_000 + 9 * 3600_000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 가입`;
}

// 해시태그 주제별 대화 질문 — 주제마다 3개, 모두 42개(12-19 확정). 시트를 열 때 그 주제의 셋 중 하나를 보여 준다.
export const CONVO_QUESTIONS: Record<string, [string, string, string]> = {
  '첫 만남': ['처음 만나는 자리에서 편하게 꺼낼 수 있는 이야기가 있어요?', '처음 보는 사람에게 마음이 놓이는 순간은 언제예요?', '처음 보는 사람과 금방 가까워지는 자리는 어떤 곳이에요?'],
  '데이트': ['요즘 같이 가 보고 싶은 곳이 있어요?', '기억에 남는 하루 코스가 있어요?', '날씨 좋은 날엔 어디서 시간을 보내고 싶어요?'],
  '연락 습관': ['하루 중 연락하기 제일 편한 시간이 언제예요?', '메시지와 전화 중 어느 쪽이 더 편해요?', '바쁜 날엔 어떻게 안부를 전하는 편이에요?'],
  '애정 표현': ['고마운 마음은 주로 어떻게 표현해요?', '들었을 때 가장 기분 좋았던 말이 있어요?', '작은 선물을 고른다면 어떤 걸 고를 것 같아요?'],
  '연애 스타일': ['함께 있을 때 가장 편안한 모습은 어떤 모습이에요?', '연애할 때 꼭 지키고 싶은 작은 약속이 있어요?', '혼자만의 시간과 함께하는 시간, 어떻게 나누는 게 좋아요?'],
  '대화 방식': ['시간 가는 줄 모르고 이야기했던 주제가 있어요?', '고민이 있을 땐 들어 주는 쪽이 좋아요, 같이 풀어 주는 쪽이 좋아요?', '누군가와 꼭 나누고 싶은 이야기가 있어요?'],
  '성격': ['최근에 크게 웃었던 일이 있어요?', '친구들이 자주 하는 칭찬이 있어요?', '스스로도 몰랐던 모습을 발견한 적이 있어요?'],
  '나의 무드': ['요즘 기분을 날씨로 말하면 어떤 날씨예요?', '기분 전환이 필요할 때 꼭 하는 일이 있어요?', '하루 중 제일 좋아하는 시간이 언제예요?'],
  '집과 일상': ['쉬는 날 아침은 보통 어떻게 시작해요?', '집에서 제일 좋아하는 자리가 어디예요?', '일상에서 소소하게 즐거운 일이 있어요?'],
  '먹는 즐거움': ['요즘 자주 생각나는 음식이 있어요?', '동네에 아껴 두는 단골집이 있어요?', '자신 있게 만들 수 있는 메뉴가 있어요?'],
  '문화·감성': ['요즘 마음에 오래 남은 장면이 있나요?', '자주 듣는 노래가 있어요?', '다시 보고 싶은 영화나 다시 읽고 싶은 책이 있어요?'],
  '여행': ['여행지에서 꼭 들르는 곳이 있어요?', '여행에서 꼭 챙기는 나만의 습관이 있어요?', '계획 없이 떠난다면 어디로 가고 싶어요?'],
  '산책·운동': ['자주 걷는 산책길이 있어요?', '몸을 움직일 땐 주로 뭘 해요?', '같이 해 보고 싶은 운동이 있어요?'],
  '취미': ['요즘 시간 가는 줄 모르고 하는 일이 있어요?', '최근에 새로 시작해 본 게 있어요?', '취미 덕분에 생긴 재밌는 일이 있었어요?'],
};

// 하루 동안 같은 질문 — 날짜 + 사람으로 셋 중 하나를 고른다
export function convoQuestion(topic: string, seed: string, day = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)): string {
  const qs = CONVO_QUESTIONS[topic] ?? CONVO_QUESTIONS['대화 방식'];
  let h = 0;
  for (const ch of `${day}:${seed}`) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return qs[Math.abs(h) % 3];
}
