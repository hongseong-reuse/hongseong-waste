// 물건 찾기 화면: 첫 화면(무엇을 버리시나요? 검색·자주 버리는 물건·쓰임새)과 쓰임새 갈래 화면. core.js, ui.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, esc = UI.esc;
  const QUERY_KEY = "hs_ask_query";
  const savedQuery = () => { try { return root.sessionStorage.getItem(QUERY_KEY) || ""; } catch (err) { return ""; } };
  const saveQuery = text => { try { root.sessionStorage.setItem(QUERY_KEY, text); } catch (err) { /* 저장 못 해도 괜찮다 */ } };

  function resultsHtml(text) {
    if (!HS.norm(text)) return "";
    const ids = HS.search(text);
    if (!ids.length) return `<div class="empty"><p><b>“${esc(text)}”</b>을(를) 찾지 못했어요.</p>` +
      `<p>다른 이름으로 써 보시거나, 아래 <b>쓰임새로 찾기</b>를 눌러 보세요.</p>` +
      `<a class="row-btn" href="${UI.itemHref("other")}"><span class="rb-name">목록에 없는 큰 물건으로 버리기</span>` +
      `<span class="rb-fee">${esc(UI.priceHint("other"))}</span></a></div>`;
    return `<p class="found" id="foundCount">${ids.length}개를 찾았어요. 버릴 물건을 눌러 주세요.</p>` +
      `<div class="rows">${ids.map(UI.itemButton).join("")}</div>`;
  }

  function home() {
    const query = savedQuery();
    const html = `
      <h1 id="pageTitle" tabindex="-1">무엇을 버리시나요?</h1>
      <form class="search" role="search" id="searchForm">
        <label for="q" class="sr-only">버릴 물건 이름</label>
        <input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="예: 소파, 장롱, 냉장고" value="${esc(query)}">
      </form>
      <div id="results" aria-live="polite">${resultsHtml(query)}</div>
      <h2 class="sub">자주 버리는 물건</h2>
      <div class="grid">${HS.A.popular.map(id => `<a class="tile" href="${UI.itemHref(id)}">${esc(HS.displayName(id))}</a>`).join("")}</div>
      <h2 class="sub">이름을 모르겠으면 쓰임새로 찾기</h2>
      <div class="rows">${HS.A.groups.map(group => `<a class="row-btn" href="#/group/${group.id}">` +
        `<span class="rb-name">${esc(group.name)}<small>${esc(group.hint)}</small></span><span class="rb-go" aria-hidden="true">›</span></a>`).join("")}</div>
      <p class="fine">수수료는 「홍성군 폐기물 관리 조례」 별표1을 따릅니다. 궁금한 점은 홍성군청 환경과(<a href="tel:0416301350">041-630-1350</a>)에 물어보세요.</p>`;
    return { title: "무엇을 버리시나요?", html, after: bindSearch };
  }

  function bindSearch(main) {
    const input = main.querySelector("#q"), box = main.querySelector("#results");
    input.addEventListener("input", () => { saveQuery(input.value); box.innerHTML = resultsHtml(input.value); });
    main.querySelector("#searchForm").addEventListener("submit", event => {
      event.preventDefault();
      input.blur();
      const first = box.querySelector("a");
      if (first) first.focus();
    });
  }

  function group(groupId) {
    const found = HS.A.groups.find(entry => entry.id === groupId);
    if (!found) return null;
    const sections = found.sections.map(section => (section.title ? `<h2 class="sub">${esc(section.title)}</h2>` : "") +
      `<div class="rows">${section.items.map(UI.itemButton).join("")}</div>`).join("");
    const html = `<p class="eyebrow">쓰임새로 찾기</p><h1 id="pageTitle" tabindex="-1">${esc(found.name)}</h1>
      <p class="lede">버릴 물건을 눌러 주세요.</p>${sections}
      <p class="fine">여기에 없으면 <a href="#/group/deco">집 꾸미기와 그 밖</a>의 ‘목록에 없는 큰 물건’을 골라 주세요.</p>`;
    return { title: found.name, html };
  }

  root.SCREENS = Object.assign(root.SCREENS || {}, { home, group });
})(window);
