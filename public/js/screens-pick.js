// 고르기 화면: 크기 질문(모르면 그 자리에서 안내를 펼침)과, 재서 세는 물건(장롱 쪽 수 등)의 개수 질문. core.js, ui.js, pics.js, cart.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, esc = UI.esc;

  function unsureHtml(id, info) {
    const range = HS.priceRange(id), per = HS.unitInfo(id).per, low = range.hasFree ? "수수료 없음" : HS.won(range.min);
    return `<details class="unsure"><summary>잘 모르겠어요</summary><p>${per ? `${esc(per)}에 ` : ""}가장 싸면 <b>${esc(low)}</b>, 가장 비싸면 <b>${esc(HS.won(range.max))}</b>입니다.
      우선 비슷한 것을 고르고, 스티커를 살 때 다시 확인하셔도 됩니다.</p>${UI.callButton("홍성군청 환경과", root.CONTACTS.county.phone, "어느 쪽인지 물어보기")}</details>`;
  }

  function size(id) {
    if (!HS.item(id) || !HS.needsSize(id)) return null;
    const info = HS.sizeInfo(id), per = HS.unitInfo(id).per;
    const opts = HS.item(id).specs.map((spec, idx) => `<a class="opt" href="${UI.pickHref(id, idx)}">
        <span class="opt-text"><b>${esc(info.opts[idx])}</b>${info.raw ? `<small>조례 원문: ${esc(spec[0])}</small>` : ""}</span>
        <span class="opt-fee">${esc(HS.won(spec[1]))}${spec[1] !== null && per ? `<small>${esc(per)}</small>` : ""}</span></a>`).join("");
    const pic = info.pic ? `<figure class="measure">${root.PICS.svg(info.pic, info.how || "")}<figcaption>${esc(info.how || "")}</figcaption></figure>`
      : info.how ? `<p class="lede">${esc(info.how)}</p>` : "";
    return { title: info.q, html: `<p class="eyebrow">${esc(HS.displayName(id))}</p><h1 id="pageTitle" tabindex="-1">${esc(info.q)}</h1>${pic}
      <div class="opts">${opts}</div>${unsureHtml(id, info)}` };
  }

  // 숫자를 누르면 그 개수로 담고 바로 결과로 간다(더 많으면 결과에서 고친다)
  function count(id, specText) {
    const spec = Number(specText), item = HS.item(id);
    if (!item || !item.specs[spec]) return null;
    const info = HS.unitInfo(id), label = HS.specLabel(id, spec), fee = HS.feeOf(id, spec);
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<a class="key" href="#/add/${id}/${spec}/${n}"><b>${n}${esc(info.unit)}</b><small>${esc(HS.won(fee === null ? null : fee * n))}</small></a>`).join("");
    return { title: info.q || "몇 개를 버리시나요?", html: `<p class="eyebrow">${esc(HS.displayName(id))}${label ? " · " + esc(label) : ""}</p>
      <h1 id="pageTitle" tabindex="-1">${esc(info.q || "몇 개를 버리시나요?")}</h1>${info.note ? `<p class="lede">${esc(info.note)}</p>` : ""}
      <div class="keys">${keys}</div><p class="fine">아홉이 넘으면 9를 누르고 다음 화면에서 고쳐 주세요.</p>` };
  }

  root.SCREENS = Object.assign(root.SCREENS || {}, { size, count });
})(window);
