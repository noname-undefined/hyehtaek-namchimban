import{c as e,n as t,o as n,t as r}from"./store.C4tFj_Rd.js";import{t as i}from"./site.C68m48cs.js";var a={checkedAt:`2026-12-25`,effectiveFrom:`2027-07-01`,retroactiveFrom:`2027-01-01`,welcomeGrant:{amounts:{1:1e7,2:12e6,3:15e6},priorityAdd:5e6,installments:4,installmentMonthOffsets:[0,3,6,9],payMethod:`현금`},childAllowance:{monthlyBase:2e5,monthlyPriority:3e5,homeCareAddOn:3e5,homeCareAddOnMonths:24,totalMonths:156,cashShareOfBase:.5},retroExample:{firstMeetingVoucherFirstChild:2e6,parentalBenefit0PerMonth:1e6,description:`복지부 예시: 1월생 첫째가 상반기에 첫만남이용권 200만원 + 부모급여 600만원 = 800만원을 받았고, 개편 기준 상반기 아이맞이지원금 몫은 500만원(250만×2회)이므로 300만원 초과분을 하반기 아이맞이지원금에서 차감합니다. 아동기본수당은 1~6월분 차액을 7월에 일괄 지급합니다.`},comparison:{currentTotal:356e5,newTotal:484e5,diff:128e5,scope:`수도권(기본지역)·첫째·가정보육·0~12세`,note:`보건복지부 질의응답 표와 제3자 계산기 교차 확인치입니다. 다른 출생순위·우대지역·어린이집 조건의 현행(개편 전) 총액은 이 조사에서 확인되지 않았습니다.`},statusNote:`2027-12-25 확인 기준: 예산 의결(2026-12-02)과 복지부 발표(2026-12-03)로 방향은 확정됐으나, 근거 법률인 아동수당법 개정안은 2026-12-21 법제사법위원회 통과 단계로 본회의 의결 여부가 확인되지 않았습니다. 우대지역 최종 목록·세부 신청 절차·지급일도 미발표입니다.`},o={1:`첫째`,2:`둘째`,3:`셋째 이상`},s=/^(\d{4})-(\d{2})-(\d{2})$/;function c(e){let t=s.exec(e);if(!t)throw RangeError(`birthDate must be YYYY-MM-DD (received: ${String(e)})`);let n=Number(t[1]),r=Number(t[2]),i=Number(t[3]),a=new Date(Date.UTC(n,r-1,i));if(a.getUTCFullYear()!==n||a.getUTCMonth()!==r-1||a.getUTCDate()!==i)throw RangeError(`birthDate is not a valid calendar date: ${e}`);return{year:n,month:r,day:i}}function l(e){let t=Math.floor(e/12),n=e%12+1;return`${t}-${String(n).padStart(2,`0`)}`}function u(e,t,n,r){let i=r.birthYear*12+(r.birthMonth-1),s=a.welcomeGrant.amounts[n],c=r.region===`priority`?a.welcomeGrant.priorityAdd:0,u=s+c,d=Math.floor(u/a.welcomeGrant.installments),f=a.welcomeGrant.installmentMonthOffsets.map((e,t)=>({index:t+1,monthOffset:e,yearMonth:l(i+e),amount:d})),p=r.region===`priority`?a.childAllowance.monthlyPriority:a.childAllowance.monthlyBase,m=r.care===`home`?a.childAllowance.homeCareAddOn:0,h=r.care===`home`?a.childAllowance.homeCareAddOnMonths:0,g=a.childAllowance.totalMonths,_=p*g,v=m*h,y=_+v,b={monthlyBase:p,monthlyAddOn:m,monthlyInitial:p+m,monthlyStandard:p,monthlyBaseCash:p*a.childAllowance.cashShareOfBase,monthlyBaseVoucher:p*(1-a.childAllowance.cashShareOfBase),monthsTotal:g,addOnMonths:h,totalBase:_,totalAddOn:v,total:y,startYearMonth:l(i),endYearMonth:l(i+g-1)};return{key:e,label:t,order:n,orderLabel:o[n],welcome:{base:s,priorityAdd:c,total:u,perInstallment:d,installments:f},allowance:b,lifetimeTotal:u+y}}function d(e,t){let{birthYear:n,birthMonth:r,care:i,region:o,twins:s,childOrder:c}=t;if(n<2027)return{applies:!1,notes:[`2027-01-01 이전 출생아는 이번 개편(아이맞이지원금·아동기본수당)의 소급 적용 대상이 아닙니다. 기존 제도가 유지됩니다.`]};if(n>2027||r>6)return{applies:!1,notes:[n>2027?`2028년 이후 출생아는 시행 후 출생으로, 2027년 제도가 그대로 유지된다고 가정한 참고 계산입니다.`:`2027년 7월 이후 출생아는 제도 시행 후 출생이므로 상반기 기존 급여와의 차액 정산 대상이 아닙니다(2027년 제도가 유지된다고 가정).`]};let l=7-r,u=a.welcomeGrant.installmentMonthOffsets.filter(e=>r+e<=6),d=u.length*e.length,f=u.reduce((t,n)=>t+e.reduce((e,t)=>e+(t.welcome.installments.find(e=>e.monthOffset===n)?.amount??0),0),0),p=[`제도 시행일은 2027-07-01이지만, 2027-01-01 출생아부터 소급 적용됩니다. 1~6월 출생아는 6월까지 기존 급여(첫만남이용권·부모급여·아동수당)를 받고 7월 이후 차액을 정산합니다.`,`상반기에 이미 받은 기존 급여가 개편 기준 상반기 아이맞이지원금 몫보다 많으면 그 초과분을 하반기 아이맞이지원금에서 차감합니다.`,`아동기본수당은 1~6월분 차액을 7월에 일괄 지급합니다(차액 = 아동기본수당 − 상반기 수령한 기존 아동수당, 정확한 금액은 기존 급여 수령액에 따라 달라짐).`,`정확한 지급일·세부 정산 기준은 아직 발표되지 않았습니다(2026-12-25 기준).`];if(s||c!==1||i!==`home`||o!==`general`)return p.unshift(`확인된 복지부 정산 예시는 "1월생·첫째·가정양육·기본지역" 조건뿐입니다. 현재 조건(출생순위·보육형태·우대지역·다태아 중 하나 이상)의 정확한 정산액은 세부 기준이 발표되기 전까지 계산하지 않습니다.`),{applies:!0,birthMonth:r,h1Months:l,h1NewInstallments:d,h1NewAmount:f,numeric:!1,notes:p};let m=a.retroExample.firstMeetingVoucherFirstChild+a.retroExample.parentalBenefit0PerMonth*l,h=Math.max(0,m-f);return p.unshift(`아래 수치는 복지부가 제시한 "1월생·첫째·가정양육" 예시(첫만남이용권 200만원 + 부모급여 600만원 = 800만원 vs 상반기 아이맞이지원금 500만원 → 300만원 차감)와 같은 구조를 출생월에 맞춰 적용한 참고 추정치입니다. 부모급여는 0세 월 100만원 기준입니다.`),{applies:!0,birthMonth:r,h1Months:l,h1NewInstallments:d,h1NewAmount:f,numeric:!0,existingH1Amount:m,excessDeduction:h,notes:p}}function f(e){let{year:t,month:n}=c(e.birthDate),r={birthDate:e.birthDate,birthYear:t,birthMonth:n,childOrder:e.childOrder,region:e.region,care:e.care,twins:!!e.twins};if(t<2027)return{eligible:!1,ineligibleReason:`before-2027`,assumedFutureYear:!1,input:r,children:[],welcomeTotal:0,allowanceTotal:0,lifetimeTotal:0,yearly:[],settlement:d([],r),comparison:{available:!1,note:`2027-01-01 이전 출생아는 이번 개편(아이맞이지원금·아동기본수당) 적용 대상이 아닙니다. 기존 제도(첫만남이용권·부모급여·아동수당 등)가 유지되며, 이 계산기는 2027년 개편 기준만 계산합니다.`}};let i=r.twins?[u(`a`,`아이 1 (쌍둥이 중 먼저 출생)`,r.childOrder,r),u(`b`,`아이 2 (쌍둥이 중 나중 출생)`,function(e){return Math.min(3,e+1)}(r.childOrder),r)]:[u(`a`,`이번 출생아`,r.childOrder,r)],o=i.reduce((e,t)=>e+t.welcome.total,0),s=i.reduce((e,t)=>e+t.allowance.total,0),l=o+s,f=function(e,t){let n=t.birthYear*12+(t.birthMonth-1),r=new Map;for(let i of e){let e=new Map;for(let t of i.welcome.installments)e.set(n+t.monthOffset,t.amount);for(let a=0;a<i.allowance.monthsTotal;a++){let o=n+a,s=Math.floor(o/12),c=r.get(s)??{welcome:0,allowance:0};c.welcome+=e.get(o)??0;let l=t.care===`home`&&a<i.allowance.addOnMonths;c.allowance+=i.allowance.monthlyBase+(l?i.allowance.monthlyAddOn:0),r.set(s,c)}}let i=[...r.keys()].sort((e,t)=>e-t),a=0;return i.map(e=>{let t=r.get(e),n=t.welcome+t.allowance;return a+=n,{year:e,welcome:t.welcome,allowance:t.allowance,total:n,cumulative:a}})}(i,r),p=d(i,r),m={eligible:!0,assumedFutureYear:t>2027,input:r,children:i,welcomeTotal:o,allowanceTotal:s,lifetimeTotal:l};return{...m,yearly:f,settlement:p,comparison:function(e){let{input:t,eligible:n,children:r,lifetimeTotal:i}=e;return!n||r.length===0?{available:!1,note:`2027-01-01 이후 출생(예정)아가 아니어서 개편안 비교 대상이 아닙니다.`}:!t.twins&&t.childOrder===1&&t.region===`general`&&t.care===`home`&&t.birthYear===2027?{available:!0,currentTotal:a.comparison.currentTotal,newTotal:i,diff:i-a.comparison.currentTotal,scope:a.comparison.scope,note:a.comparison.note}:{available:!1,newTotal:i,note:`현행(개편 전) 총액은 복지부가 제시한 "${a.comparison.scope}" 기준(${Math.round(a.comparison.currentTotal/1e4).toLocaleString(`ko-KR`)}만원)만 확인됐습니다. 현재 조건의 현행 총액은 확인되지 않아 증감을 표시하지 않습니다. 개편 후 금액은 위 계산 결과를 참고하세요.`}}(m)}}function p(e){let t=new URLSearchParams;return t.set(`birth`,e.birthDate),t.set(`order`,String(e.childOrder)),t.set(`region`,e.region),t.set(`care`,e.care),t.set(`twins`,e.twins?`1`:`0`),t.toString()}var m=`2026-12-25`,h=`2027 양육지원금 계산기`,g=i(`/calculator/child-benefit/`);function _(e){return e===0?`0원`:e%1e4==0?`${(e/1e4).toLocaleString(`ko-KR`)}만원`:function(e){return`${Math.round(e).toLocaleString(`ko-KR`)}원`}(e)}function v(e){return`${e>=0?`+`:`-`}${_(Math.abs(e))}`}function y(e){let[t,n]=e.split(`-`);return`${t}년 ${Number(n)}월`}function b(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}var x={general:`일반 지역`,priority:`우대지역(가정)`},S={home:`0~1세 가정양육`,institution:`어린이집·기관 이용`};function C(e){return[`출생(예정)일 ${e.birthDate}`,e.twins?`쌍둥이·다태아 2명`:null,e.twins?`${e.childOrder===3?`셋째 이상`:e.childOrder===2?`둘째`:`첫째`} 출산`:e.childOrder===3?`셋째 이상`:e.childOrder===2?`둘째`:`첫째`,x[e.region],S[e.care]].filter(Boolean).join(` · `)}var w=document.getElementById(`cb-form`),T=document.getElementById(`cb-birth`),E=document.getElementById(`cb-twins`),D=document.getElementById(`cb-error`),O=document.getElementById(`cb-results`),k=document.getElementById(`cb-summary-line`),A=document.getElementById(`cb-overview`),j=document.getElementById(`cb-children`),M=document.getElementById(`cb-settlement`),N=document.getElementById(`cb-yearly`),P=document.getElementById(`cb-compare`),F=document.getElementById(`cb-notices`),I=document.getElementById(`cb-toast`),L=document.getElementById(`cb-fav`),R=null,z;function B(e){I.textContent=e,I.classList.remove(`hidden`),z&&window.clearTimeout(z),z=window.setTimeout(()=>I.classList.add(`hidden`),2600)}function V(){let e=Number(new FormData(w).get(`order`)??1),t=e===2?2:e===3?3:1,n=(new FormData(w).get(`region`)??`general`)===`priority`?`priority`:`general`,r=(new FormData(w).get(`care`)??`home`)===`institution`?`institution`:`home`;return{birthDate:T.value,childOrder:t,region:n,care:r,twins:E.checked}}function H(e){T.value=e.birthDate;let t=w.querySelector(`input[name="order"][value="${e.childOrder}"]`);t&&(t.checked=!0);let n=w.querySelector(`input[name="region"][value="${e.region}"]`);n&&(n.checked=!0);let r=w.querySelector(`input[name="care"][value="${e.care}"]`);r&&(r.checked=!0),E.checked=!!e.twins}function U(e,t){R={input:e,result:t},k.textContent=C(e)+(t.assumedFutureYear?` · 2028년 이후는 2027년 제도 유지 가정`:``),O.classList.remove(`hidden`),t.eligible?(A.innerHTML=function(e){return`
      <section class="print-plain rounded-2xl border border-blue-200 bg-blue-50/70 p-5 shadow-sm sm:p-6" aria-label="총 예상 수령액">
        <p class="text-sm font-semibold text-blue-800">출생~13세(만 12세) 총 예상 수령액${e.children.length>1?` (아이 ${e.children.length}명 합산)`:``}</p>
        <p class="mt-1 text-3xl font-extrabold tracking-tight tabular text-slate-900 sm:text-4xl">${_(e.lifetimeTotal)}</p>
        <dl class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-blue-100 bg-white p-4">
            <dt class="text-xs font-semibold text-slate-500">아이맞이지원금 (4회 분할)</dt>
            <dd class="mt-1 text-xl font-extrabold tabular text-slate-900">${_(e.welcomeTotal)}</dd>
          </div>
          <div class="rounded-xl border border-blue-100 bg-white p-4">
            <dt class="text-xs font-semibold text-slate-500">아동기본수당 (156개월)</dt>
            <dd class="mt-1 text-xl font-extrabold tabular text-slate-900">${_(e.allowanceTotal)}</dd>
          </div>
        </dl>
        <p class="mt-3 text-xs leading-relaxed text-slate-600">
          ※ 2027-01-01 이후 출생아 기준 정부 발표·예산 확정안. 아동수당법 개정안 본회의 의결 여부·우대지역 목록·지급일은 미확인(기준일 ${m}).
        </p>
      </section>`}(t),j.innerHTML=t.children.map(t=>function(e,t){let n=t.region===`priority`&&t.care===`home`?`<p class="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">우대지역 가산(월 30만원)과 가정양육 가산(+30만원)의 중복 적용 방식은 세부 기준이 발표되지 않아 단순 합산(월 60만원)으로 가정했습니다.</p>`:``,r=e.welcome.priorityAdd?`기본 ${_(e.welcome.base)} + 우대지역 ${_(e.welcome.priorityAdd)}`:`기본 ${_(e.welcome.base)}`;return`
      <article class="print-plain rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-lg font-bold text-slate-900">${b(e.label)} · ${b(e.orderLabel)}</h3>
          <p class="text-sm text-slate-600">이 아이 0~12세 합계 <strong class="text-slate-900">${_(e.lifetimeTotal)}</strong></p>
        </div>
        <div class="mt-4 grid gap-6 lg:grid-cols-2">
          <section aria-label="아이맞이지원금">
            <h4 class="flex flex-wrap items-center gap-2 text-base font-bold text-slate-900">
              아이맞이지원금
              <span class="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/25">법 개정 대기</span>
            </h4>
            <p class="mt-1 text-sm text-slate-700">총액 <strong>${_(e.welcome.total)}</strong> <span class="text-slate-500">(${r})</span> · 4회 균등 분할</p>
            <div class="mt-3 overflow-hidden rounded-xl border border-slate-200">${function(e){let t=e.welcome.installments.map(e=>`
        <tr>
          <td class="border-b border-slate-100 px-3 py-2 font-medium text-slate-900">${e.index}회차</td>
          <td class="border-b border-slate-100 px-3 py-2 text-slate-700">${y(e.yearMonth)} <span class="text-xs text-slate-500">(${e.monthOffset===0?`출생 월`:`출생 ${e.monthOffset}개월 후`})</span></td>
          <td class="border-b border-slate-100 px-3 py-2 text-right tabular font-semibold text-slate-900">${_(e.amount)}</td>
        </tr>`).join(``);return`
      <table class="w-full text-sm">
        <caption class="sr-only">${b(e.label)} 아이맞이지원금 4회 분할 일정(예시 배치)</caption>
        <thead>
          <tr class="text-left text-xs text-slate-500">
            <th scope="col" class="px-3 pb-1.5 font-semibold">회차</th>
            <th scope="col" class="px-3 pb-1.5 font-semibold">예정 시점(예시)</th>
            <th scope="col" class="px-3 pb-1.5 text-right font-semibold">금액</th>
          </tr>
        </thead>
        <tbody>${t}</tbody>
      </table>`}(e)}</div>
            <p class="mt-2 text-xs leading-relaxed text-slate-500">
              ※ 지급 시점은 “출생 후 1년간 분기 4회” 기준을 출생월·3·6·9개월로 배치한 예시이며 정확한 지급일은 미발표입니다.
            </p>
          </section>
          <section aria-label="아동기본수당">
            <h4 class="flex flex-wrap items-center gap-2 text-base font-bold text-slate-900">
              아동기본수당
              <span class="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/25">법 개정 대기</span>
            </h4>
            <dl class="mt-3 space-y-2 text-sm">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-slate-100 pb-2">
                <dt class="text-slate-600">0~1세 월액 <span class="text-xs">(${e.allowance.monthlyAddOn?`가정양육 가산 포함`:`가정양육 가산 없음`})</span></dt>
                <dd class="tabular font-bold text-slate-900">${_(e.allowance.monthlyInitial)}</dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-slate-100 pb-2">
                <dt class="text-slate-600">2세 이후 월액</dt>
                <dd class="tabular font-bold text-slate-900">${_(e.allowance.monthlyStandard)}</dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-slate-100 pb-2">
                <dt class="text-slate-600">지급 기간</dt>
                <dd class="tabular text-right text-slate-800">${y(e.allowance.startYearMonth)} ~ ${y(e.allowance.endYearMonth)} <span class="text-slate-500">(${e.allowance.monthsTotal}개월)</span></dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-slate-100 pb-2">
                <dt class="text-slate-600">0~1세 가정양육 가산</dt>
                <dd class="tabular text-right text-slate-800">${e.allowance.totalAddOn?`월 ${_(e.allowance.monthlyAddOn)} × ${e.allowance.addOnMonths}개월 = ${_(e.allowance.totalAddOn)}`:`해당 없음`}</dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-slate-100 pb-2">
                <dt class="text-slate-600">기본금액 지급 수단</dt>
                <dd class="tabular text-right text-slate-800">현금 ${_(e.allowance.monthlyBaseCash)} + 지역사랑상품권 등 ${_(e.allowance.monthlyBaseVoucher)}</dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <dt class="font-semibold text-slate-800">13세까지 합계</dt>
                <dd class="tabular text-base font-extrabold text-slate-900">${_(e.allowance.total)}</dd>
              </div>
            </dl>
            <p class="mt-2 text-xs text-slate-500">기본 ${_(e.allowance.totalBase)} + 가정양육 가산 ${_(e.allowance.totalAddOn)} · 가산금 지급 수단은 미발표</p>
            ${n}
          </section>
        </div>
      </article>`}(t,e)).join(``),M.classList.remove(`hidden`),M.innerHTML=function(e){let t=e.settlement;if(!t.applies)return`
        <section class="print-plain rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-label="소급·차액 정산 안내">
          <h3 class="text-lg font-bold text-slate-900">소급·차액 정산</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-700">${b(t.notes[0]??``)}</p>
        </section>`;let n=t.numeric?`
        <div class="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full min-w-[420px] text-sm">
            <tbody>
              <tr><th scope="row" class="border-b border-slate-100 bg-slate-50 px-3 py-2 text-left font-medium text-slate-700">상반기 기존 급여 수령분 <span class="text-xs">(첫만남이용권 200만 + 부모급여 월 100만×${t.h1Months}개월)</span></th><td class="border-b border-slate-100 px-3 py-2 text-right tabular font-semibold">${_(t.existingH1Amount??0)}</td></tr>
              <tr><th scope="row" class="border-b border-slate-100 bg-slate-50 px-3 py-2 text-left font-medium text-slate-700">상반기 아이맞이지원금 몫 <span class="text-xs">(${t.h1NewInstallments}회차)</span></th><td class="border-b border-slate-100 px-3 py-2 text-right tabular font-semibold">${_(t.h1NewAmount??0)}</td></tr>
              <tr><th scope="row" class="bg-amber-50 px-3 py-2 text-left font-semibold text-amber-950">하반기 아이맞이지원금에서 차감 예상</th><td class="bg-amber-50 px-3 py-2 text-right tabular font-extrabold text-amber-950">${_(t.excessDeduction??0)}</td></tr>
            </tbody>
          </table>
        </div>`:`<p class="mt-3 rounded-lg bg-slate-50 px-3.5 py-3 text-sm leading-relaxed text-slate-700">현재 조건은 확인된 복지부 정산 예시(1월생·첫째·가정양육·기본지역)와 달라 <strong>차감액을 계산하지 않습니다.</strong> 참고: 복지부 예시는 1월생 첫째가 상반기 기존 급여 800만원을 받고 개편 기준 상반기 몫 500만원과 비교해 300만원을 하반기 아이맞이지원금에서 차감하는 구조입니다.</p>`;return`
      <section class="print-plain rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm sm:p-6" aria-label="2027년 1~6월생 소급·차액 정산 안내">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-lg font-bold text-slate-900">2027년 ${t.birthMonth}월생 소급·차액 정산 안내</h3>
          <span class="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-800 ring-1 ring-inset ring-violet-600/20">${t.numeric?`참고 추정`:`세부 기준 미발표`}</span>
        </div>
        <p class="mt-2 text-sm leading-relaxed text-slate-700">
          2027년 7월 1일 시행이지만 1월 1일 출생아부터 소급 적용됩니다. 출생 월부터 6월까지 <strong>${t.h1Months}개월</strong> 동안 기존 급여를 받고, 상반기 아이맞이지원금 몫(<strong>${t.h1NewInstallments}회차</strong>)과 비교해 초과분을 하반기 지급분에서 차감합니다. 아동기본수당은 1~6월분 차액을 7월에 일괄 지급합니다.
        </p>
        ${n}
        <ul class="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
          ${t.notes.map(e=>`<li>${b(e)}</li>`).join(``)}
        </ul>
      </section>`}(t),N.innerHTML=function(e){let t=e.yearly,n=Math.max(...t.map(e=>e.total),1);return`
      <section class="print-plain rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-label="연도별 현금흐름">
        <h3 class="text-lg font-bold text-slate-900">연도별 현금흐름 (출생 연도 ~ 만 12세)</h3>
        <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span class="inline-flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400"></span> 아이맞이지원금</span>
          <span class="inline-flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded-sm bg-blue-600"></span> 아동기본수당</span>
        </div>
        <div class="mt-4 space-y-2" role="img" aria-label="연도별 수령액 막대 차트. 정확한 수치는 아래 표를 참고하세요.">
          ${t.map(e=>{let t=e.welcome/n*100,r=e.allowance/n*100;return`
          <div class="bar-row" title="${e.year}년: ${_(e.total)} (아이맞이지원금 ${_(e.welcome)}, 아동기본수당 ${_(e.allowance)})">
            <span class="tabular font-medium text-slate-700">${e.year}년</span>
            <div class="bar-track flex" aria-hidden="true">
              <span class="block h-full bg-amber-400" style="width:${t.toFixed(2)}%"></span>
              <span class="block h-full bg-blue-600" style="width:${r.toFixed(2)}%"></span>
            </div>
            <span class="tabular text-right text-xs font-semibold text-slate-800">${_(e.total)}</span>
          </div>`}).join(``)}
        </div>
        <div class="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full min-w-[560px] text-sm">
            <caption class="sr-only">연도별 아이맞이지원금·아동기본수당·합계·누적액</caption>
            <thead>
              <tr class="bg-slate-50 text-left text-xs text-slate-500">
                <th scope="col" class="px-3 py-2 font-semibold">연도</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">아이맞이지원금</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">아동기본수당</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">합계</th>
                <th scope="col" class="px-3 py-2 text-right font-semibold">누적</th>
              </tr>
            </thead>
            <tbody>${t.map(e=>`
          <tr>
            <th scope="row" class="border-b border-slate-100 px-3 py-1.5 text-left font-medium text-slate-800">${e.year}년</th>
            <td class="border-b border-slate-100 px-3 py-1.5 text-right tabular">${e.welcome?_(e.welcome):`—`}</td>
            <td class="border-b border-slate-100 px-3 py-1.5 text-right tabular">${_(e.allowance)}</td>
            <td class="border-b border-slate-100 px-3 py-1.5 text-right tabular font-semibold text-slate-900">${_(e.total)}</td>
            <td class="border-b border-slate-100 px-3 py-1.5 text-right tabular text-slate-600">${_(e.cumulative)}</td>
          </tr>`).join(``)}</tbody>
            <tfoot>
              <tr class="bg-slate-50 font-bold text-slate-900">
                <th scope="row" class="px-3 py-2 text-left">총액</th>
                <td class="px-3 py-2 text-right tabular">${_(e.welcomeTotal)}</td>
                <td class="px-3 py-2 text-right tabular">${_(e.allowanceTotal)}</td>
                <td class="px-3 py-2 text-right tabular">${_(e.lifetimeTotal)}</td>
                <td class="px-3 py-2 text-right tabular">${_(e.lifetimeTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p class="mt-2 text-xs text-slate-500">월 단위 단순 계산(출생 월부터 156개월)이라 실제 지급 월·일과 1개월가량 차이가 날 수 있습니다. 1~6월생 정산은 총액을 바꾸지 않습니다.</p>
      </section>`}(t),P.innerHTML=function(e){let t=e.comparison;return t.available?`
        <section class="print-plain rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm sm:p-6" aria-label="현행 대비 증감 비교">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-lg font-bold text-slate-900">현행 대비 증감 비교</h3>
            <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">복지부 비교 수치</span>
          </div>
          <p class="mt-3 text-sm text-slate-700">${b(t.scope??``)} 기준</p>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <div><p class="text-xs text-slate-500">현행(개편 전)</p><p class="text-xl font-bold tabular text-slate-700">${_(t.currentTotal??0)}</p></div>
            <span class="pb-1 text-xl text-slate-400" aria-hidden="true">→</span>
            <div><p class="text-xs text-slate-500">개편 후</p><p class="text-2xl font-extrabold tabular text-slate-900">${_(t.newTotal??0)}</p></div>
            <p class="rounded-lg bg-white px-3 py-1.5 text-base font-extrabold tabular text-emerald-700 ring-1 ring-emerald-200">${v(t.diff??0)}</p>
          </div>
          <p class="mt-3 text-xs leading-relaxed text-slate-600">${b(t.note)}</p>
        </section>`:`
      <section class="print-plain rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-label="현행 대비 증감 비교">
        <h3 class="text-lg font-bold text-slate-900">현행 대비 증감 비교</h3>
        <p class="mt-2 text-sm text-slate-700">개편 후 0~12세 합계 <strong class="tabular">${_(t.newTotal??e.lifetimeTotal)}</strong></p>
        <p class="mt-2 text-xs leading-relaxed text-slate-600">${b(t.note)}</p>
      </section>`}(t)):(A.innerHTML=`
        <section class="print-plain rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-sm sm:p-6" aria-label="적용 대상 아님">
          <h3 class="text-lg font-bold text-rose-900">2027년 개편 적용 대상이 아닙니다</h3>
          <p class="mt-2 text-sm leading-relaxed text-rose-900">${b(t.comparison.note)}</p>
        </section>`,j.innerHTML=``,M.classList.add(`hidden`),M.innerHTML=``,N.innerHTML=``,P.innerHTML=``),F.innerHTML=`
      <section class="print-plain rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm sm:p-6" aria-label="주의사항과 출처">
        <h3 class="text-lg font-bold text-slate-900">주의사항과 출처</h3>
        <ul class="mt-3 space-y-2 leading-relaxed text-slate-700">
          <li><strong>확인 기준일:</strong> ${m} (정부 발표·예산 확정안 기준)</li>
          <li><strong>법 개정 대기:</strong> 아동수당법 개정안은 2026-12-21 법제사법위원회 통과 단계로, 본회의 의결 여부가 확인되지 않았습니다.</li>
          <li><strong>지자체 미발표:</strong> 우대지역 최종 목록·명칭·거주 요건, 세부 신청 절차, 지급일이 아직 발표되지 않았습니다.</li>
          <li><strong>면책:</strong> 이 결과는 참고용입니다. 최종 금액과 자격은 복지로와 거주지 행정복지센터에서 확인하세요.</li>
        </ul>
        <p class="mt-3 text-xs text-slate-500">출처: 복지로 2027 양육지원급여 안내(2026-12-04) · 연합뉴스(2026-12-22) · 인구전략위원회 Q&amp;A — 전체 링크는 <a class="underline" href={href('/sources/')}>기준·출처</a> 페이지에 있습니다.</p>
      </section>`}function W(e){try{let t=`${window.location.pathname}?${p(e)}`;window.history.replaceState(null,``,t)}catch{}}function G(e={}){let t=V();if(!t.birthDate)D.textContent=`출생(예정)일을 입력해 주세요.`,D.classList.remove(`hidden`),O.classList.add(`hidden`);else try{let n=f(t);D.classList.add(`hidden`),D.textContent=``,U(t,n),e.updateUrl!==!1&&W(t),e.saveRecent&&r({id:`child-benefit`,title:h,href:`${g}?${p(t)}`,summary:n.eligible?`총 ${_(n.lifetimeTotal)}`:`2027년 개편 대상 아님`,at:new Date().toISOString()}),e.scroll&&O.scrollIntoView({behavior:`smooth`,block:`start`})}catch(e){D.textContent=e instanceof Error?e.message:`날짜를 확인해 주세요.`,D.classList.remove(`hidden`),O.classList.add(`hidden`)}}w.addEventListener(`submit`,e=>{e.preventDefault(),G({saveRecent:!0,scroll:!0})}),w.addEventListener(`change`,()=>G({saveRecent:!1})),document.getElementById(`cb-reset`)?.addEventListener(`click`,()=>{H({birthDate:`2027-03-15`,childOrder:1,region:`general`,care:`home`,twins:!1}),G()}),document.getElementById(`cb-share`)?.addEventListener(`click`,async()=>{let e=V(),n=`${window.location.origin}${window.location.pathname}?${p(e)}`;B(await t(n)?`공유 링크를 복사했습니다.`:`복사에 실패했습니다. 주소창의 URL을 복사해 주세요.`)}),document.getElementById(`cb-copy`)?.addEventListener(`click`,async()=>{R&&B(await t(function(e){let t=[];if(t.push(`[혜택나침반] 2027 양육지원금 계산 결과 (기준일 ${m})`),t.push(`• 조건: ${C(e.input)}`),!e.eligible)return t.push(`• 2027-01-01 이전 출생아는 2027년 개편(아이맞이지원금·아동기본수당) 적용 대상이 아닙니다.`),t.join(`
`);t.push(`• 0~13세(만 12세) 총 예상 수령액: ${_(e.lifetimeTotal)}${e.children.length>1?` (아이 ${e.children.length}명 합산)`:``}`),t.push(`  - 아이맞이지원금(4회 분할): ${_(e.welcomeTotal)}`),t.push(`  - 아동기본수당(156개월): ${_(e.allowanceTotal)}`);for(let n of e.children)t.push(`• ${n.label}(${n.orderLabel}): 아이맞이지원금 ${_(n.welcome.total)} = ${n.welcome.installments.map(e=>`${y(e.yearMonth)} ${_(e.amount)}`).join(` → `)}`),t.push(`  아동기본수당: 0~1세 월 ${_(n.allowance.monthlyInitial)}${n.allowance.monthlyAddOn?`(가정양육 가산 포함)`:``}, 2세 이후 월 ${_(n.allowance.monthlyStandard)} / ${y(n.allowance.startYearMonth)} ~ ${y(n.allowance.endYearMonth)} / 합계 ${_(n.allowance.total)}`);return t.push(`• 연도별 합계: ${e.yearly.map(e=>`${e.year}년 ${_(e.total)}`).join(` → `)}`),e.settlement.applies&&t.push(e.settlement.numeric?`• 1~6월생 정산(참고 추정): 상반기 기존 급여 ${_(e.settlement.existingH1Amount??0)} vs 상반기 아이맞이지원금 ${_(e.settlement.h1NewAmount??0)} → ${_(e.settlement.excessDeduction??0)} 하반기 차감. 아동기본수당 1~6월분 차액은 7월 일괄 지급.`:`• 1~6월생 정산: 현재 조건의 정확한 차감액은 세부 기준 미발표로 계산하지 않음. 아동기본수당 1~6월분 차액은 7월 일괄 지급.`),e.comparison.available?t.push(`• 현행 대비: ${_(e.comparison.currentTotal??0)} → ${_(e.comparison.newTotal??0)} (${v(e.comparison.diff??0)}, ${e.comparison.scope})`):t.push(`• 현행 대비 증감: 이 조건의 현행 총액은 확인되지 않아 표시하지 않음.`),t.push(`※ 참고용입니다. 아동수당법 개정 본회의 의결·우대지역 최종 목록·세부 지급일은 미확인(2026-12-25 기준). 최종 금액은 복지로·행정복지센터에서 확인하세요.`),t.join(`
`)}(R.result))?`결과 요약을 복사했습니다.`:`복사에 실패했습니다.`)}),document.getElementById(`cb-print`)?.addEventListener(`click`,()=>window.print());var K={id:`child-benefit`,title:h,href:g,description:`아이맞이지원금·아동기본수당·1~6월생 정산을 브라우저에서 계산합니다.`};function q(){let e=n(K.id);L.setAttribute(`aria-pressed`,e?`true`:`false`);let t=L.querySelector(`[data-star]`),r=L.querySelector(`[data-label]`);t&&(t.textContent=e?`★`:`☆`),r&&(r.textContent=e?`즐겨찾기 저장됨`:`즐겨찾기 저장`),L.classList.toggle(`border-amber-400`,e),L.classList.toggle(`bg-amber-50`,e)}L.addEventListener(`click`,()=>{let t=e(K);q(),B(t?`즐겨찾기에 저장했습니다.`:`즐겨찾기에서 해제했습니다.`)}),H(function(e){let t=new URLSearchParams(e),n=t.get(`birth`)??``,r=`2027-03-15`;if(s.test(n))try{c(n),r=n}catch{}let i=Number(t.get(`order`)),a=i===2?2:i===3?3:1,o=t.get(`region`)===`priority`?`priority`:`general`,l=t.get(`care`)===`institution`?`institution`:`home`,u=t.get(`twins`)===`1`||t.get(`twins`)===`true`;return{birthDate:r,childOrder:a,region:o,care:l,twins:u}}(window.location.search)),q(),G({updateUrl:!1});