// 나를 담은 해시태그(12-03) — 목록에서 3~10개(12-18 확정: 최소 3 · 최대 10). 서버 user_hashtags(0200)
// 주제는 12-18 가입 시안(design-mockups/home-feed-1218 signup-final) 기준: 추천 + 14개 주제를 한 페이지에 쌓는다.
// 기존 주제 8개의 태그는 그대로 두고(연애·대화 → 대화 방식 · 연락 습관 · 연애 스타일로 나눔, 운동 태그는 산책·운동으로),
// 새 주제의 태그는 시안에 나온 태그로 채웠다. '데이트'의 문화생활 · 공방·체험 · 함께 놀기 태그는 시안에 없어 시연판에서 임시로 채운 것.
// 표가 없으면(0200 적용 전) 읽기가 실패 → null → 해시태그 줄 · 고르기 화면을 숨긴다.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appNav } from './appNav';
import { supabase } from './supabase';
import { getCurrentUserId } from './previewStore';

export const MIN_TAGS = 3;
export const MAX_TAGS = 10;

export const TAG_REC = ['다정한사람', '산책메이트', '카페탐방러', '필름감성', '대화가좋아', '느긋한주말', '작은행복', '전시메이트', '천천히스며드는', '빵지순례', '노을수집', '잘들어주는'];

// 주제 — 이름 · 안내 한 줄 · 태그 묶음([작은 묶음 이름 | null, 태그들]). 작은 묶음 이름은 '데이트'에만 있다.
// 성별 따라 바뀌는 셋(테토 · 에겐 · 집돌이)은 남성형으로 두고 tagGroups()에서 바꾼다
export type TagTopic = { name: string; desc: string; groups: [string | null, string[]][] };
const one = (name: string, desc: string, tags: string[]): TagTopic => ({ name, desc, groups: [[null, tags]] });
const GROUPS: TagTopic[] = [
  one('첫 만남', '처음 만날 때 어떤 자리가 편한가요?', ['가벼운커피', '한끼부터', '나란히걷기', '낮에만나요', '퇴근후한시간', '주말오후', '조용한곳에서', '취향얘기부터', '약속은미리', '동네에서', '편한옷차림', '대화가먼저', '두번째약속은천천히']),
  { name: '데이트', desc: '같이 해 보고 싶은 일을 골라 주세요.', groups: [
    ['카페·디저트', ['핸드드립', '로스터리투어', '구움과자', '티타임', '케이크투어', '과일디저트', '한옥카페', '북카페', '베이커리투어']],
    ['맛집·식사', ['국수맛집', '분식투어', '파스타맛집', '시장간식', '골목식당', '같이장보기', '쿠킹클래스', '야시장구경']],
    ['산책·나들이', ['한강피크닉', '야경산책', '고궁산책', '강아지산책', '숲길산책', '수목원', '소품샵투어', '자전거여행']],
    ['문화생활', ['심야영화', '독립서점', '연극보기', '재즈바', '전시데이트', '야외공연']],
    ['공방·체험', ['도자기공방', '반지공방', '향수만들기', '캔들만들기', '꽃꽂이', '원데이클래스']],
    ['함께 놀기', ['볼링', '오락실', '보드게임카페', '방탈출데이트', '만화카페', '코인노래방']],
  ] },
  one('연락 습관', '연락할 때 편안한 방식은?', ['연락은꾸준히', '하루끝안부', '아침인사', '문자가편해', '전화가좋아', '답장은천천히', '일상사진공유', '짧게자주', '집도착연락']),
  one('애정 표현', '내가 다정함을 표현하는 방법은?', ['표현하는편', '취향기억하기', '응원한마디', '말없이곁에', '고맙단말자주', '작은선물', '손편지', '칭찬은바로', '챙겨주는마음']),
  one('연애 스타일', '내가 꿈꾸는 편안한 연애는?', ['직진형', '천천히스며드는', '편안한사이', '친구같은연애', '일상같은연애', '함께성장', '서로존중', '취향존중', '다른취향도환영', '작은약속지키기', '자주보고싶어', '각자의시간', '혼자만의시간', '소소한데이트']),
  one('대화 방식', '어떤 대화를 나눌 때 편안함을 느끼나요?', ['대화가좋아', '잘들어주는', '깊은대화', '진솔한대화', '스몰토크좋아', '일상수다', '질문이많아요', '편한침묵', '생각정리후대화', '서로의관점']),
  one('성격', '친구들이 말하는 나는 어떤 사람인가요?', ['다정한사람', '리액션부자', '웃음장벽낮음', '낯가림후친해짐', '차분한편', '호기심많음', '긍정적인편', '솔직한편', '세심한편', '은근장난꾸러기', '낯가림있음', '친해지면수다쟁이', '장난기많음', '공감잘해요', '생각이많음', '결정은빠르게', '책임감있는', '감수성풍부', '호탕한웃음', '조용한유머']),
  one('나의 무드', '나를 가장 잘 표현하는 취향은?', ['테토남', '에겐남', '추구미확실', '갓생지향', '도파민수집가', '아보하', '느긋한하루', '작은행복', '새로운도전', '내속도대로', '소확행', '취향수집', '낭만주의', '현실주의', '슬로우라이프', '주말충전', '계획하는편', '즉흥적인편', '새로운경험', '편안함추구']),
  one('집과 일상', '쉬는 날에는 주로 무엇을 하나요?', ['집돌이', '책읽는시간', '아침형인간', '느긋한주말', '집밥한끼', '햇살충전', '정리하는시간', '반려식물', '이불밖은위험해', '홈카페', 'OTT정주행', '주말늦잠', '집꾸미기', '반려견집사', '반려묘집사', '혼밥도좋아', '산책후집콕', '홈베이킹']),
  one('먹는 즐거움', '함께 먹어 보고 싶은 음식은?', ['카페탐방러', '맛집수집가', '빵지순례', '커피취향', '디저트좋아', '매운맛러버', '브런치메이트', '요리하는시간', '차한잔의여유', '동네단골', '떡볶이러버', '면덕후', '한식좋아', '초밥좋아', '비건관심', '신상카페', '아아파', '라떼파', '말차좋아', '야식메이트']),
  one('문화·감성', '최근 마음에 남은 영화나 책은?', ['필름감성', '전시메이트', '플리공유', '영화몰아보기', '독서취향', '공연보러가요', '사진으로기록', '문구수집', '독립영화', '음악산책', '사진', '전시', '영화', '독서', '음악', '뮤지컬', '콘서트', '미술관', '팝업탐방', '애니메이션']),
  one('여행', '함께 떠나고 싶은 여행은?', ['여행계획러', '즉흥여행파', '바다좋아', '숲길여행', '골목탐방', '혼자여행', '기차여행', '노을수집', '가벼운피크닉', '새로운동네', '국내여행', '해외여행', '당일치기', '캠핑', '차박', '여행사진', '시장구경', '숙소에서쉬기', '걷는여행', '도시여행']),
  one('산책·운동', '몸을 움직이는 나만의 방법은?', ['산책메이트', '공원산책', '꽃구경', '러닝메이트', '운동루틴', '헬스', '등산메이트', '자전거산책', '수영하는날', '요가로충전', '필라테스', '클라이밍', '테니스', '댄스']),
  one('취미', '요즘 푹 빠져 있는 것은?', ['보드게임', '공방체험', '고양이좋아', '강아지좋아', '사진', '전시', '게임', '콘솔게임', '방탈출', '뜨개질', '그림그리기', '베이킹', '악기연주', '야구직관', '축구관람', '레고', '퍼즐', '다이어리꾸미기', '드라이브', '향수수집']),
];

