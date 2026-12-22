// 결과 화면의 버리는 방법: 스티커(사는 읍·면에 맞춘 전화와 수거업체), 빼기 앱, 수수료 없는 가전의 무상수거. core.js, ui.js, data/contacts.js, data/pickup.js에 의존.
(function (root) {
  const HS = root.HS, UI = root.UI, C = root.CONTACTS, K = root.PICKUP, esc = UI.esc;
  const TOWN_KEY = "hs_ask_town", WAY_KEY = "hs_ask_way";
  const load = key => { try { return root.localStorage.getItem(key) || ""; } catch (err) { return ""; } };
  const keep = (key, value) => { try { value ? root.localStorage.setItem(key, value) : root.localStorage.removeItem(key); } catch (err) { /* 저장이 막혀도 이번 화면에서는 쓸 수 있다 */ } };
  let townName = load(TOWN_KEY), way = load(WAY_KEY) === "app" ? "app" : "sticker";
  const town = () => C.towns.find(entry => entry.name === townName) || null;
  const officeOf = name => name.endsWith("읍") ? "읍사무소" : "면사무소";

  function townPicker() {
    const now = town();
    if (now) return `<p class="town-now"><b>${esc(now.name)}</b> 기준으로 알려 드려요.<button type="button" class="link" data-town="">다른 곳에 살아요</button></p>`;
    return `<div class="town-ask"><p><b>어느 읍·면에 사세요?</b><br>고르면 전화번호와 수거업체가 나옵니다.</p>
      <div class="town-pick">${C.towns.map(entry => `<button type="button" data-town="${esc(entry.name)}">${esc(entry.name)}</button>`).join("")}</div></div>`;
  }

  // 1단계: 어디서 사나
  function buyStep(sum) {
    const now = town(), office = now ? officeOf(now.name) : "읍·면사무소";
    const calls = !now ? "" : `<div class="calls">${now.direct ? UI.callButton(now.duty, now.direct, "스티커·신고 문의") : ""}
      ${UI.callButton(`${now.name} 대표전화`, now.phone)}
      <a class="map" href="https://map.naver.com/p/search/${encodeURIComponent(`홍성군 ${now.name} 행정복지센터`)}" target="_blank" rel="noopener">지도에서 위치 보기</a></div>`;
    return `<li><b>${office}에 가서 스티커 사기</b>
      <span>${now ? `${esc(now.name)} 행정복지센터입니다. ` : ""}<em>${esc(HS.won(sum.total))}</em>을 준비하세요. 무엇을 언제 어디에 내놓을지도 함께 알려 주세요.${now && now.note ? " " + esc(now.note) : ""}</span>
      <span>평일 9시~18시에 엽니다. 점심시간(12시~1시)은 피하세요.${now ? " 카드가 되는지는 전화로 먼저 물어보세요." : ""}</span>${calls}</li>`;
  }

  // 마지막 단계: 누가 가져가나. 홍성읍과 구항면은 마을에 따라 업체가 다르다
  function haulStep() {
    const now = town(), first = now && C.haulers[now.haul], other = now && now.except && C.haulers[now.except.haul];
    const calls = !now ? "" : `<div class="calls">${UI.callButton(first.label, first.phone, other ? `${now.name} 대부분` : "")}
      ${other ? UI.callButton(other.label, other.phone, `${now.except.places}에 사시면`) : ""}</div>`;
    return `<li><b>수거업체에 전화하기</b><span>“대형폐기물 내놓았으니 가져가 주세요”라고 하시고, 언제 오는지도 물어보세요.</span>${calls}</li>`;
  }

  const stickerWay = sum => `${townPicker()}<ol class="todo">${buyStep(sum)}
      <li><b>물건마다 붙이기</b><span>잘 보이는 곳에 붙여 주세요.</span></li>
      <li><b>말씀한 날, 그 장소에 내놓기</b><span>신고한 것과 다르면 가져가지 않을 수 있습니다.</span></li>
      ${haulStep()}</ol>
      <p class="fine">혼자 옮기기 어려우면 ‘휴대폰으로 하기’의 내려드림을 살펴보세요.</p>`;

  function appWay(sum) {
    const paths = sum.paid.map(row => {
      const path = UI.ppeggiPath(row.id, row.spec), name = `${row.name} ${row.qty}${HS.unitInfo(row.id).unit}`;
      if (!path) return `<li><b>${esc(name)}</b><span>앱에서 ‘${esc(row.name)}’${UI.josaOf(row.name, "을", "를")} 찾아보세요. 없으면 환경과에 물어보세요.</span></li>`;
      return `<li><b>${esc(name)}</b><span>${path.steps.map(esc).join(" › ")}${path.spec ? ` › <em>${esc(path.spec)}</em>` : ""}${path.inferred ? " (위치가 조금 다를 수 있어요)" : ""}</span></li>`;
    }).join("");
    return `<ol class="todo">
      <li><b>빼기 앱 받고 가입하기</b><span>앱이 없으면 빼기 누리집에서도 됩니다.</span>
        <div class="links"><a href="${C.ppeggi.android}" target="_blank" rel="noopener">안드로이드</a><a href="${C.ppeggi.ios}" target="_blank" rel="noopener">아이폰</a><a href="${C.ppeggi.web}" target="_blank" rel="noopener">누리집</a></div></li>
      <li><b>홍성군을 고르고 물건 찾기</b><span>아래 순서로 누르고 사진을 올리세요.</span><ul class="paths">${paths}</ul></li>
      <li><b>버릴 날을 고르고 결제하기</b><span>금액은 스티커 값과 같습니다.</span></li>
      <li><b>예약번호를 붙여서 내놓기</b><span>종이에 적어 붙이거나 물건에 써 주세요. 보통 7일 안에 가져갑니다.</span></li></ol>
      <p class="fine">혼자 들기 무거우면 앱의 ‘내려드림’을 쓸 수 있습니다. 비용은 앱에서 확인하세요.</p>
      <div class="calls">${UI.callButton("빼기 고객센터", C.ppeggi.help, "앱 쓰는 법")}</div>`;
  }

  function paid(sum) {
    if (!sum.paid.length) return "";
    const tab = (id, title, hint) => `<button type="button" data-way="${id}" aria-pressed="${way === id}"><b>${title}</b><small>${hint}</small></button>`;
    return `<section class="ways"><h2 class="sub">어떻게 버릴까요?</h2>
      <div class="seg">${tab("sticker", "스티커 사서 붙이기", "읍·면사무소에 가기")}${tab("app", "휴대폰으로 하기", "빼기 앱으로 신고·결제")}</div>
      <div class="card">${way === "app" ? appWay(sum) : stickerWay(sum)}</div></section>`;
  }

  // 수수료 없는 가전: 공식 기준에 따라 그 물건에 해당하는 안내만 보여 준다
  function freeNotes(sum) {
    const has = list => sum.free.filter(row => list.includes(row.id)), names = rows => rows.map(row => esc(row.name)).join(", ");
    const few = [...has(K.small), ...has(K.bySize)], count = few.reduce((all, row) => all + row.qty, 0), notes = [];
    const tv = few.some(row => row.id === "tv"), rest = few.filter(row => row.id !== "tv");
    if (count && count < K.minSmall) {
      if (tv) notes.push("<b>텔레비전</b>은 31인치부터 한 대도 가져갑니다. 30인치 이하는 작은 가전으로 칩니다.");
      notes.push(`<b>${rest.length ? names(rest) : "작은 텔레비전"}</b>처럼 작은 가전은 <b>${K.minSmall}개부터</b> 가져갑니다. 지금은 ${count}개입니다. 다른 작은 가전과 함께 모으거나, 모자라면 환경과에 물어보세요. 12kg이 넘거나 가로+세로+높이가 150cm를 넘으면 하나도 됩니다.`);
    }
    if (has(K.never).length) notes.push(`<b>${esc(UI.josa(has(K.never).map(row => row.name).join(", "), "은", "는"))}</b> 가스를 쓰는 제품이라 무상수거를 하지 않습니다. 내놓는 방법을 환경과에 물어보세요.`);
    if (has(K.detach).length) notes.push(`벽이나 바닥에 고정된 것은 미리 떼어 두어야 합니다.`);
    return notes;
  }

  function free(sum) {
    if (!sum.free.length) return "";
    const F = C.freePickup, only = !sum.paid.length, callable = sum.free.some(row => !K.never.includes(row.id)), notes = freeNotes(sum);
    return `<section class="card free"><h2 class="card-h">${only ? "전화로 부르면 가져갑니다" : `수수료 없는 ${esc(UI.josa(sum.free.map(row => row.name).join(", "), "은", "는"))} 따로 부르세요`}</h2>
      ${callable ? `<p>날짜를 잡으면 집 안까지 와서 가져갑니다. 스티커는 필요 없습니다.</p>
      <div class="calls">${UI.callButton(F.label, F.phone, F.hours)}<a class="map" href="${F.url}" target="_blank" rel="noopener">인터넷으로 예약하기</a></div>` : ""}
      ${notes.length ? `<ul class="notes">${notes.map(note => `<li>${note}</li>`).join("")}</ul>` : ""}
      ${callable ? `<p class="fine">부품을 떼어 낸 것은 가져가지 않습니다. 승강기 없이 계단만 있으면 큰 가전은 건물 밖에 내놓아야 합니다.</p>` : ""}</section>`;
  }

  // 첫 화면과 검색에서 쓰는 전화 안내. name을 주면 그 읍·면을 바로 보여 준다
  function phones(name) {
    const now = name ? C.towns.find(entry => entry.name === name) : town();
    if (!now) return `<div class="town-ask"><p>사는 읍·면을 고르면 번호가 나옵니다.</p>
      <div class="town-pick">${C.towns.map(entry => `<button type="button" data-town="${esc(entry.name)}">${esc(entry.name)}</button>`).join("")}</div></div>`;
    const first = C.haulers[now.haul], other = now.except && C.haulers[now.except.haul];
    return `${name ? "" : `<p class="town-now"><b>${esc(now.name)}</b> 번호입니다.<button type="button" class="link" data-town="">다른 곳에 살아요</button></p>`}
      <div class="calls">${now.direct ? UI.callButton(`${now.name} ${now.duty}`, now.direct, "스티커와 신고") : ""}${UI.callButton(`${now.name} 대표전화`, now.phone)}
      ${UI.callButton(first.label, first.phone, other ? `내놓은 뒤 수거 (${now.name} 대부분)` : "내놓은 뒤 수거")}${other ? UI.callButton(other.label, other.phone, `내놓은 뒤 수거 (${now.except.places})`) : ""}</div>`;
  }
  const townByText = text => { const query = HS.norm(text); return query.length >= 2 ? C.towns.find(entry => entry.name.startsWith(query)) || null : null; };

  // 작은 가전만 있고 개수가 모자란가(제목에 쓴다)
  const tooFew = sum => {
    const few = sum.free.filter(row => K.small.includes(row.id));
    return !sum.paid.length && few.length === sum.free.length && few.reduce((all, row) => all + row.qty, 0) < K.minSmall;
  };

  function bind(main) {
    main.querySelectorAll("[data-town]").forEach(btn => btn.addEventListener("click", () => {
      townName = btn.dataset.town; keep(TOWN_KEY, townName);
      root.APP.refresh(townName ? ".town-now" : ".town-pick button");
    }));
    main.querySelectorAll("[data-way]").forEach(btn => btn.addEventListener("click", () => {
      way = btn.dataset.way; keep(WAY_KEY, way);
      root.APP.refresh(`[data-way="${way}"]`);
    }));
  }

  root.WAYS = { paid, free, tooFew, town, phones, townByText, bind };
})(window);
