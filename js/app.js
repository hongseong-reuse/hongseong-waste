// 화면 전환(주소 #/… 기반, 브라우저·휴대폰 뒤로 가기와 새로 고침 지원), 제목 초점 이동, 아래 합계 막대, 복사. 모든 js/*.js에 의존.
(function (root) {
  const HS = root.HS, doc = root.document;
  const main = doc.getElementById("app"), bar = doc.getElementById("cartBar"), back = doc.getElementById("backBtn");
  const STACK_KEY = "hs_ask_stack";
  // 화면별 논리상 앞 화면(뒤로 갈 기록이 없을 때 쓴다)
  const parentOf = (name, args) => ({ group: "#/", size: "#/", result: "#/",
    count: HS.item(args[0]) && HS.needsSize(args[0]) ? `#/size/${args[0]}` : "#/" })[name] || "#/";

  const readStack = () => { try { return JSON.parse(root.sessionStorage.getItem(STACK_KEY) || "[]"); } catch (err) { return []; } };
  const writeStack = stack => { try { root.sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-50))); } catch (err) { /* 무시 */ } };
  function track(hash) {
    const stack = readStack();
    if (stack[stack.length - 1] === hash) return;
    if (stack[stack.length - 2] === hash) stack.pop(); else stack.push(hash);
    writeStack(stack);
  }

  function parse() {
    const parts = (root.location.hash || "#/").replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || "home", args: parts.slice(1) };
  }

  // #/add/물건/크기: 담고 결과로 바꿔치기한다. 기록에 남지 않으므로 뒤로 가기를 눌러도 또 담기지 않는다.
  function addAndShow([id, specText, qtyText]) {
    const spec = Number(specText), item = HS.item(id), qty = Math.max(1, Math.min(99, Math.round(Number(qtyText)) || 1));
    if (!item || !item.specs[spec]) { root.location.replace("#/"); return; }
    const done = root.CART.add(id, spec, qty);
    if (qtyText) root.CART.set(id, spec, qty);   // 개수를 직접 고른 것은 고른 대로
    try { root.sessionStorage.removeItem("hs_ask_query"); } catch (err) { /* 무시 */ }
    root.location.replace("#/result");
    if (done === "same" && !qtyText) toast("이미 담은 물건이에요. 개수는 여기서 바꿔 주세요.");
  }

  function render(focusSel) {
    const route = parse(), make = root.SCREENS[route.name];
    if (route.name === "add") { addAndShow(route.args); return; }
    if (route.name === "cart") { root.location.replace("#/result"); return; }   // 예전 주소
    if (route.name === "unsure") { root.location.replace(`#/size/${route.args[0]}`); return; }
    const screen = make && route.name !== "copyText" ? make(...route.args) : null;
    if (!screen) { root.location.replace("#/"); return; }
    const keepTop = focusSel ? root.scrollY : 0;
    main.innerHTML = screen.html;
    doc.title = `${screen.title} | 홍성군 대형폐기물 도우미`;
    back.hidden = route.name === "home";
    if (screen.after) screen.after(main);
    paintBar(route.name);
    const target = focusSel && main.querySelector(focusSel);
    if (focusSel) root.scrollTo(0, keepTop);
    if (target && !target.disabled) { target.focus({ preventScroll: true }); return; }
    if (focusSel) return;
    root.scrollTo(0, 0);
    const title = main.querySelector("#pageTitle");
    if (title && (route.name !== "home" || readStack().length > 1)) title.focus({ preventScroll: true });
  }

  function paintBar(name) {
    const sum = root.CART.summary();
    const show = sum.rows.length > 0 && name !== "result";
    bar.hidden = !show;
    doc.body.classList.toggle("has-bar", show);
    if (!show) return;
    bar.querySelector("#barText").innerHTML = `담은 물건 <b>${sum.rows.length}가지</b> · 합계 <b>${HS.won(sum.total)}</b>`;
  }

  back.addEventListener("click", () => {
    const stack = readStack(), route = parse();
    if (stack.length > 1) root.history.back();
    else root.location.replace(parentOf(route.name, route.args));
  });

  function toast(message) {
    const el = doc.getElementById("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(el.timer);
    el.timer = setTimeout(() => { el.hidden = true; }, 2500);
  }

  async function copy(text) {
    try { await root.navigator.clipboard.writeText(text); toast("결과를 복사했습니다. 문자나 메모에 붙여 넣으세요."); return; }
    catch (err) { /* 아래 옛 방식으로 */ }
    const area = doc.createElement("textarea");
    area.value = text; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
    doc.body.appendChild(area); area.select();
    try { doc.execCommand("copy"); toast("결과를 복사했습니다."); } catch (err) { toast("복사하지 못했습니다. 화면을 직접 보여 주세요."); }
    area.remove();
  }

  // 휴대폰의 보내기 창(문자·카톡)을 띄우고, 없는 기기에서는 복사한다
  async function share(text) {
    if (!root.navigator.share) { copy(text); return; }
    try { await root.navigator.share({ title: "홍성군 대형폐기물 버리기", text }); } catch (err) { if (err.name !== "AbortError") copy(text); }
  }

  root.APP = { refresh: focusSel => render(focusSel), copy, share, toast };
  const isPassing = () => /^#\/(add|cart|unsure)(\/|$)/.test(root.location.hash);
  root.addEventListener("hashchange", () => { if (!isPassing()) track(root.location.hash || "#/"); render(); });
  if (!isPassing()) track(root.location.hash || "#/");
  render();
})(window);