// 남성형 ↔ 여성형(같은 뜻) — 목록 표시와 '일치하는 태그' 비교에 쓴다
const PAIRS: [string, string][] = [['테토남', '테토녀'], ['에겐남', '에겐녀'], ['집돌이', '집순이']];
const toF = new Map(PAIRS);
const toM = new Map(PAIRS.map(([m, f]) => [f, m]));

export function tagGroups(female: boolean): TagTopic[] {
  if (!female) return GROUPS;
  return GROUPS.map((g) => ({ ...g, groups: g.groups.map(([n, tags]) => [n, tags.map((x) => toF.get(x) ?? x)] as [string | null, string[]]) }));
}
// 태그가 속한 주제(12-19 프로필 태그 시트) — 여성형 태그도 남성형으로 찾는다
export function topicOfTag(tag: string): TagTopic | null {
  const t = toM.get(tag) ?? tag;
  return GROUPS.find((g) => g.groups.some(([, tags]) => tags.includes(t))) ?? null;
}
// 비교용 — 여성형을 남성형으로 모은다(테토녀 = 테토남)
const norm = (t: string) => toM.get(t) ?? t;
export function sameTags(mine: string[] | null | undefined): Set<string> {
  return new Set((mine ?? []).map(norm));
}
export const isSameTag = (mine: Set<string>, t: string) => mine.has(norm(t));

const KEY = (uid: string | null) => ['user-hashtags', uid ?? ''] as const;

