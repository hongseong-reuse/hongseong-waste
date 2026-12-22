// 결과 화면: 값, 담은 물건(개수를 여기서 바꾼다), 버리는 방법, 문의, 보내기. core.js, ui.js, cart.js, ways.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, WAYS = root.WAYS, C = root.CONTACTS, esc = UI.esc;

  function headline(sum) {
    if (!sum.paid.length) return WAYS.tooFew(sum) ? `수수료는 없지만 <em>${root.PICKUP.minSmall}개부터</em> 가져갑니다` : `<em>수수료 없이</em> 버릴 수 있어요`;
    return `스티커 값은 ${sum.paid.length > 1 ? "모두 " : ""}<em>${esc(HS.won(sum.total))}</em>입니다`;
  }

  function lineHtml(row) {
    const label = HS.specLabel(row.id, row.spec), unit = HS.unitInfo(row.id).unit, official = HS.item(row.id).name, tip = root.PICKUP.askFirst[row.id];
    const detail = [label, row.fee !== null && row.qty > 1 ? `${HS.unitInfo(row.id).per || "한 개"}에 ${HS.won(row.fee)}` : ""].filter(Boolean).join(" · ");
    return `<li class="line" data-id="${row.id}" data-spec="${row.spec}">
      <div class="line-head"><b>${esc(row.name)}</b><span class="line-sum">${row.fee === null ? "수수료 없음" : esc(HS.won(row.subtotal))}</span></div>
      ${detail ? `<p class="line-spec">${esc(detail)}</p>` : ""}
      ${row.fee !== null && official !== row.name ? `<p class="line-spec">스티커에는 ‘${esc(official)}’${UI.josaOf(official, "으로", "로")} 적혀 있습니다.</p>` : ""}
      ${tip ? `<p class="line-tip">${esc(tip)} 스티커를 사기 전에 <a href="tel:${UI.tel(C.freePickup.phone)}">${C.freePickup.phone}</a>에 물어보세요.</p>` : ""}
      <div class="line-ctl"><div class="stepper small" role="group" aria-label="${esc(row.name)} 개수">
        <button type="button" class="step-btn" data-delta="-1" aria-label="${esc(row.name)} 하나 빼기" ${row.qty <= 1 ? "disabled" : ""}>−</button>
        <input class="qty" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${row.qty}" aria-label="${esc(row.name)} 개수 직접 쓰기"><span class="step-unit">${esc(unit)}</span>
        <button type="button" class="step-btn" data-delta="1" aria-label="${esc(row.name)} 하나 더하기" ${row.qty >= 99 ? "disabled" : ""}>+</button></div>
        <button type="button" class="link danger" data-remove aria-label="${esc(row.name)} 지우기">지우기</button></div></li>`;
  }

  // 가족에게 보내거나 메모로 남길 글
  function copyText(sum) {
    const now = WAYS.town(), haul = now && C.haulers[now.haul], other = now && now.except && C.haulers[now.except.haul];
    const lines = sum.rows.map(row => `- ${UI.lineText(row)}: ${row.fee === null ? "수수료 없음" : HS.won(row.subtotal)}`);
    return ["[홍성군 대형폐기물 버리기]", ...lines, sum.paid.length ? `스티커 값: ${HS.won(sum.total)}` : "",
      sum.paid.length && now ? `스티커 사는 곳: ${now.name} 행정복지센터 ${now.direct || now.phone}` : "",
      sum.paid.length && now ? `내놓고 전화할 수거업체: ${haul.label} ${haul.phone}${other ? ` (${now.except.places}은 ${other.label} ${other.phone})` : ""}` : "",
      sum.free.length ? `수수료 없는 가전: 폐가전 무상방문수거 ${C.freePickup.phone}` : "", `문의: 홍성군청 환경과 ${C.county.phone}`].filter(Boolean).join("\n");
  }

  function result() {
    const sum = root.CART.summary();
    if (!sum.rows.length) return { title: "결과", html: `<h1 id="pageTitle" tabindex="-1">아직 고른 물건이 없어요</h1>
      <p class="lede">버릴 물건을 먼저 골라 주세요.</p><a class="btn primary" href="#/">물건 고르기</a>` };
    const html = `<h1 id="pageTitle" tabindex="-1">${headline(sum)}</h1>
      <ul class="lines">${sum.rows.map(lineHtml).join("")}</ul>
      <a class="btn secondary" href="#/" id="moreBtn">더 버릴 것이 있어요</a>
      ${WAYS.paid(sum)}${WAYS.free(sum)}
      ${sum.paid.length ? `<p class="notice">물건이나 크기를 실제와 다르게 알리면 가져가지 않을 수 있고, 과태료를 물 수 있습니다.</p>` : ""}
      <h2 class="sub">헷갈리면 물어보세요</h2><div class="calls">${UI.callButton(C.county.label, C.county.phone, C.county.desc)}</div>
      <button type="button" class="btn secondary" id="shareBtn">가족에게 보내기</button>
      <button type="button" class="link danger" id="clearBtn">모두 지우고 처음부터</button>`;
    return { title: "결과", html, after: main => bind(main, sum) };
  }

  function bind(main, sum) {
    main.querySelectorAll(".line").forEach(li => {
      const id = li.dataset.id, spec = Number(li.dataset.spec);
      li.querySelectorAll("[data-delta]").forEach(btn => btn.addEventListener("click", () => {
        root.CART.set(id, spec, Math.max(1, root.CART.qty(id, spec) + Number(btn.dataset.delta)));
        root.APP.refresh(`.line[data-id="${id}"][data-spec="${spec}"] [data-delta="${btn.dataset.delta}"]`);
      }));
      const qty = li.querySelector(".qty");
      qty.addEventListener("focus", () => qty.select());
      qty.addEventListener("change", () => { root.CART.set(id, spec, Math.max(1, Math.min(99, Math.round(Number(qty.value)) || 1))); root.APP.refresh(`.line[data-id="${id}"][data-spec="${spec}"] .qty`); });
      li.querySelector("[data-remove]").addEventListener("click", () => { root.CART.remove(id, spec); root.APP.refresh(); });
    });
    main.querySelector("#moreBtn").addEventListener("click", () => root.CART.forgetLast());
    main.querySelector("#shareBtn").addEventListener("click", () => root.APP.share(copyText(sum)));
    const clear = main.querySelector("#clearBtn");
    clear.addEventListener("click", () => {
      if (clear.dataset.sure) { root.CART.clear(); root.location.hash = "#/"; return; }
      clear.dataset.sure = "1"; clear.textContent = "정말 지우려면 한 번 더 누르세요";
    });
    WAYS.bind(main);
  }

  root.SCREENS = Object.assign(root.SCREENS || {}, { result, copyText });
})(window);
