import{c as e,n as t,o as n,t as r}from"./store.C4tFj_Rd.js";import{t as i}from"./site.C68m48cs.js";var a={2026:{incomeTaxRate:.03,localTaxRate:.003},2027:{incomeTaxRate:.02,localTaxRate:.002}};function o(e,t,n){let r=function(e,t){if(!Number.isFinite(e)||e<0)throw RangeError(`gross must be a non-negative finite number`);let n=Math.floor(e),r=Math.floor(n*t),i=Math.floor(r*.1),a=r+i;return{incomeTax:r,localTax:i,withholding:a,net:n-a}}(e,n);return{year:t,incomeTaxRate:n,localTaxRate:Math.round(n*.1*1e3)/1e3,...r,effectiveRate:e>0?r.withholding/Math.floor(e):0}}function s(e){if(!Number.isFinite(e.gross)||e.gross<0)throw RangeError(`gross must be a non-negative finite number`);let t=Math.floor(e.gross),n=e.period===`year`?`year`:`month`,r=!!e.exceptionOccupation,i=a[2026].incomeTaxRate,s=r?i:a[2027].incomeTaxRate,c=o(t,2026,i),l=o(t,2027,s),u=l.net-c.net,d,f,p,m,h,g;return n===`year`?(f=u,h=c.net,g=l.net,d=Math.round(u/12),p=Math.round(c.net/12),m=Math.round(l.net/12)):(d=u,p=c.net,m=l.net,f=u*12,h=c.net*12,g=l.net*12),{input:{gross:t,period:n,exceptionOccupation:r},year2026:c,year2027:l,diffPerPayment:u,monthlyDiff:d,annualDiff:f,monthlyNet2026:p,monthlyNet2027:m,annualNet2026:h,annualNet2027:g,exceptionApplied:r}}function c(e){let t=new URLSearchParams;return t.set(`gross`,String(Math.floor(e.gross))),t.set(`period`,e.period),t.set(`exception`,e.exceptionOccupation?`1`:`0`),t.toString()}var l=`2027 프리랜서 원천징수 2.2% vs 3.3% 계산기`,u=i(`/calculator/2027-withholding/`),d=document.getElementById(`wh-form`),f=document.getElementById(`wh-gross`),p=document.getElementById(`wh-exception`),m=document.getElementById(`wh-error`),h=document.getElementById(`wh-results`),g=document.getElementById(`wh-summary-line`),_=document.getElementById(`wh-main`),v=document.getElementById(`wh-table`),y=document.getElementById(`wh-toast`),b=document.getElementById(`wh-fav`),x=null,S;function C(e){return`${Math.round(e).toLocaleString(`ko-KR`)}원`}function w(e){return`${+(e*100).toFixed(1)}%`}function T(e){y.textContent=e,y.classList.remove(`hidden`),S&&window.clearTimeout(S),S=window.setTimeout(()=>y.classList.add(`hidden`),2600)}function E(){let e=(new FormData(d).get(`period`)??`month`)===`year`?`year`:`month`;return{gross:Number(f.value),period:e,exceptionOccupation:p.checked}}function D(e){f.value=String(e.gross);let t=d.querySelector(`input[name="period"][value="${e.period}"]`);t&&(t.checked=!0),p.checked=!!e.exceptionOccupation}function O(e){return e===`month`?`월`:`연`}function k(e,t){let n=t===2026?e.year2026:e.year2027,r=t===2027;return`
      <article class="print-plain rounded-2xl border ${r?`border-blue-300 bg-blue-50/60`:`border-slate-200 bg-white`} p-5 shadow-sm">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base font-bold text-slate-900">${t}년 지급분</h3>
          <span class="rounded-full ${r?`bg-blue-700 text-white`:`bg-slate-200 text-slate-700`} px-2.5 py-0.5 text-xs font-bold">${w(n.incomeTaxRate+n.localTaxRate)}</span>
        </div>
        <dl class="mt-3 space-y-1.5 text-sm">
          <div class="flex justify-between gap-2"><dt class="text-slate-600">소득세 (${w(n.incomeTaxRate)})</dt><dd class="tabular text-slate-800">-${C(n.incomeTax)}</dd></div>
          <div class="flex justify-between gap-2"><dt class="text-slate-600">지방소득세 (${w(n.localTaxRate)})</dt><dd class="tabular text-slate-800">-${C(n.localTax)}</dd></div>
          <div class="flex justify-between gap-2 border-t border-slate-200 pt-1.5"><dt class="font-semibold text-slate-700">원천징수 합계</dt><dd class="tabular font-semibold text-slate-900">-${C(n.withholding)}</dd></div>
          <div class="flex items-baseline justify-between gap-2 pt-1.5"><dt class="font-bold text-slate-900">실수령액</dt><dd class="tabular text-xl font-extrabold ${r?`text-blue-800`:`text-slate-900`}">${C(n.net)}</dd></div>
        </dl>
        <p class="mt-2 text-xs text-slate-500">${O(e.input.period)} 기준 세전 ${C(e.input.gross)}</p>
      </article>`}function A(e){let t=O(e.input.period);g.textContent=`세전 ${C(e.input.gross)} (${t} 기준) · ${e.exceptionApplied?`3.3% 유지 예외 직종`:`2027년 2.2% 적용`}`,h.classList.remove(`hidden`),_.innerHTML=`
      <section class="print-plain rounded-2xl border border-blue-200 bg-blue-50/70 p-5 shadow-sm sm:p-6" aria-label="차액 요약">
        ${e.exceptionApplied?`<p class="text-2xl font-extrabold text-slate-900">3.3% 유지 직종 — 차액 없음</p>
         <p class="mt-2 text-sm text-slate-700">선택한 직종은 2027년에도 원천징수 3.3%가 유지되어 2026년과 실수령액이 같습니다.</p>`:`<p class="text-2xl font-extrabold tracking-tight text-blue-800 sm:text-3xl">${t} ${C(Math.abs(e.diffPerPayment))} · 연 ${C(Math.abs(e.annualDiff))} 더 받습니다</p>
         <p class="mt-2 text-sm text-slate-700">세전 ${C(e.input.gross)}(${t}) 기준, 원천징수가 ${t} ${C(e.year2026.withholding-e.year2027.withholding)} 줄어 실수령액이 늘어납니다.</p>`}
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          ${k(e,2026)}
          ${k(e,2027)}
        </div>
      </section>`,v.innerHTML=`
      <section class="print-plain rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-label="월·연 실수령액 비교">
        <h3 class="text-base font-bold text-slate-900">월·연 실수령액 비교</h3>
        <div class="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full min-w-[520px] text-sm">
            <thead>
              <tr class="bg-slate-50 text-left text-xs text-slate-500">
                <th scope="col" class="px-3 py-2 font-semibold">구분</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">2026년 (3.3%)</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">2027년 (${e.exceptionApplied?`3.3% 유지`:`2.2%`})</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">차액</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-t border-slate-100">
                <th scope="row" class="px-3 py-2 text-left font-medium text-slate-800">월 실수령액</th>
                <td class="px-3 py-2 text-right tabular">${C(e.monthlyNet2026)}</td>
                <td class="px-3 py-2 text-right tabular">${C(e.monthlyNet2027)}</td>
                <td class="px-3 py-2 text-right tabular font-bold ${e.monthlyDiff>0?`text-blue-800`:`text-slate-600`}">${e.monthlyDiff>0?`+`:``}${C(e.monthlyDiff)}</td>
              </tr>
              <tr class="border-t border-slate-100">
                <th scope="row" class="px-3 py-2 text-left font-medium text-slate-800">연 실수령액</th>
                <td class="px-3 py-2 text-right tabular">${C(e.annualNet2026)}</td>
                <td class="px-3 py-2 text-right tabular">${C(e.annualNet2027)}</td>
                <td class="px-3 py-2 text-right tabular font-bold ${e.annualDiff>0?`text-blue-800`:`text-slate-600`}">${e.annualDiff>0?`+`:``}${C(e.annualDiff)}</td>
              </tr>
              <tr class="border-t border-slate-100 bg-slate-50">
                <th scope="row" class="px-3 py-2 text-left font-medium text-slate-800">원천징수 합계 (${t})</th>
                <td class="px-3 py-2 text-right tabular">${C(e.year2026.withholding)}</td>
                <td class="px-3 py-2 text-right tabular">${C(e.year2027.withholding)}</td>
                <td class="px-3 py-2 text-right tabular font-bold text-slate-800">-${C(e.year2026.withholding-e.year2027.withholding)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mt-2 text-xs text-slate-500">월 환산은 12개월로 나눠 원 단위로 반올림했습니다. 소득세·지방소득세 원 미만 절사 기준이라 실제 원천징수와 1원 이내 차이가 날 수 있습니다.</p>
      </section>`}function j(e){try{window.history.replaceState(null,``,`${window.location.pathname}?${c(e)}`)}catch{}}function M(e={}){let t=E();if(!Number.isFinite(t.gross)||t.gross<0)m.textContent=`세전 금액을 0 이상의 숫자로 입력해 주세요.`,m.classList.remove(`hidden`),h.classList.add(`hidden`);else try{let n=s(t);m.classList.add(`hidden`),m.textContent=``,x={input:t,result:n},A(n),e.updateUrl!==!1&&j(t),e.saveRecent&&r({id:`withholding`,title:l,href:`${u}?${c(t)}`,summary:`월 ${n.monthlyDiff>=0?`+`:``}${C(n.monthlyDiff)} · 연 ${n.annualDiff>=0?`+`:``}${C(n.annualDiff)}`,at:new Date().toISOString()}),e.scroll&&h.scrollIntoView({behavior:`smooth`,block:`start`})}catch(e){m.textContent=e instanceof Error?e.message:`금액을 확인해 주세요.`,m.classList.remove(`hidden`),h.classList.add(`hidden`)}}d.addEventListener(`submit`,e=>{e.preventDefault(),M({saveRecent:!0,scroll:!0})}),d.addEventListener(`change`,()=>M({saveRecent:!1})),f.addEventListener(`input`,()=>M({saveRecent:!1})),document.getElementById(`wh-reset`)?.addEventListener(`click`,()=>{D({gross:3e6,period:`month`,exceptionOccupation:!1}),M()}),document.getElementById(`wh-share`)?.addEventListener(`click`,async()=>{let e=`${window.location.origin}${window.location.pathname}?${c(E())}`;T(await t(e)?`공유 링크를 복사했습니다.`:`복사에 실패했습니다. 주소창의 URL을 복사해 주세요.`)}),document.getElementById(`wh-copy`)?.addEventListener(`click`,async()=>{x&&T(await t(function(e){let t=O(e.input.period),n=e.exceptionApplied?` · 3.3% 유지 예외 직종`:``;return[`[혜택나침반] 2027 원천징수 계산 결과 (기준일 2026-12-25)`,`• 조건: 세전 ${C(e.input.gross)} (${t} 기준)${n}`,`• 2026년 3.3%: 원천징수 ${C(e.year2026.withholding)} → 실수령 ${C(e.year2026.net)} (${t})`,`• 2027년 ${e.exceptionApplied?`3.3%`:`2.2%`}: 원천징수 ${C(e.year2027.withholding)} → 실수령 ${C(e.year2027.net)} (${t})`,`• 차액: 월 ${e.monthlyDiff>=0?`+`:``}${C(e.monthlyDiff)} · 연 ${e.annualDiff>=0?`+`:``}${C(e.annualDiff)}`,`• 월 실수령: 2026 ${C(e.monthlyNet2026)} → 2027 ${C(e.monthlyNet2027)} / 연 실수령: 2026 ${C(e.annualNet2026)} → 2027 ${C(e.annualNet2027)}`,`※ 소득세법 제129조(법률 제22151호, 2027-01-01 시행) 기준. 원천징수는 선납이라 종합소득세 정산에서 달라질 수 있습니다.`].join(`
`)}(x.result))?`결과 요약을 복사했습니다.`:`복사에 실패했습니다.`)}),document.getElementById(`wh-print`)?.addEventListener(`click`,()=>window.print());var N={id:`withholding`,title:l,href:u,description:`2027년 1월 1일 지급분부터 원천징수 2.2%로 바뀌는 만큼 2026년 3.3%와 실수령액을 비교합니다.`};function P(){let e=n(N.id);b.setAttribute(`aria-pressed`,e?`true`:`false`);let t=b.querySelector(`[data-star]`),r=b.querySelector(`[data-label]`);t&&(t.textContent=e?`★`:`☆`),r&&(r.textContent=e?`즐겨찾기 저장됨`:`즐겨찾기 저장`),b.classList.toggle(`border-amber-400`,e),b.classList.toggle(`bg-amber-50`,e)}b.addEventListener(`click`,()=>{let t=e(N);P(),T(t?`즐겨찾기에 저장했습니다.`:`즐겨찾기에서 해제했습니다.`)}),D(function(e){let t=new URLSearchParams(e),n=t.get(`gross`),r=n===null||n.trim()===``?NaN:Number(n);return{gross:Number.isFinite(r)&&r>=0?Math.min(Math.floor(r),1e9):3e6,period:t.get(`period`)===`year`?`year`:`month`,exceptionOccupation:t.get(`exception`)===`1`||t.get(`exception`)===`true`}}(window.location.search)),P(),M({updateUrl:!1});