// 오늘의 밸런스 — 질문 모양과 공통 도우미. 질문 목록 · 순서는 서버(0196 balance_questions)가 정한다.
// chip: 고른 쪽 칩 문구 — 홈 카드엔 "같이 {chip}", 프로필엔 "전 {chip}예요/이에요"(받침 있으면 '이에요')

export type BalanceSide = 'a' | 'b';
export type BalanceQuestion = {
  text: string;
  a: { label: string; sub: string; chip: string };
  b: { label: string; sub: string; chip: string };
};

// 색 — A 민트 · B 라벤더(1~6 밝은 → 진한). 시안 design-mockups/balance-clean-1201 c3
export const BAL_COLORS = {
  a: ['#DDF2EA', '#BFE6D7', '#96D3BD', '#6DBDA2', '#4AA185', '#2F7F66'],
  b: ['#ECE7F8', '#D9CFF1', '#BFB0E6', '#A190D6', '#8571C2', '#6A57A6'],
} as const;
export const BAL_A = BAL_COLORS.a[3], BAL_B = BAL_COLORS.b[3];

// "전 부먹파예요" / "전 아침형이에요" — 마지막 글자 받침으로 고른다
export function iAmChip(chip: string): string {
  const c = chip.charCodeAt(chip.length - 1);
  const batchim = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  return `전 ${chip}${batchim ? '이에요' : '예요'}`;
}

// 저울 아이콘(웹 카드용 SVG 문자열) — 고른 쪽으로 기울고 그쪽 접시가 채워져요
export function scaleIcon(pick: BalanceSide | '' = '', size = 16, ink = '#39444D'): string {
  const t = pick === 'a' ? 'rotate(-14 8 5)' : pick === 'b' ? 'rotate(14 8 5)' : '';
  const da = pick === 'a' ? 'translate(.15 1.21)' : pick === 'b' ? 'translate(.15 -1.21)' : '';
  const db = pick === 'a' ? 'translate(-.15 -1.21)' : pick === 'b' ? 'translate(-.15 1.21)' : '';
  return `<svg class="bal" width="${size}" height="${size}" viewBox="0 0 16 16"><path d="M8 2.5v11M5 13.5h6" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/><path transform="${t}" d="M2.5 5h11" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/><path transform="${da}" d="M1.2 9.2 3 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" fill="${pick === 'a' ? BAL_A : 'none'}" stroke="${BAL_A}" stroke-width="1.4" stroke-linejoin="round"/><path transform="${db}" d="M11.2 9.2 13 5l1.8 4.2a1.8 1.8 0 0 1-3.6 0z" fill="${pick === 'b' ? BAL_B : 'none'}" stroke="${BAL_B}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
}
