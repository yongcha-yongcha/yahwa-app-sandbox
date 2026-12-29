// 야화 — 소개 채움(리뉴얼 1120). MY 사진 둘레 링(%)과 프로필 수정의 채움 카드(n/6)가 같은 6칸을 센다.
// 칸: 대표 사진 · 사진 3장 · 기본 정보(필수 7개) · 음주 · 기본 소개 · 이야기 두 장 (+ 해시태그 3개 — 표 0200이 있을 때만, 12-03 · 12-18)
import { REQUIRED } from '../components/entry/DetailStep';
import { MIN_STORIES, storyOk } from '../components/entry/StoryStep';
import { MIN_TAGS } from './hashtags';

export type FillStep = 'photos' | 'details' | 'story' | 'tags';
export type FillSlot = { done: boolean; hint: string; step: FillStep };

export type FillInput = {
  photos: number;
  details: Partial<Record<(typeof REQUIRED)[number], unknown>>;
  drinking?: string | null;
  ideal?: string | null;
  extras?: { a?: string | null }[] | null;
  tags?: string[] | null;   // 나를 담은 해시태그 — null · 없으면 칸을 만들지 않는다(표 0200 전)
};

export function fillSlots(p: FillInput): FillSlot[] {
  const missing = REQUIRED.filter((k) => !p.details[k]).length;
  return [
    { done: p.photos >= 1, hint: '대표 사진을 올리면 소개가 시작돼요.', step: 'photos' },
    { done: p.photos >= 3, hint: `사진 ${Math.max(1, 3 - p.photos)}장을 더 올리면 첫인상이 또렷해져요.`, step: 'photos' },
    { done: !missing, hint: '기본 정보를 채우면 추천이 더 정확해져요.', step: 'details' },
    { done: !!p.drinking, hint: '음주 여부를 알려 주면 대화가 편해져요.', step: 'details' },
    { done: storyOk(p.ideal ?? ''), hint: '기본 소개를 적으면 마음이 더 잘 닿아요.', step: 'story' },
    { done: (p.extras ?? []).filter((x) => storyOk(x.a ?? '')).length >= 2, hint: '이야기를 두 장 담으면 대화 거리가 생겨요.', step: 'story' },
    ...(Array.isArray(p.tags) ? [{ done: p.tags.length >= MIN_TAGS, hint: `해시태그를 ${MIN_TAGS}개 이상 고르면 겹치는 사람이 보여요.`, step: 'tags' as const }] : []),
  ];
}

export const fillRateOf = (p: FillInput) => {
  const s = fillSlots(p);
  return s.filter((x) => x.done).length / s.length;
};

// 인연 프로필 필수 개수 — 사진 2장 + 이야기 3장(기본 소개 + 고른 질문 2개) + 해시태그 3개(12-18 확정, 이전 11-30은 이야기 2장 · 태그 없음).
// 이미 프로필을 완성한 예전 회원 중 모자란 사람은 앱에 들어오면 ProfileFillRecheck부터 본다(12-18 A안: 바로 막기).
// 예전 앱에서 쓴 짧은 글도 '답한 것'으로 센다(새로 저장할 때만 20자 규칙).
// tags: null · undefined(표 0200 전이거나 아직 읽는 중)면 해시태그는 세지 않는다
export const REQUIRED_PHOTOS = 2;
export function profileLacks(p: { photos?: string[] | null; ideal?: string | null; extras?: { a?: string | null }[] | null; tags?: string[] | null }) {
  const has = (s?: string | null) => !!(s ?? '').trim();
  const photos = p.photos?.length ?? 0;
  const stories = (has(p.ideal) ? 1 : 0) + Math.min(MIN_STORIES - 1, (Array.isArray(p.extras) ? p.extras : []).filter((x) => has(x?.a)).length);
  const tags = Array.isArray(p.tags) ? p.tags.length : null;
  return { photos, stories, tags, lacking: photos < REQUIRED_PHOTOS || stories < MIN_STORIES || (tags !== null && tags < MIN_TAGS) };
}
