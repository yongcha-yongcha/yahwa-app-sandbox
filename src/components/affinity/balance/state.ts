// 오늘의 밸런스 — 화면 쪽 상태. 표지를 열었는지만 이번 배치(정오~정오) 동안 기억한다(고른 답은 서버 몫)
import { useSyncExternalStore } from 'react';

let openedKey = '';      // 표지를 연 배치
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function setBalanceOpened(batchKey: string, open: boolean) { openedKey = open ? batchKey : ''; emit(); }
export function useBalanceOpened(batchKey: string): boolean { return useSyncExternalStore(subscribe, () => openedKey === batchKey); }

// 시연판 전용 — 시연도구 '밸런스 카드로 가기'가 홈 카드 줄을 밸런스 카드(맨 앞 칸)로 넘긴다
let focusReq = 0;
export function requestBalanceFocus() { focusReq += 1; emit(); }
export function useBalanceFocusReq(): number { return useSyncExternalStore(subscribe, () => focusReq); }
