// 오늘의 밸런스 카드 스타일(웹 전용 — 휴대폰 앱은 BalanceCard.native.tsx) — 시안(yahwa-renewal/design-mockups/balance-clean-1201, 12-01)의 CSS를 옮겼다.
// 정한 조합: 표지 T1 · 7 정면(민트 · 라벤더 카드) / 뒷면 배경 물들기 · 민트 · 라벤더 · 마름모 VS · 같은 쪽 얼굴
// 카드는 폭 330 기준으로 그리고, 실제 카드 폭에 맞춰 통째로 늘리거나 줄인다(BalanceCard).
// 움직임은 '움직임 줄이기'면 멈춘다.
export const BALANCE_CSS = `
.ybal{--n100:#E3E7EA;--n200:#CFD5DA;--n500:#818C94;--n600:#69757E;--n700:#505C65;--n800:#39444D;--n900:#273037;
  --r100:#F6E9EC;--r500:#B26073;
  --a1:#DDF2EA;--a2:#BFE6D7;--a3:#96D3BD;--a4:#6DBDA2;--a5:#4AA185;--a6:#2F7F66;
  --b1:#ECE7F8;--b2:#D9CFF1;--b3:#BFB0E6;--b4:#A190D6;--b5:#8571C2;--b6:#6A57A6;
  --ease-out:cubic-bezier(.23,1,.32,1);--ease-io:cubic-bezier(.77,0,.175,1);
  --sans:YahwaPretendard,-apple-system,sans-serif;
  position:absolute;left:0;top:0;width:330px;transform-origin:0 0;font-family:var(--sans);color:var(--n800);word-break:keep-all;-webkit-user-select:none;user-select:none}
.ybal p{margin:0}
.ybal *{box-sizing:border-box}
.ybal .bal{flex:none;overflow:visible}

/* 뒤집기 — 카드 한 장에 앞(표지) · 뒤(게임) */
.ybal .flipper{position:absolute;inset:0;perspective:1400px}
.ybal .in{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 640ms var(--ease-io)}
.ybal.open .in{transform:rotateY(180deg)}
.ybal .face{position:absolute;inset:0;border-radius:22px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.ybal .face.back{transform:rotateY(180deg)}

/* ── 표지 ── */
.ybal .cover{background:var(--r100)}
.ybal .rays{position:absolute;left:50%;top:268px;width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;
  background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.55) 0 7deg,rgba(255,255,255,0) 7deg 18deg);
  -webkit-mask:radial-gradient(closest-side,#000 30%,transparent 72%);mask:radial-gradient(closest-side,#000 30%,transparent 72%)}
.ybal .ribbon{position:absolute;left:-40px;right:-40px;top:230px;height:120px}
.ybal .top{position:absolute;left:0;right:0;top:22px;display:flex;justify-content:center}
.ybal .tag{display:flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--n800);font:700 12px/1 var(--sans);color:var(--n800)}
.ybal .ttl{position:absolute;left:0;right:0;top:60px;display:flex;justify-content:center;align-items:center;text-align:center;color:var(--n800);font:900 40px/48px var(--sans);letter-spacing:-1.8px}
.ybal .ttl span,.ybal .ttl em{font:inherit;letter-spacing:inherit;color:inherit;font-style:normal}
.ybal .ttl em{margin-left:8px}
.ybal .sub{position:absolute;left:0;right:0;top:112px;text-align:center;font:800 13px/18px var(--sans);letter-spacing:.2px;color:var(--n800)}
.ybal .hero{position:absolute;left:50%;top:150px;width:290px;height:250px;margin-left:-145px}
.ybal .hero .float{position:absolute;left:10px;top:-14px;width:270px;height:270px;object-fit:contain;animation:ybalFloat 3.2s ease-in-out infinite;-webkit-user-drag:none}
.ybal .hero .float-shadow{position:absolute;left:50%;top:236px;width:120px;height:14px;margin-left:-60px;border-radius:50%;background:rgba(57,68,77,.14);animation:ybalShadow 3.2s ease-in-out infinite}
@keyframes ybalFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes ybalShadow{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.78);opacity:.6}}
.ybal .foot2{position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center}
.ybal .foot2 span{display:flex;align-items:center;gap:6px;height:30px;padding:0 14px;border-radius:15px;background:rgba(255,255,255,.8);font:600 12px/1 var(--sans);color:var(--n700)}
.ybal .foot2 i{width:6px;height:6px;border-radius:3px;background:var(--r500)}

/* ── 뒷면 — 시안 높이(489)의 판(.st)을 카드 가운데에 놓는다. 배경 빛(.lt)만 카드 전체 ── */
.ybal .bk{position:absolute;inset:0;overflow:hidden;border-radius:22px;background:linear-gradient(180deg,#F1F4F6 0%,#E9EEF1 100%)}
.ybal .st{position:absolute;left:0;right:0;top:50%;height:489px;margin-top:-244.5px}
.ybal .lbl{position:absolute;left:0;right:0;top:22px;display:flex;justify-content:center;align-items:center;gap:6px;font:600 12px/16px var(--sans);color:var(--n600);z-index:3}
.ybal .qq{position:absolute;left:20px;right:20px;top:48px;text-align:center;font:900 26px/32px var(--sans);letter-spacing:-1px;color:var(--n900);z-index:3;text-wrap:balance}
/* 두 줄 질문 — 글씨를 26→24로 조금 줄이고, 카드는 16px 내리고 12px 낮춰서 덜 뜬다 */
.ybal .two .lbl{top:18px}
.ybal .two .qq{top:40px;font-size:24px;line-height:30px;letter-spacing:-.8px}
.ybal .two .opt{top:130px;height:184px}
.ybal .two .vs{top:222px}
.ybal .two .hint{top:346px}
.ybal .two .res{top:350px}

/* A · B 카드 — 바깥(.opt)은 고르기 전 흔들림, 가운데(.fl)는 고른 뒤 붕 뜸, 안(.pk)은 카드 자체 */
.ybal .opt{position:absolute;top:114px;width:138px;height:196px;transform-origin:50% 88%;z-index:2}
.ybal .opt.a{left:22px;animation:ybalWiggle 3.6s var(--ease-io) infinite}
.ybal .opt.b{left:170px;animation:ybalWiggle 3.6s var(--ease-io) -1.8s infinite}
@keyframes ybalWiggle{0%,46%,100%{transform:rotate(0)}6%{transform:rotate(-5deg)}14%{transform:rotate(4deg)}22%{transform:rotate(-2.5deg)}30%{transform:rotate(1.2deg)}38%{transform:rotate(0)}}
.ybal .fl{position:relative;width:100%;height:100%}
.ybal .pk{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:20px;background:#fff;box-shadow:0 0 0 1px var(--n100),0 8px 20px rgba(39,48,55,.08);cursor:pointer;transition:transform 300ms var(--ease-out),opacity 300ms var(--ease-out),box-shadow 500ms var(--ease-out);-webkit-tap-highlight-color:transparent;overflow:hidden}
.ybal .pk > span{position:relative;z-index:1}
.ybal .mk{width:40px;height:40px;margin-bottom:14px;border-radius:50%;display:grid;place-items:center;font:900 18px/1 var(--sans);transition:background-color 400ms var(--ease-out),color 400ms var(--ease-out)}
.ybal .a .mk{background:var(--a1);color:var(--a6)}.ybal .b .mk{background:var(--b1);color:var(--b6)}
.ybal .ans{font:900 30px/36px var(--sans);letter-spacing:-1px;color:var(--n900)}
.ybal .sub2{font:600 12px/16px var(--sans);color:var(--n600)}
@media (hover:hover) and (pointer:fine){.ybal.open .bk:not(.picked) .pk:hover{transform:translateY(-4px)}}
.ybal .bk:not(.picked) .pk:active{transform:scale(.97)}
/* 바닥 그림자 — 카드가 높이 뜰수록 작고 옅어진다 */
.ybal .shd{position:absolute;left:50%;bottom:-18px;width:112px;height:14px;margin-left:-56px;border-radius:50%;background:radial-gradient(closest-side,rgba(39,48,55,.22),rgba(39,48,55,0));opacity:0;transition:opacity 500ms var(--ease-out)}
.ybal .hint{position:absolute;left:0;right:0;top:338px;text-align:center;font:600 13px/18px var(--sans);color:var(--n500);transition:opacity 180ms var(--ease-out)}

/* VS — 마름모: 45도 돌린 진한 둥근 사각 + 흰 링. 글자는 똑바로 가운데 맞춘 뒤 그 자리에서 기울인다
   (브라우저가 기울임꼴을 흉내 내면 글자가 2px쯤 오른쪽으로 밀려 보여서) */
.ybal .vs{position:absolute;left:165px;top:212px;width:40px;height:40px;margin:-20px 0 0 -20px;display:grid;place-items:center;color:#fff;font:900 15px/1 var(--sans);z-index:3;transition:opacity 200ms var(--ease-out),transform 200ms var(--ease-out)}
.ybal .vs::before{content:"";position:absolute;inset:3px;border-radius:9px;background:var(--n900);transform:rotate(45deg);box-shadow:0 0 0 3px #fff,0 6px 14px rgba(39,48,55,.25)}
.ybal .vs .vt{position:relative;display:block;padding-left:.5px;letter-spacing:-.5px;transform:skewX(-10deg)}

/* 고른 뒤 — 고른 카드는 위로 붕 떠서 공중에서 천천히 오르내린다 */
.ybal .picked .opt{animation:none}
.ybal .picked .vs{opacity:0;transform:scale(.8)}
.ybal .picked .hint{opacity:0}
.ybal .pa .a .fl,.ybal .pb .b .fl{animation:ybalLift 700ms var(--ease-out) both,ybalBob 3.2s ease-in-out 700ms infinite}
@keyframes ybalLift{from{transform:translateY(0) scale(1)}to{transform:translateY(-18px) scale(1.04)}}
@keyframes ybalBob{0%,100%{transform:translateY(-18px) scale(1.04)}50%{transform:translateY(-27px) scale(1.04)}}
.ybal .two.pa .a .fl,.ybal .two.pb .b .fl{animation:ybalLift2 700ms var(--ease-out) both,ybalBob2 3.2s ease-in-out 700ms infinite}
@keyframes ybalLift2{from{transform:translateY(0) scale(1)}to{transform:translateY(-12px) scale(1.04)}}
@keyframes ybalBob2{0%,100%{transform:translateY(-12px) scale(1.04)}50%{transform:translateY(-18px) scale(1.04)}}
.ybal .pa .a .shd,.ybal .pb .b .shd{opacity:1;animation:ybalShd 3.2s ease-in-out 700ms infinite}
@keyframes ybalShd{0%,100%{transform:scaleX(.86);opacity:1}50%{transform:scaleX(.7);opacity:.55}}
.ybal .pa .a .pk,.ybal .pb .b .pk{box-shadow:0 0 0 1px rgba(227,231,234,.6),0 22px 40px -14px rgba(39,48,55,.22)}
.ybal .pa .a .mk{background:var(--a5);color:#fff}.ybal .pb .b .mk{background:var(--b5);color:#fff}
.ybal .pa .b .pk,.ybal .pb .a .pk{opacity:.4;transform:scale(.94)}

/* 배경 물들기 — 뒷면 전체가 고른 쪽부터 그 색으로 은은하게 물든다 */
.ybal .lt{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 900ms var(--ease-out)}
.ybal .pa .lt.a,.ybal .pb .lt.b{opacity:1}
.ybal .lt.a{background:radial-gradient(110% 75% at 26% 44%,color-mix(in srgb,var(--a2) 95%,transparent),color-mix(in srgb,var(--a1) 45%,transparent) 45%,transparent 75%)}
.ybal .lt.b{background:radial-gradient(110% 75% at 74% 44%,color-mix(in srgb,var(--b2) 95%,transparent),color-mix(in srgb,var(--b1) 45%,transparent) 45%,transparent 75%)}

/* 같은 쪽 얼굴 — 흐린 얼굴이 겹쳐 올라와 로딩 점처럼 출렁인 뒤('여럿 있다'는 티, 숫자 없이),
   가운데 한 명을 콕 집어 '그중 한 명을 소개할게요' → 그 사람 카드로 넘어간다. 고른 쪽 색(--m) */
.ybal .pa{--m5:var(--a5);--m6:var(--a6)}
.ybal .pb{--m5:var(--b5);--m6:var(--b6)}
.ybal .res{position:absolute;left:24px;right:24px;top:342px;opacity:0;transform:translateY(8px);transition:opacity 300ms var(--ease-out) 650ms,transform 300ms var(--ease-out) 650ms;z-index:3}
.ybal .picked .res{opacity:1;transform:none}
.ybal .ln{text-align:center;font:600 14px/20px var(--sans);color:var(--n700)}
.ybal .ln b{font-weight:800;color:var(--m6)}
.ybal .faces{display:flex;justify-content:center;align-items:center;margin-bottom:10px}
.ybal .faces .fw{position:relative;margin-left:-9px}
.ybal .faces .fw:first-child{margin-left:0}
.ybal .faces .fc{display:block;width:34px;height:34px;border-radius:50%;overflow:hidden;background:var(--n200);box-shadow:0 0 0 2.5px #F0F3F5;opacity:0;transform:translateY(8px);transition:opacity 360ms var(--ease-out),transform 360ms var(--ease-out)}
.ybal .faces .fc img{display:block;width:100%;height:100%;object-fit:cover;filter:blur(3px);transform:scale(1.25)}
.ybal .picked .faces .fc{opacity:1;transform:none}
.ybal .picked:not(.one) .faces .fw{animation:ybalWave 1s ease-in-out calc(1100ms + var(--d) * 110ms) infinite}
@keyframes ybalWave{0%,50%,100%{transform:translateY(0)}22%{transform:translateY(-7px)}}
.ybal .one .faces .fw:nth-child(3){z-index:2}
.ybal .one .faces .fw:nth-child(3) .fc{transform:scale(1.18);box-shadow:0 0 0 2.5px #F0F3F5,0 0 0 4.5px var(--m5);transition-delay:0s!important}
.ybal .one .faces .fw:not(:nth-child(3)) .fc{opacity:.45;transition-delay:0s!important}
.ybal .sw{position:relative;height:20px}
.ybal .sw > span{position:absolute;left:0;right:0;transition:opacity 280ms var(--ease-out),transform 280ms var(--ease-out)}
.ybal .sw .l2{opacity:0;transform:translateY(6px)}
.ybal .one .sw .l1{opacity:0;transform:translateY(-6px)}
.ybal .one .sw .l2{opacity:1;transform:none}

/* 이미 고른 뒤에 다시 보면(다른 칸에 갔다 오거나 앱을 다시 열면) — 움직임 없이 끝난 모습 그대로 */
.ybal .still *,.ybal .still *::before{transition:none!important}
.ybal .still.pa .a .fl,.ybal .still.pb .b .fl{animation:ybalBob 3.2s ease-in-out infinite}
.ybal .still.two.pa .a .fl,.ybal .still.two.pb .b .fl{animation:ybalBob2 3.2s ease-in-out infinite}

@media (prefers-reduced-motion:reduce){
  .ybal .in{transition:none}
  .ybal .hero .float,.ybal .hero .float-shadow,.ybal .opt,.ybal .fl,.ybal .shd,.ybal .faces .fw{animation:none!important}
  .ybal .pa .b .pk,.ybal .pb .a .pk{transform:none}
  .ybal .faces .fc,.ybal .res{transform:none!important}
}
`;

let injected = false;
export function injectBalanceCss() {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const el = document.createElement('style');
  el.id = 'yahwa-balance-css';
  el.textContent = BALANCE_CSS;
  document.head.appendChild(el);
}