// 그 회원의 태그. 표가 없거나 읽지 못하면 null(기능 숨김), 고른 적 없으면 []
export function useUserHashtags(userId: string | null | undefined) {
  return useQuery<string[] | null>({
    queryKey: KEY(userId ?? null),
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('user_hashtags').select('tags').eq('user_id', userId).maybeSingle();
      if (error) return null;
      return Array.isArray(data?.tags) ? (data.tags as string[]) : [];
    },
  });
}
export function useMyHashtags() {
  return useUserHashtags(getCurrentUserId());
}

// 지금 서버가 받는 최대 개수 — 0204 전에는 5개(user_hashtags_max5), 0204가 들어가면 앱 업데이트 없이 10개.
// 0204의 가벼운 함수(mark_visits_seen, 빈 목록이라 아무것도 안 바뀜)가 있는지로 안다. 모르는 동안과 실패는 안전한 5개
const OLD_MAX_TAGS = 5;
export function useMaxTags(): number {
  const q = useQuery<number>({
    queryKey: ['hashtags-max'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { error } = await (supabase as any).rpc('mark_visits_seen', { p_ids: [] });
      return error ? OLD_MAX_TAGS : MAX_TAGS;
    },
  });
  return q.data ?? OLD_MAX_TAGS;
}

export function useSaveMyHashtags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (tags: string[]) => {
      const uid = getCurrentUserId();
      if (!uid) throw new Error('로그인이 필요해요');
      const clean = Array.from(new Set(tags)).slice(0, MAX_TAGS);
      const { error } = await (supabase as any).from('user_hashtags').upsert({ user_id: uid, tags: clean, updated_at: new Date().toISOString() });
      if (error) throw error;
      return clean;
    },
    onSuccess: (tags) => { qc.setQueryData(KEY(getCurrentUserId()), tags); },
  });
}

// ── 태그를 아직 안 고른 사람 이끌기(12-03, 시안 hashtag-nudge-1203) ─────────────────
// 상대 프로필 한 줄 · 인연 홈 안내 · MY 채움 카드에서 '고르기'를 누르면 프로필 수정의 해시태그 고르기로 바로 연다.
// 이렇게 연 고르기는 '완료'에서 바로 저장하고 닫힌다(ProfileEdit consumeOpenTags).
let openTagsNext = false;
export function openTagPicker() { openTagsNext = true; appNav({ kind: 'profileEdit' }); }
export function consumeOpenTags(): boolean { const v = openTagsNext; openTagsNext = false; return v; }

// 인연 홈 안내 순서 — 밸런스 말풍선이 먼저. 해시태그 안내는 밸런스 말풍선을 본 묶음이 지난 뒤(다음 인연 묶음 · 다음 실행) 한 번.
// 기록은 이 기기에(회원별): 밸런스 말풍선을 처음 본 묶음 · 해시태그 안내를 닫았는지
type TipState = { balanceSeen: string | null; hashtagDone: boolean; loaded: boolean };
let tip: TipState = { balanceSeen: null, hashtagDone: false, loaded: false };
let tipUid: string | null = null;
const tipSubs = new Set<() => void>();
const tipEmit = () => tipSubs.forEach((f) => f());
const K_BAL = (u: string) => `yahwa-balance-tip-seen:${u}`;
const K_TAG = (u: string) => `yahwa-hashtag-tip-done:${u}`;
async function loadTips(uid: string | null) {
  if (!uid || tipUid === uid) return;
  tipUid = uid;
  tip = { balanceSeen: null, hashtagDone: false, loaded: false };
  try {
    const [b, t] = await Promise.all([AsyncStorage.getItem(K_BAL(uid)), AsyncStorage.getItem(K_TAG(uid))]);
    if (tipUid !== uid) return;
    tip = { balanceSeen: b, hashtagDone: t === '1', loaded: true };
  } catch { tip = { ...tip, loaded: true }; }
  tipEmit();
}
export function useHomeTips(): TipState {
  const uid = getCurrentUserId();
  useEffect(() => { void loadTips(uid); }, [uid]);
  return useSyncExternalStore((f) => { tipSubs.add(f); return () => { tipSubs.delete(f); }; }, () => tip, () => tip);
}
export function markBalanceTipSeen(batchKey: string) {
  if (!tipUid || tip.balanceSeen) return;
  tip = { ...tip, balanceSeen: batchKey };
  AsyncStorage.setItem(K_BAL(tipUid), batchKey).catch(() => {});
  tipEmit();
}
export function markHashtagTipDone() {
  if (!tipUid || tip.hashtagDone) return;
  tip = { ...tip, hashtagDone: true };
  AsyncStorage.setItem(K_TAG(tipUid), '1').catch(() => {});
  tipEmit();
}
