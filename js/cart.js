// 담은 물건 목록을 이 기기(localStorage)에 저장·복원한다. core.js(HS)에 의존. 저장이 막힌 브라우저에서는 메모리에만 둔다.
(function (root) {
  const KEY = "hs_ask_cart_v1";
  let lines = [];
  try {
    const saved = JSON.parse(root.localStorage.getItem(KEY) || "[]");
    if (Array.isArray(saved)) lines = saved.filter(line => root.HS.item(line.id) && root.HS.item(line.id).specs[line.spec] && line.qty > 0);
  } catch (err) { lines = []; }

  const save = () => { try { root.localStorage.setItem(KEY, JSON.stringify(lines)); } catch (err) { /* 사생활 보호 모드 등 */ } };
  const find = (id, spec) => lines.find(line => line.id === id && line.spec === spec);

  // 방금 담은 물건: 뒤로 가서 크기를 다시 고르면 하나 더 담지 않고 바꾼다. '더 버릴 것이 있어요'를 누르면 잊는다.
  const LAST_KEY = "hs_ask_last";
  const readLast = () => { try { return JSON.parse(root.sessionStorage.getItem(LAST_KEY) || "null"); } catch (err) { return null; } };
  const writeLast = value => { try { value ? root.sessionStorage.setItem(LAST_KEY, JSON.stringify(value)) : root.sessionStorage.removeItem(LAST_KEY); } catch (err) { /* 무시 */ } };

  root.CART = {
    // 담기. 새로 담으면 "new", 크기만 바꾸면 "swap", 이미 있으면 "same"
    add(id, spec, qty = 1) {
      const last = readLast(), old = last && last.id === id && last.spec !== spec && find(id, last.spec);
      if (old) lines = lines.filter(line => line !== old);
      const had = find(id, spec);
      if (!had) lines.push({ id, spec, qty });
      writeLast({ id, spec }); save();
      return old ? "swap" : had ? "same" : "new";
    },
    forgetLast: () => writeLast(null),
    lines: () => lines.slice(),
    qty: (id, spec) => (find(id, spec) || {}).qty || 0,
    set(id, spec, qty) {
      const line = find(id, spec);
      const clean = Math.max(0, Math.min(99, Math.round(qty)));
      if (line && clean === 0) lines = lines.filter(other => other !== line);
      else if (line) line.qty = clean;
      else if (clean > 0) lines.push({ id, spec, qty: clean });
      save();
    },
    remove(id, spec) { lines = lines.filter(line => !(line.id === id && line.spec === spec)); save(); },
    clear() { lines = []; writeLast(null); save(); },
    summary: () => root.HS.summarize(lines)
  };
})(window);
