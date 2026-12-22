// 자료 접근·이름·수수료 계산·별명 검색. data/pricelist.js, data/ask.js, data/ask-sizes.js에 의존하고 화면과는 무관하다(node 시험에서도 쓴다).
(function (root) {
  const P = root.PRICELIST, A = root.ASK, S = root.ASK_SIZES;
  const byId = Object.fromEntries(P.items.map(item => [item.id, item]));

  const item = id => byId[id] || null;
  const displayName = id => A.names[id] || byId[id].name;
  const feeOf = (id, specIdx) => byId[id].specs[specIdx][1];
  const fees = id => byId[id].specs.map(spec => spec[1]);
  const isFree = (id, specIdx) => feeOf(id, specIdx) === null;
  const allFree = id => fees(id).every(fee => fee === null);
  // 크기 질문은 규격이 여러 개이고 그 값이 서로 다를 때만 한다.
  const needsSize = id => new Set(fees(id)).size > 1;
  const sizeInfo = id => S.sizes[id] || null;
  const unitInfo = id => S.units[id] || { unit: "개" };
  // 장롱(쪽)·블라인드(2m)·물탱크(㎥)·쌀자루 분량처럼 개수가 아니라 재서 세는 것만 개수를 따로 묻는다. 나머지는 1개로 담고 결과에서 바꾼다.
  const isMeasured = id => ["쪽", "묶음", "㎥", "자루"].includes(unitInfo(id).unit);
  const priceRange = id => {
    const paid = fees(id).filter(fee => fee !== null);
    return { min: paid.length ? Math.min(...paid) : null, max: paid.length ? Math.max(...paid) : null, hasFree: paid.length < fees(id).length };
  };
  const won = amount => amount === null ? "수수료 없음" : amount.toLocaleString("ko-KR") + "원";
  // 크기 질문 쉬운 말. 질문이 없는 물건은 크기와 상관없이 같은 값이므로 따로 적지 않는다.
  const specLabel = (id, specIdx) => {
    const info = sizeInfo(id);
    if (info && needsSize(id)) return info.opts[specIdx];
    const raw = byId[id].specs[specIdx][0];
    return allFree(id) || raw === "모든 규격" || raw.endsWith("당") ? "" : raw;   // '개당', '1채당'은 개수 단위에서 이미 보인다
  };

  // ── 검색: 띄어쓰기·기호를 지우고, 자모 단위로 한두 글자 틀린 것까지 찾는다 ──
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  const norm = text => String(text || "").toLowerCase().normalize("NFC").replace(/[\s()\-·,.~/'"!?]/g, "");
  const jamo = text => [...text].map(ch => {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171) return ch;
    return CHO[Math.floor(code / 588)] + JUNG[Math.floor((code % 588) / 28)] + JONG[code % 28];
  }).join("");
  function editDistance(left, right) {
    let prev = Array.from({ length: right.length + 1 }, (_, idx) => idx);
    for (let i = 1; i <= left.length; i++) {
      const cur = [i];
      for (let j = 1; j <= right.length; j++)
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[right.length];
  }
  const keysCache = {};
  const keysOf = id => keysCache[id] || (keysCache[id] = [...new Set(
    [displayName(id), byId[id].name, ...(byId[id].aliases || []), ...(A.aliases[id] || [])].map(norm).filter(Boolean))]);

  function scoreKey(query, key) {
    if (key === query) return 0;
    if (key.startsWith(query)) return 1;
    if (query.length >= 2 && key.includes(query)) return 2;
    if (key.length >= 2 && query.includes(key)) return 3;
    const qj = jamo(query), kj = jamo(key);
    const allowed = qj.length <= 4 ? 1 : qj.length <= 9 ? 2 : 3;
    if (query.length >= 2 && editDistance(qj, kj) <= allowed) return 4;
    if (query.length >= 2 && editDistance(qj, kj.slice(0, qj.length)) <= allowed - 1) return 5;
    return 99;
  }
  // 점수 순(같으면 자주 버리는 물건 먼저, 그다음 조례 순서)으로 id 목록을 돌려준다.
  function search(text, limit = 8) {
    const query = norm(text);
    if (!query) return [];
    const order = id => (A.popular.indexOf(id) + 1 || 99) * 1000 + P.items.findIndex(x => x.id === id);
    return P.items.map(x => ({ id: x.id, score: Math.min(...keysOf(x.id).map(key => scoreKey(query, key))) }))
      .filter(hit => hit.score < 99)
      .sort((left, right) => left.score - right.score || order(left.id) - order(right.id))
      .slice(0, limit).map(hit => hit.id).sort((left, right) => (left === "other") - (right === "other"));   // 목록에 없는 물건은 맨 뒤
  }

  // 이름이나 별명이 똑같은 물건이 딱 하나면 그 id
  const exact = text => { const query = norm(text), hits = P.items.filter(x => keysOf(x.id).includes(query)); return query && hits.length === 1 ? hits[0].id : null; };

  // ── 담은 목록 계산 ── lines: [{id, spec, qty}]
  function summarize(lines) {
    const rows = lines.filter(line => item(line.id) && line.qty > 0).map(line => {
      const fee = feeOf(line.id, line.spec);
      return { ...line, name: displayName(line.id), fee, subtotal: fee === null ? 0 : fee * line.qty };
    });
    const paid = rows.filter(row => row.fee !== null), free = rows.filter(row => row.fee === null);
    return { rows, paid, free, total: paid.reduce((sum, row) => sum + row.subtotal, 0), count: rows.reduce((sum, row) => sum + row.qty, 0) };
  }

  root.HS = { P, A, S, item, displayName, feeOf, fees, isFree, allFree, needsSize, sizeInfo, unitInfo, isMeasured, priceRange,
    won, specLabel, norm, jamo, editDistance, search, exact, summarize };
})(typeof window !== "undefined" ? window : globalThis);
