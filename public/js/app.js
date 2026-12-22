// 화면 전환(주소 #/… 기반, 브라우저·휴대폰 뒤로 가기와 새로 고침 지원), 제목 초점 이동, 아래 합계 막대, 복사. 모든 js/*.js에 의존.
(function (root) {
  const HS = root.HS, doc = root.document;
  const main = doc.getElementById("app"), bar = doc.getElementById("cartBar"), back = doc.getElementById("backBtn");
  const STACK_KEY = "hs_ask_stack";
  // 화면별 논리상 앞 화면(뒤로 갈 기록이 없을 때 쓴다)
  const parentOf = (name, args) => ({ group: "#/", size: "#/", unsure: `#/size/${args[0]}`, cart: "#/", result: "#/cart",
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

  function render(focusSel) {
    const route = parse(), make = root.SCREENS[route.name];
    const screen = make && route.name !== "copyText" ? make(...route.args) : null;
    if (!screen) { root.location.replace("#/"); return; }
    main.innerHTML = screen.html;
    doc.title = `${screen.title} | 홍성군 대형폐기물 도우미`;
    back.hidden = route.name === "home";
    if (screen.after) screen.after(main);
    paintBar(route.name);
    const target = focusSel && main.querySelector(focusSel);
    if (target && !target.disabled) { target.focus(); return; }
    root.scrollTo(0, 0);
    const title = main.querySelector("#pageTitle");
    if (title && (route.name !== "home" || readStack().length > 1)) title.focus({ preventScroll: true });
  }

  function paintBar(name) {
    const sum = root.CART.summary();
    const show = sum.rows.length > 0 && name !== "cart" && name !== "result";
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

  root.APP = { refresh: focusSel => render(focusSel), copy, toast };
  root.addEventListener("hashchange", () => { track(root.location.hash || "#/"); render(); });
  track(root.location.hash || "#/");
  render();
})(window);
