// 야화 — NICE 휴대폰 본인인증(가입) 클라이언트. 서버: api/nice-start.ts · api/nice-return.ts · 0192.
// 웹: 클릭 순간 빈 팝업을 먼저 열고(팝업 차단 피하기) 주소를 받아 채운다 → 돌아오면 팝업이 알리고 닫힌다.
// 앱: 인앱 브라우저(openAuthSessionAsync)로 열고 yahwa://nice-done 으로 돌아오면 닫힌다.
// 결과는 어느 쪽이든 서버에서 my_nice_status로 다시 확인한다(돌아오는 신호는 '이제 확인해 보라'는 뜻뿐).
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';
import { apiOrigin } from './apiOrigin';

// fallback = 업체 장애라고 서버(nice-start)가 판단함 → 직접 입력 가입으로. 휴대폰 네트워크 오류는 unavailable(전환 안 함)
export type NiceOutcome = 'ok' | 'duplicate' | 'age' | 'failed' | 'canceled' | 'blocked' | 'unavailable' | 'fallback';
export type MyIdentity = { birth_year: number; birth_month: number; birth_day: number; gender: 'F' | 'M'; phone: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function status(rn: string): Promise<string> {
  const { data, error } = await supabase.rpc('my_nice_status' as never, { p_request_no: rn } as never);
  if (error) return 'pending';
  return (data as unknown as string) ?? 'failed';
}

async function start(platform: 'web' | 'native'): Promise<{ authUrl: string; rn: string } | NiceOutcome> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return 'failed';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);   // 서버는 길어도 10초 안에 답한다 — 그보다 늦으면 휴대폰 쪽 연결 문제
  try {
    const res = await fetch(`${apiOrigin()}/api/nice-start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ platform }),
      signal: ctrl.signal,
    });
    const j = await res.json().catch(() => null);
    if (j?.ok && j.auth_url && j.request_no) return { authUrl: j.auth_url, rn: j.request_no };
    if (j?.fallback === true) return 'fallback';
    return j?.reason === 'not_configured' || j?.reason === 'nice_unavailable' ? 'unavailable' : 'failed';
  } catch {
    return 'unavailable';
  } finally {
    clearTimeout(timer);
  }
}

const done = (s: string): s is NiceOutcome => s === 'ok' || s === 'duplicate' || s === 'age' || s === 'failed' || s === 'canceled';

export async function verifyWithNice(): Promise<NiceOutcome> {
  if (Platform.OS === 'web') {
    // await 전에 열어야 브라우저가 막지 않는다
    const popup = window.open('', 'yahwaNice', 'width=480,height=812,menubar=no,toolbar=no,location=no,status=no');
    if (!popup) return 'blocked';
    const s = await start('web');
    if (typeof s === 'string') { popup.close(); return s; }
    popup.location.href = s.authUrl;
    let signalled = false;
    const onMsg = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.type === 'yahwa-nice') signalled = true; };
    window.addEventListener('message', onMsg);
    try {
      const until = Date.now() + 15 * 60_000;
      while (Date.now() < until) {
        await sleep(1500);
        const closed = popup.closed;
        if (signalled || closed) {
          // 창이 닫힌 직후엔 서버 저장이 아직일 수 있다 — 몇 번 더 본다
          for (let i = 0; i < 4; i++) {
            const st = await status(s.rn);
            if (done(st)) return st;
            await sleep(800);
          }
          return 'canceled';
        }
        const st = await status(s.rn);
        if (done(st)) { try { popup.close(); } catch { /* 이미 닫힘 */ } return st; }
      }
      return 'canceled';
    } finally {
      window.removeEventListener('message', onMsg);
    }
  }

  const s = await start('native');
  if (typeof s === 'string') return s;
  await WebBrowser.openAuthSessionAsync(s.authUrl, 'yahwa://nice-done').catch(() => null);
  // 돌아온 방법(성공 리다이렉트 · 닫기 · 앱 전환)과 상관없이 서버 결과로 판단한다
  for (let i = 0; i < 6; i++) {
    const st = await status(s.rn);
    if (done(st)) return st;
    await sleep(700);
  }
  return 'canceled';
}

export async function fetchMyIdentity(): Promise<MyIdentity | null> {
  const { data, error } = await supabase.rpc('my_identity' as never);
  if (error) throw error;
  return (data as unknown as MyIdentity | null) ?? null;
}

// 가입 완료 — 인증 결과로 나이 잠금 · 생년월일 · 성별 · 번호를 서버가 채운다
export async function applyMyIdentity(): Promise<void> {
  const { error } = await supabase.rpc('apply_my_identity' as never);
  if (error) throw new Error(error.message);
}

export const NICE_MESSAGES: Record<Exclude<NiceOutcome, 'ok' | 'fallback'>, string> = {
  duplicate: '이미 야화에 가입된 분이에요. 처음 가입한 계정으로 로그인해 주세요.',
  age: '야화는 만 19세~45세만 가입할 수 있어요.',
  failed: '본인인증을 마치지 못했어요. 다시 시도해 주세요.',
  canceled: '본인인증을 마치지 않았어요.',
  blocked: '팝업이 막혀 있어요. 이 사이트의 팝업을 허용한 뒤 다시 눌러 주세요.',
  unavailable: '지금은 본인인증을 할 수 없어요. 잠시 후 다시 시도해 주세요.',
};
