// 오늘의 밸런스 카드 — 인연 홈 카드 줄의 맨 앞 칸(1번 인연 앞).
// 앞면은 표지(하트 캐릭터가 A · B 카드를 든 그림), [열어보기]를 누르면 옆으로 뒤집히며 오늘의 질문이 나온다.
// 뒷면에서는 카드를 바로 눌러 고른다(따로 고르기 버튼 없음). 고르면 고른 카드가 떠오르고 배경이 그쪽 색으로 물들며,
// 같은 쪽을 고른 사람들의 흐린 얼굴이 출렁이다가 가운데 한 명을 콕 집는다 → 그 사람 카드로 넘어간다(DiscoveryGrid).
// 웹 전용: 시안 HTML · CSS를 그대로 그려 카드 폭에 맞춰 늘리거나 줄인다. 휴대폰 앱은 BalanceCard.native.tsx(RN)를 쓴다.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { scaleIcon, type BalanceQuestion, type BalanceSide } from './content';
import { injectBalanceCss } from './styles';

const BASE_W = 330;
const RIBBON = '<svg class="ribbon" viewBox="0 0 410 120" preserveAspectRatio="none"><path d="M0 70C70 20 130 110 205 62S340 10 410 60" fill="none" stroke="#E4DDF2" stroke-width="26" stroke-linecap="round" opacity=".9"/></svg>';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function coverHtml(date: string): string {
  return `<div class="rays"></div>${RIBBON}
    <div class="top"><span class="tag">${scaleIcon('')}둘 중 하나만 골라요</span></div>
    <p class="ttl"><span>오늘의</span><em>밸런스</em></p>
    <p class="sub">하루 한 판 · 같은 쪽을 고른 한 사람을 소개해요</p>
    <div class="hero"><span class="float-shadow"></span><img class="float" src="/balance/heart-7-c3.png" width="270" height="270" alt="양손에 A · B 카드를 든 하트 캐릭터" draggable="false"></div>
    <div class="foot2"><span><i></i>${date} 질문이 도착했어요</span></div>`;
}

// 고른 상태는 여기 넣지 않는다 — 고르는 순간 클래스만 바꿔야 떠오름 · 물들기 · 얼굴이 움직이며 나온다
function backHtml(q: BalanceQuestion, date: string): string {
  const opt = (k: BalanceSide) => `<div class="opt ${k}"><span class="shd"></span><div class="fl"><div class="pk" data-pick="${k}" role="button" aria-label="${esc(q[k].label)} 고르기">
    <span class="mk">${k.toUpperCase()}</span><span class="ans">${esc(q[k].label)}</span><span class="sub2">${esc(q[k].sub)}</span></div></div></div>`;
  return `<div class="bk">
    <div class="lt a"></div><div class="lt b"></div>
    <div class="st">
      <p class="lbl">${scaleIcon('')}오늘의 밸런스 · ${date}</p>
      <p class="qq">${esc(q.text)}</p>
      ${opt('a')}${opt('b')}
      <span class="vs" aria-hidden="true"><span class="vt">VS</span></span>
      <p class="hint">마음이 가는 쪽을 눌러요</p>
      <div class="res"></div>
    </div></div>`;
}

// 같은 쪽 얼굴 다섯 — 가운데(3번째)가 소개할 사람. 아직 같은 쪽 사람이 없으면(서버가 나중에 채운다) 찾는 중이라고만
function resHtml(faces: string[]): string {
  if (!faces.length) return '<p class="ln">같은 쪽 사람을 찾고 있어요</p>';
  const row = `<div class="faces">${faces.map((src, i) => `<span class="fw" style="--d:${i}"><span class="fc" style="transition-delay:${750 + i * 70}ms"><img src="${esc(src)}" alt=""></span></span>`).join('')}</div>`;
  return `${row}<p class="ln sw"><span class="l1">나랑 같은 쪽을 고른 사람이 <b>여럿</b> 있어요</span><span class="l2">그중 <b>한 명</b>을 소개할게요</span></p>`;
}

