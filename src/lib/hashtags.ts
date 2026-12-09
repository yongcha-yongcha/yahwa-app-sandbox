// 나를 담은 해시태그(12-03) — 목록에서 최대 5개. 서버 user_hashtags(0200)
// 목록은 리뉴얼 시연본(yahwa-ui-demo hashtags · tagGroups) 그대로: 추천 12 + 주제 8개.
// 표가 없으면(0200 적용 전) 읽기가 실패 → null → 해시태그 줄 · 고르기 화면을 숨긴다.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appNav } from './appNav';
import { supabase } from './supabase';
import { getCurrentUserId } from './previewStore';

export const MAX_TAGS = 5;

export const TAG_REC = ['다정한사람', '산책메이트', '카페탐방러', '필름감성', '대화가좋아', '느긋한주말', '작은행복', '전시메이트', '천천히스며드는', '빵지순례', '노을수집', '잘들어주는'];

// [주제, 태그들] — 성별 따라 바뀌는 셋(테토 · 에겐 · 집돌이)은 남성형으로 두고 tagsFor()에서 바꾼다
const GROUPS: [string, string[]][] = [
  ['나의 무드', ['테토남', '에겐남', '추구미확실', '갓생지향', '도파민수집가', '아보하', '느긋한하루', '작은행복', '새로운도전', '내속도대로', '소확행', '취향수집', '낭만주의', '현실주의', '슬로우라이프', '주말충전', '계획하는편', '즉흥적인편', '새로운경험', '편안함추구']],
  ['성격', ['다정한사람', '리액션부자', '웃음장벽낮음', '낯가림후친해짐', '차분한편', '호기심많음', '긍정적인편', '솔직한편', '세심한편', '은근장난꾸러기', '낯가림있음', '친해지면수다쟁이', '장난기많음', '공감잘해요', '생각이많음', '결정은빠르게', '책임감있는', '감수성풍부', '호탕한웃음', '조용한유머']],
  ['연애·대화', ['직진형', '천천히스며드는', '대화가좋아', '혼자만의시간', '잘들어주는', '연락은꾸준히', '서로존중', '표현하는편', '편안한사이', '깊은대화', '친구같은연애', '함께성장', '취향존중', '전화가좋아', '문자가편해', '자주보고싶어', '각자의시간', '스몰토크좋아', '진솔한대화', '소소한데이트']],
  ['집과 일상', ['집돌이', '산책메이트', '책읽는시간', '아침형인간', '느긋한주말', '집밥한끼', '공원산책', '햇살충전', '정리하는시간', '반려식물', '이불밖은위험해', '홈카페', 'OTT정주행', '주말늦잠', '집꾸미기', '반려견집사', '반려묘집사', '혼밥도좋아', '산책후집콕', '홈베이킹']],
  ['먹는 즐거움', ['카페탐방러', '맛집수집가', '빵지순례', '커피취향', '디저트좋아', '매운맛러버', '브런치메이트', '요리하는시간', '차한잔의여유', '동네단골', '떡볶이러버', '면덕후', '한식좋아', '초밥좋아', '비건관심', '신상카페', '아아파', '라떼파', '말차좋아', '야식메이트']],
  ['문화·감성', ['필름감성', '전시메이트', '플리공유', '영화몰아보기', '독서취향', '공연보러가요', '사진으로기록', '문구수집', '독립영화', '음악산책', '사진', '전시', '영화', '독서', '음악', '뮤지컬', '콘서트', '미술관', '팝업탐방', '애니메이션']],
  ['여행', ['여행계획러', '즉흥여행파', '바다좋아', '숲길여행', '골목탐방', '혼자여행', '기차여행', '노을수집', '가벼운피크닉', '새로운동네', '국내여행', '해외여행', '당일치기', '캠핑', '차박', '여행사진', '시장구경', '숙소에서쉬기', '걷는여행', '도시여행']],
  ['취미', ['러닝메이트', '운동루틴', '등산메이트', '자전거산책', '수영하는날', '요가로충전', '보드게임', '공방체험', '고양이좋아', '강아지좋아', '사진', '전시', '게임', '콘솔게임', '방탈출', '뜨개질', '그림그리기', '베이킹', '악기연주', '클라이밍', '테니스', '필라테스', '댄스', '야구직관', '축구관람', '레고', '퍼즐', '다이어리꾸미기', '드라이브', '향수수집']],
];

// 남성형 ↔ 여성형(같은 뜻) — 목록 표시와 '일치하는 태그' 비교에 쓴다
const PAIRS: [string, string][] = [['테토남', '테토녀'], ['에겐남', '에겐녀'], ['집돌이', '집순이']];
const toF = new Map(PAIRS);
const toM = new Map(PAIRS.map(([m, f]) => [f, m]));

export function tagGroups(female: boolean): [string, string[]][] {
  return GROUPS.map(([t, tags]) => [t, female ? tags.map((x) => toF.get(x) ?? x) : tags]);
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
