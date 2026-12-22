// 담은 목록 화면과 결과 화면(물건별 수수료·합계, 무상수거 묶음, 스티커/빼기 앱 방법, 문의, 복사). core.js, ui.js, cart.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, esc = UI.esc;

  function cart() {
    const sum = root.CART.summary();
    if (!sum.rows.length) return { title: "담은 물건", html: `<h1 id="pageTitle" tabindex="-1">아직 담은 물건이 없어요</h1>
      <p class="lede">버릴 물건을 먼저 골라 주세요.</p><a class="btn primary" href="#/">물건 고르기</a>` };
    const rows = sum.rows.map(row => {
      const label = HS.specLabel(row.id, row.spec), unit = HS.unitInfo(row.id).unit;
      return `<li class="line" data-id="${row.id}" data-spec="${row.spec}">
        <div class="line-head"><b>${esc(row.name)}</b><span class="line-sum">${row.fee === null ? "수수료 없음" : esc(HS.won(row.subtotal))}</span></div>
        ${label ? `<p class="line-spec">${esc(label)}</p>` : ""}
        <div class="line-ctl">
          <div class="stepper small" role="group" aria-label="${esc(row.name)} 개수">
            <button type="button" class="step-btn" data-delta="-1" aria-label="${esc(row.name)} 하나 빼기" ${row.qty <= 1 ? "disabled" : ""}>−</button>
            <output>${row.qty}</output><span class="step-unit">${esc(unit)}</span>
            <button type="button" class="step-btn" data-delta="1" aria-label="${esc(row.name)} 하나 더하기" ${row.qty >= 99 ? "disabled" : ""}>+</button>
          </div>
          <button type="button" class="link danger" data-remove aria-label="${esc(row.name)} 지우기">지우기</button>
        </div>
        ${row.fee !== null ? `<p class="line-calc">${esc(HS.won(row.fee))} × ${row.qty}${esc(unit)}</p>` : ""}</li>`;
    }).join("");
    const html = `<h1 id="pageTitle" tabindex="-1">담은 물건</h1>
      <ul class="lines">${rows}</ul>
      <div class="total"><span>합계</span><b>${esc(HS.won(sum.total))}</b></div>
      ${sum.free.length ? `<p class="fine">수수료 없는 물건은 합계에 들어가지 않습니다.</p>` : ""}
      <a class="btn secondary" href="#/">더 버릴 것이 있어요</a>
      <a class="btn primary" href="#/result">다 담았어요, 내놓는 방법 보기</a>`;
    return { title: "담은 물건", html, after: bindCart };
  }

  function bindCart(main) {
    main.querySelectorAll(".line").forEach(li => {
      const id = li.dataset.id, spec = Number(li.dataset.spec);
      const keepFocus = sel => root.APP.refresh(`.line[data-id="${id}"][data-spec="${spec}"] ${sel}`);
      li.querySelectorAll("[data-delta]").forEach(btn => btn.addEventListener("click", () => {
        root.CART.set(id, spec, Math.max(1, root.CART.qty(id, spec) + Number(btn.dataset.delta)));
        keepFocus(`[data-delta="${btn.dataset.delta}"]`);
      }));
      li.querySelector("[data-remove]").addEventListener("click", () => { root.CART.remove(id, spec); root.APP.refresh(); });
    });
  }

  // 결과 표의 한 칸: 굵은 "의자 2개" 아래에 크기 설명
  const billName = row => {
    const label = HS.specLabel(row.id, row.spec);
    return `<b class="bill-name">${esc(row.name)} ${row.qty}${esc(HS.unitInfo(row.id).unit)}</b>${label ? `<small class="note">${esc(label)}</small>` : ""}`;
  };

  function paidBlock(sum) {
    if (!sum.paid.length) return "";
    const rows = sum.paid.map(row => {
      const sticker = HS.item(row.id).name !== row.name ? `<small class="note">스티커에는 ‘${esc(HS.item(row.id).name)}’(으)로 적혀 있습니다.</small>` : "";
      return `<li><span>${billName(row)}${sticker}</span><b>${esc(HS.won(row.subtotal))}</b></li>`;
    }).join("");
    return `<section class="card"><h2 class="card-h">수수료</h2><ul class="bill">${rows}</ul>
      <div class="total"><span>합계</span><b>${esc(HS.won(sum.total))}</b></div></section>`;
  }

  function freeBlock(sum) {
    if (!sum.free.length) return "";
    const rows = sum.free.map(row => `<li><span>${billName(row)}</span><b>수수료 없음</b></li>`).join("");
    return `<section class="card free"><h2 class="card-h">수수료 없이 가져가는 물건</h2><ul class="bill">${rows}</ul>
      <p>폐가전 무상방문수거에 전화나 인터넷으로 예약하면 집으로 가지러 옵니다. 스티커를 사지 않아도 됩니다.</p>
      ${UI.callButton("폐가전 무상방문수거 예약", "1599-0903", "냉장고·세탁기·텔레비전 등")}
      <p class="fine">문짝이나 부품을 떼어 내 모양이 크게 망가진 가전은 받아 주지 않을 수 있습니다. 가전이 아닌 물건은 환경과에 물어보세요.</p></section>`;
  }

  function methodsBlock(sum) {
    if (!sum.paid.length) return "";
    const C = root.CONTACTS;
    const paths = sum.paid.map(row => {
      const path = UI.ppeggiPath(row.id, row.spec);
      if (!path) return `<li><b>${esc(row.name)}</b><span>빼기 앱 분류표에서 자리를 찾지 못했어요. 앱에서 ‘${esc(row.name)}’을(를) 찾아보시거나 환경과에 물어보세요.</span></li>`;
      return `<li><b>${esc(row.name)} ${row.qty}${esc(HS.unitInfo(row.id).unit)}</b><span>${path.steps.map(esc).join(" › ")}` +
        `${path.spec ? ` › <em>${esc(path.spec)}</em>` : ""}${path.inferred ? " (앱 화면에서 위치가 조금 다를 수 있어요)" : ""}</span></li>`;
    }).join("");
    return `<h2 class="sub">내놓는 방법은 두 가지예요</h2><div class="methods">
      <section class="card method"><p class="kicker">방법 1</p><h3>스티커 붙이기</h3><ol class="todo">
        <li><b>읍·면 행정복지센터에서 스티커 사기</b><span>위 물건별 금액의 스티커를 사 주세요. 모두 ${esc(HS.won(sum.total))}입니다. 이때 내놓을 날짜와 장소를 알려 주세요.</span>${UI.townsBlock()}</li>
        <li><b>물건에 붙이기</b><span>잘 보이는 곳에 붙여 주세요.</span></li>
        <li><b>정한 날 내놓기</b><span>알려 준 날짜에 정한 장소에 내놓으면 가져갑니다.</span></li></ol></section>
      <section class="card method"><p class="kicker">방법 2</p><h3>빼기 앱으로 신고하기</h3>
        <p>스마트폰 앱에서 신고하고 돈을 내면 스티커가 필요 없습니다. 앱에서 홍성군을 고른 뒤 아래 순서로 누르세요.</p>
        <ul class="paths">${paths}</ul>
        <p class="links"><a href="${C.ppeggi.android}" target="_blank" rel="noopener">안드로이드 앱</a>
          <a href="${C.ppeggi.ios}" target="_blank" rel="noopener">아이폰 앱</a><a href="${C.ppeggi.web}" target="_blank" rel="noopener">빼기 누리집</a></p>
        <p class="fine">앱에서 내는 금액은 앱에서 크기를 고른 뒤 다시 확인해 주세요.</p></section></div>`;
  }

  function copyText(sum) {
    const lines = sum.rows.map(row => `- ${UI.lineText(row)}: ${row.fee === null ? "수수료 없음(폐가전 무상방문수거 1599-0903)" : HS.won(row.subtotal)}`);
    return ["홍성군 대형폐기물 내놓기", ...lines, `수수료 합계: ${HS.won(sum.total)}`, "문의: 홍성군청 환경과 041-630-1350"].join("\n");
  }

  function result() {
    const sum = root.CART.summary();
    if (!sum.rows.length) return cart();
    const head = sum.paid.length ? `스티커 값은 모두 <em>${esc(HS.won(sum.total))}</em>입니다` : "수수료 없이 내놓을 수 있어요";
    const html = `<p class="eyebrow">결과</p><h1 id="pageTitle" tabindex="-1">${head}</h1>
      ${paidBlock(sum)}${freeBlock(sum)}${methodsBlock(sum)}
      <p class="notice">물건이나 크기를 실제와 다르게 알리면 가져가지 않을 수 있고, 과태료를 물 수 있습니다.</p>
      <h2 class="sub">문의 전화</h2><div class="calls">${UI.contactsBlock()}</div>
      <button type="button" class="btn secondary" id="copyBtn">결과 복사하기</button>
      <a class="btn secondary" href="#/cart">담은 물건 고치기</a>
      <button type="button" class="link danger" id="clearBtn">모두 지우고 처음부터</button>
      <div id="clearAsk" class="confirm" hidden><p>담은 물건을 모두 지울까요?</p>
        <button type="button" class="btn primary" id="clearYes">네, 지울게요</button><button type="button" class="btn secondary" id="clearNo">아니요</button></div>`;
    return { title: "결과", html, after: main => bindResult(main, sum) };
  }

  function bindResult(main, sum) {
    main.querySelector("#copyBtn").addEventListener("click", () => root.APP.copy(copyText(sum)));
    const ask = main.querySelector("#clearAsk");
    main.querySelector("#clearBtn").addEventListener("click", () => { ask.hidden = false; main.querySelector("#clearNo").focus(); });
    main.querySelector("#clearNo").addEventListener("click", () => { ask.hidden = true; main.querySelector("#clearBtn").focus(); });
    main.querySelector("#clearYes").addEventListener("click", () => { root.CART.clear(); root.location.hash = "#/"; });
  }

  root.SCREENS = Object.assign(root.SCREENS || {}, { cart, result, copyText });
})(window);
