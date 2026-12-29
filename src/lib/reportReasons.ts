// 야화 — 신고 사유 공통 목록(대표 결정 1220). 앱 신고 창 세 곳(인연 프로필 PersonSheet · 채팅 ReportSheet ·
// 커뮤니티 CommunityMoreSheet)과 어드민 신고 패널이 같이 쓴다. 문구를 바꾸면 reports.reason에 그대로 저장되니
// 아래 LEGACY 매핑에 옛 문구를 남겨 둘 것.
export const REPORT_REASONS = ['부적절한 사진', '사칭·도용', '광고·금전 요구', '불쾌한 대화·표현', '기타'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

// 기타만 메모가 꼭 필요하다(나머지는 선택)
export const reportDetailRequired = (r: string) => r === '기타';

// 예전 앱이 저장한 사유 → 새 사유. 모르는 문자열은 null(어드민은 원문을 그대로 보여준다).
const LEGACY: Record<string, ReportReason> = {
  '부적절한 사진/음란물': '부적절한 사진',
  '허위 프로필 · 사칭': '사칭·도용',
  '허위 프로필': '사칭·도용',
  '허위 정보': '사칭·도용',
  '광고 · 금전 요구': '광고·금전 요구',
  '광고·사기 의심': '광고·금전 요구',
  '스팸/광고': '광고·금전 요구',
  '욕설 · 불쾌한 표현': '불쾌한 대화·표현',
  '욕설·불쾌한 표현': '불쾌한 대화·표현',
  '욕설/폭력적 언어': '불쾌한 대화·표현',
  '혐오/차별': '불쾌한 대화·표현',
};
export function normalizeReportReason(raw: string): ReportReason | null {
  if ((REPORT_REASONS as readonly string[]).includes(raw)) return raw as ReportReason;
  return LEGACY[raw] ?? null;
}
