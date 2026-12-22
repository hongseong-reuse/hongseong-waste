// 화면 조각을 만드는 공용 도우미(글자 처리, 물건 단추, 전화 단추, 빼기 앱 경로). core.js(HS), data/contacts.js, data/ppeggi.js에 의존.
(function (root) {
  const HS = root.HS;
  const esc = text => String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const tel = phone => phone.replace(/-/g, "");

  // 물건을 고르면 갈 곳: 크기 질문이 필요하면 크기 화면, 아니면 바로 개수 화면
  const itemHref = id => HS.needsSize(id) ? `#/size/${id}` : `#/count/${id}/0`;

  function priceHint(id) {
    const range = HS.priceRange(id);
    if (range.min === null) return "수수료 없음";
    const unit = HS.unitInfo(id).unit;
    const per = HS.item(id).specs.length === 1 && unit !== "개" ? ` (${unit}당)` : id === "wardrobe" ? " (쪽당)" : "";
    const text = range.min === range.max ? HS.won(range.min) : `${HS.won(range.min)}~${HS.won(range.max)}`;
    return text + per + (range.hasFree ? " 또는 없음" : "");
  }

  const itemButton = id => `<a class="row-btn" href="${itemHref(id)}"><span class="rb-name">${esc(HS.displayName(id))}</span>` +
    `<span class="rb-fee">${esc(priceHint(id))}</span></a>`;

  const callButton = (label, phone, desc) => `<a class="call" href="tel:${tel(phone)}"><span><b>${esc(label)}</b>` +
    `${desc ? `<small>${esc(desc)}</small>` : ""}</span><span class="call-no">${esc(phone)}</span></a>`;

  function contactsBlock() {
    const C = root.CONTACTS;
    return [C.county[0], C.county[2], ...C.collectors, C.county[1]].map(c => callButton(c.label, c.phone, c.desc)).join("");
  }

  // 스티커를 사는 읍·면 행정복지센터 대표전화. 눌러야 펼쳐진다
  function townsBlock() {
    const towns = root.CONTACTS.towns.filter(town => town.phone);
    if (!towns.length) return "";
    return `<details class="towns"><summary>우리 읍·면 전화번호 보기</summary><div class="town-grid">${towns.map(town =>
      `<a href="tel:${tel(town.phone)}"><b>${esc(town.name)}</b><span>${esc(town.phone)}</span></a>`).join("")}</div></details>`;
  }

  // 빼기 앱에서 고르는 순서(ppeggi.js). 같은 조례 물건이 여러 곳에 있으면 첫 자리, specIdx가 정해진 항목은 크기까지 맞춘다.
  function ppeggiPath(id, spec) {
    for (const cat of root.PPEGGI.categories) for (const tile of cat.tiles) for (const entry of tile.items) {
      if (entry.ref !== id || (entry.specIdx != null && entry.specIdx !== spec)) continue;
      const own = entry.specIdx == null && HS.item(id).specs.length > 1 ? HS.item(id).specs[spec][0] : "";
      return { steps: [cat.name, tile.name, entry.name], spec: own, inferred: Boolean(entry.inferred) };
    }
    return null;
  }

  // 결과에 쓰는 한 줄: "소파 · 두세 사람 · 1개"
  const lineText = row => {
    const label = HS.specLabel(row.id, row.spec);
    return `${row.name}${label ? " · " + label : ""} · ${row.qty}${HS.unitInfo(row.id).unit}`;
  };

  root.UI = { esc, tel, itemHref, priceHint, itemButton, callButton, contactsBlock, townsBlock, ppeggiPath, lineText };
})(window);