export function BalanceCard({ w, h, q, opened, pick, date, faces, onPress, onPick }: {
  w: number; h: number;
  q: BalanceQuestion;              // 오늘의 질문
  opened: boolean;                 // 표지를 열었는지(뒤집힌 상태)
  pick: BalanceSide | '';          // 오늘 고른 답
  date: string;                    // '11월 28일'
  faces: string[];                 // 같은 쪽을 고른 사람들 사진(흐리게) — 가운데가 소개받은 사람
  onPress: () => void;             // 카드 아무 데나 누름(옆 카드면 넘어오기 · 표지면 열기)
  onPick: (side: BalanceSide) => void;
}) {
  useEffect(() => { injectBalanceCss(); }, []);
  const front = useMemo(() => ({ __html: coverHtml(date) }), [date]);
  const back = useMemo(() => ({ __html: backHtml(q, date) }), [q, date]);
  const backRef = useRef<HTMLDivElement>(null);
  // 이 카드가 보이는 동안 고르면 움직임과 함께, 이미 고른 채로 그려지면 끝난 모습 그대로
  const pickedHere = useRef(!pick);
  // 고른 답을 지우면(시연도구 '다시 하기') 뒷면을 새로 그린다
  const [backKey, setBackKey] = useState(0);
  const prevPick = useRef(pick);
  useEffect(() => {
    if (prevPick.current && !pick) { pickedHere.current = true; setBackKey((n) => n + 1); }
    prevPick.current = pick;
  }, [pick]);

  // 질문이 두 줄로 넘어가면 .two — 글꼴이 늦게 와도 다시 잰다
  useEffect(() => {
    const bk = backRef.current?.querySelector('.bk');
    const qq = bk?.querySelector('.qq') as HTMLElement | null;
    if (!bk || !qq) return;
    const fit = () => bk.classList.toggle('two', qq.offsetHeight > 40);
    fit();
    (document as any).fonts?.ready?.then(fit);
  }, [back, backKey]);

  useEffect(() => {
    const bk = backRef.current?.querySelector('.bk') as HTMLElement | null;
    if (!bk || !pick || bk.classList.contains('picked')) return;
    (bk.querySelector('.res') as HTMLElement).innerHTML = resHtml(faces);
    if (!pickedHere.current) { bk.classList.add('picked', 'p' + pick, 'one', 'still'); return; }
    // 흔들리던 각도에서 그대로 0도로 돌아오게(툭 끊기지 않게)
    bk.querySelectorAll<HTMLElement>('.opt').forEach((o) => {
      const m = getComputedStyle(o).transform;
      o.style.animation = 'none';
      o.style.transform = m === 'none' ? '' : m;
      void o.offsetWidth;
      o.style.transition = 'transform 320ms cubic-bezier(.23,1,.32,1)';
      o.style.transform = 'rotate(0deg)';
    });
    bk.classList.add('picked', 'p' + pick);
    if (!faces.length) return;
    // 얼굴이 다 올라와 출렁인 뒤 — 출렁임을 제자리로 부드럽게 멈추고 가운데 한 명을 콕 집는다
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      bk.querySelectorAll<HTMLElement>('.fw').forEach((fw) => {
        const m = getComputedStyle(fw).transform;
        fw.style.transform = m === 'none' ? '' : m;
        fw.style.animation = 'none';
        void fw.offsetWidth;
        fw.style.transition = 'transform 260ms cubic-bezier(.23,1,.32,1)';
        fw.style.transform = 'translateY(0)';
      });
      bk.classList.add('one');
    }, reduce ? 300 : 2600);
  }, [pick, back, backKey, faces]);

  const k = w / BASE_W;
  const onClick = (e: any) => {
    const el = (e.target as HTMLElement).closest?.('[data-pick]') as HTMLElement | null;
    if (opened && !pick && el) { onPick(el.dataset.pick as BalanceSide); return; }
    onPress();
  };
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 22, overflow: 'hidden', cursor: 'pointer' }} onClick={onClick}>
      <div className={`ybal${opened ? ' open' : ''}`} style={{ height: h / k, transform: `scale(${k})` }}>
        <div className="flipper"><div className="in">
          <div className="face front cover" dangerouslySetInnerHTML={front} />
          <div key={backKey} ref={backRef} className="face back" dangerouslySetInnerHTML={back} />
        </div></div>
      </div>
    </div>
  );
}
