// 야화 시연판 — 나를 담은 해시태그(실제 0200 user_hashtags) 시드. 목업 인물마다 3~5개(목록 안의 태그만)
import type { Row } from '../db';
import { PEOPLE } from '../people';

// 앱 목록(src/lib/hashtags.ts)에 있는 태그만 — 그 파일을 불러오면 목업 DB와 서로 불러오는 고리가 생겨 여기 적어 둔다
const POOL = ['다정한사람', '산책메이트', '카페탐방러', '필름감성', '대화가좋아', '느긋한주말', '작은행복', '전시메이트', '천천히스며드는', '빵지순례', '노을수집', '잘들어주는', '리액션부자', '맛집수집가', '러닝메이트', '여행계획러', '영화몰아보기', '홈카페', '아침형인간', '보드게임'];

function hash(s: string): number { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h >>> 0; }

export function seed(): Record<string, Row[]> {
  const rows: Row[] = PEOPLE.map((p) => {
    const pool = p.gender === 'F' ? [...POOL, '집순이', '테토녀', '에겐녀'] : [...POOL, '집돌이', '테토남', '에겐남'];
    const n = 3 + (hash(p.id) % 3);
    const tags: string[] = [];
    for (let i = 0; tags.length < n && i < 50; i++) {
      const t = pool[hash(`${p.id}:${i}`) % pool.length];
      if (!tags.includes(t)) tags.push(t);
    }
    return { user_id: p.id, tags, updated_at: '2026-12-03T00:00:00.000Z' };
  });
  return { user_hashtags: rows };
}
