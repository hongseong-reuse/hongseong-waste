// 화면 조각을 만드는 공용 도우미(글자 처리, 물건 단추, 전화 단추, 빼기 앱 경로). core.js(HS), data/ppeggi.js에 의존.
(function (root) {
  const HS = root.HS;
  const esc = text => String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  // 받침에 맞춘 조사: josa("냉장고", "은", "는") → "냉장고는". 으로/로는 ㄹ받침도 '로'
  const josa = (word, closed, open) => {
    const code = word.charCodeAt(word.length - 1) - 0xac00, tail = code >= 0 && code <= 11171 ? code % 28 : 0;
    return word + (tail && !(closed === "으로" && tail === 8) ? closed : open);
  };
  const josaOf = (word, closed, open) => josa(word, closed, open).slice(word.length);
  const tel = phone => phone.replace(/-/g, "");

  // 물건을 고르면 갈 곳: 값이 크기에 따라 다르면 크기 화면, 아니면 바로 담고 결과로
  const itemHref = id => HS.needsSize(id) ? `#/size/${id}` : pickHref(id, 0);
  // 크기까지 정해졌을 때 갈 곳: 재서 세는 것은 개수 질문, 나머지는 바로 담고 결과로
  const pickHref = (id, spec) => HS.isMeasured(id) ? `#/count/${id}/${spec}` : `#/add/${id}/${spec}`;

  function priceHint(id) {
    const range = HS.priceRange(id);
    if (range.min === null) return "수수료 없음";
    const info = HS.unitInfo(id), per = info.per ? ` (${info.per}마다)` : "";
    const text = range.min === range.max ? HS.won(range.min) : `${HS.won(range.min)}~${HS.won(range.max)}`;
    return text + per + (range.hasFree ? " 또는 없음" : "");
  }

  const itemButton = id => `<a class="row-btn" href="${itemHref(id)}"><span class="rb-name">${esc(HS.displayName(id))}${HS.A.hints[id] ? `<small>${esc(HS.A.hints[id])}</small>` : ""}</span>` +
    `<span class="rb-fee">${esc(priceHint(id))}</span></a>`;

  const callButton = (label, phone, desc) => `<a class="call" href="tel:${tel(phone)}"><span><b>${esc(label)}</b>` +
    `${desc ? `<small>${esc(desc)}</small>` : ""}</span><span class="call-no">${esc(phone)}</span></a>`;

  // 첫 화면의 자주 버리는 물건: 누르지 않아도 값이 보인다
  const tile = id => `<a class="tile" href="${itemHref(id)}"><b>${esc(HS.displayName(id))}</b><small>${esc(priceHint(id))}</small></a>`;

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

  root.UI = { esc, josa, josaOf, tel, itemHref, pickHref, tile, priceHint, itemButton, callButton, ppeggiPath, lineText };
})(window);
