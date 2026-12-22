// 고르기 화면: 크기 질문, "잘 모르겠어요" 안내, 개수 고르기(담기). core.js, ui.js, pics.js, cart.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, esc = UI.esc;
  const validSpec = (id, spec) => HS.item(id) && Number.isInteger(spec) && spec >= 0 && spec < HS.item(id).specs.length;

  function size(id) {
    if (!HS.item(id) || !HS.needsSize(id)) return null;
    const info = HS.sizeInfo(id), specs = HS.item(id).specs, name = HS.displayName(id);
    const unit = HS.unitInfo(id).unit;
    const opts = specs.map((spec, idx) => `<a class="opt" href="#/count/${id}/${idx}">
        <span class="opt-text"><b>${esc(info.opts[idx])}</b>${info.raw ? `<small>조례 원문: ${esc(spec[0])}</small>` : ""}</span>
        <span class="opt-fee">${esc(HS.won(spec[1]))}${spec[1] !== null && unit !== "개" ? `<small>${esc(unit)}당</small>` : ""}</span></a>`).join("");
    const pic = info.pic ? `<figure class="measure">${root.PICS.svg(info.pic, info.how || "")}<figcaption>${esc(info.how || "")}</figcaption></figure>`
      : info.how ? `<p class="lede">${esc(info.how)}</p>` : "";
    const html = `<p class="eyebrow">${esc(name)}</p><h1 id="pageTitle" tabindex="-1">${esc(info.q)}</h1>${pic}
      <div class="opts">${opts}</div>
      <a class="opt opt-unsure" href="#/unsure/${id}"><span class="opt-text"><b>잘 모르겠어요</b></span><span class="rb-go" aria-hidden="true">›</span></a>`;
    return { title: info.q, html };
  }

  function unsure(id) {
    if (!HS.item(id) || !HS.needsSize(id)) return null;
    const info = HS.sizeInfo(id), range = HS.priceRange(id), name = HS.displayName(id), specs = HS.item(id).specs;
    const per = HS.unitInfo(id).unit !== "개" ? ` (${HS.unitInfo(id).unit}당)` : "";
    const low = range.hasFree ? "수수료 없음" : HS.won(range.min), lowIdx = specs.findIndex(spec => spec[1] === (range.hasFree ? null : range.min));
    const highIdx = specs.findIndex(spec => spec[1] === range.max);
    const html = `<p class="eyebrow">${esc(name)}</p><h1 id="pageTitle" tabindex="-1">크기를 몰라도 괜찮아요</h1>
      <p class="lede">${esc(name)} 수수료는 크기에 따라 다릅니다${esc(per)}.</p>
      <div class="range">
        <div><small>가장 싼 경우</small><b>${esc(low)}</b><span>${esc(info.opts[lowIdx])}</span></div>
        <div><small>가장 비싼 경우</small><b>${esc(HS.won(range.max))}</b><span>${esc(info.opts[highIdx])}</span></div>
      </div>
      ${info.how ? `<h2 class="sub">이렇게 확인해 보세요</h2>${info.pic ? root.PICS.svg(info.pic, info.how) : ""}<p>${esc(info.how)}</p>` : ""}
      <h2 class="sub">그래도 모르겠으면 전화로 물어보세요</h2>
      ${UI.callButton("홍성군청 환경과", "041-630-1350", "평일 근무 시간에 크기와 수수료를 알려 드립니다")}
      <a class="btn secondary" href="#/size/${id}">크기 다시 고르기</a>`;
    return { title: "크기를 몰라도 괜찮아요", html };
  }

  function count(id, specText) {
    const spec = Number(specText);
    if (!validSpec(id, spec)) return null;
    const unitInfo = HS.unitInfo(id), fee = HS.feeOf(id, spec), label = HS.specLabel(id, spec);
    const already = root.CART.qty(id, spec);
    const html = `<p class="eyebrow">${esc(HS.displayName(id))}${label ? " · " + esc(label) : ""}</p>
      <h1 id="pageTitle" tabindex="-1">${esc(unitInfo.q || "몇 개를 버리시나요?")}</h1>
      ${unitInfo.note ? `<p class="lede">${esc(unitInfo.note)}</p>` : ""}
      <div class="stepper" role="group" aria-label="개수">
        <button type="button" class="step-btn" data-delta="-1" aria-label="하나 빼기">−</button>
        <output id="qty" aria-live="polite">${already || 1}</output><span class="step-unit">${esc(unitInfo.unit)}</span>
        <button type="button" class="step-btn" data-delta="1" aria-label="하나 더하기">+</button>
      </div>
      <p class="calc" id="calc" aria-live="polite"></p>
      <button type="button" class="btn primary" id="addBtn">${already ? "이 개수로 바꾸기" : "담기"}</button>
      ${HS.needsSize(id) ? `<a class="btn secondary" href="#/size/${id}">크기 다시 고르기</a>` : ""}`;
    return { title: "몇 개를 버리시나요?", html, after: main => bindCount(main, id, spec, fee, unitInfo.unit) };
  }

  function bindCount(main, id, spec, fee, unit) {
    const qtyEl = main.querySelector("#qty"), calc = main.querySelector("#calc");
    let qty = Number(qtyEl.textContent);
    const paint = () => {
      qtyEl.textContent = qty;
      calc.textContent = fee === null ? "수수료 없음" : `${HS.won(fee)} × ${qty}${unit} = ${HS.won(fee * qty)}`;
      main.querySelector('[data-delta="-1"]').disabled = qty <= 1;
      main.querySelector('[data-delta="1"]').disabled = qty >= 99;
    };
    main.querySelectorAll("[data-delta]").forEach(btn => btn.addEventListener("click", () => {
      qty = Math.max(1, Math.min(99, qty + Number(btn.dataset.delta)));
      paint();
    }));
    main.querySelector("#addBtn").addEventListener("click", () => {
      root.CART.set(id, spec, qty);
      try { root.sessionStorage.removeItem("hs_ask_query"); } catch (err) { /* 무시 */ }
      root.location.hash = "#/cart";
    });
    paint();
  }

  root.SCREENS = Object.assign(root.SCREENS || {}, { size, unsure, count });
})(window);
