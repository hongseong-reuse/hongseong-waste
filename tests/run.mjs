// 자동 시험: 수수료가 pricelist.js(main 가지 원본)와 같은지, 95개가 쓰임새로 닿는지, 별명 검색, 합계와 면제 섞임. 실행: node tests/run.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(here, "..", "public");
const load = (ctx, file) => vm.runInContext(readFileSync(file, "utf8"), ctx, { filename: file });

// 원본(main 가지) 가격표를 따로 읽어 기준으로 삼는다.
const refCtx = vm.createContext({ window: {} });
load(refCtx, path.join(here, "fixtures", "pricelist.main.js"));
const REF = refCtx.window.PRICELIST;

// 페이지 코드는 브라우저와 같은 순서로 읽는다(window = 전역).
const ctx = vm.createContext({});
ctx.window = ctx;
for (const file of ["data/pricelist.js", "data/ppeggi.js", "data/contacts.js", "data/ask.js", "data/ask-sizes.js", "data/pickup.js", "js/core.js", "js/ui.js"])
  load(ctx, path.join(pub, file));
const HS = ctx.HS, UI = ctx.UI;

let pass = 0, fail = 0;
const check = (ok, label) => { if (ok) pass++; else { fail++; console.log("실패:", label); } };
const counts = {};
const tally = key => { counts[key] = (counts[key] || 0) + 1; };

// 1) 가격표 파일이 원본과 글자 하나까지 같다
check(readFileSync(path.join(pub, "data/pricelist.js"), "utf8") === readFileSync(path.join(here, "fixtures/pricelist.main.js"), "utf8"), "pricelist.js가 main과 다름");

// 2) 95개 × 모든 규격: 화면 계산(feeOf, summarize)이 원본 값과 같다
check(REF.items.length === 95, "품목 수 95");
for (const ref of REF.items) ref.specs.forEach(([label, fee], spec) => {
  tally("fee");
  check(HS.feeOf(ref.id, spec) === fee, `${ref.id}[${spec}] 수수료`);
  const sum = HS.summarize([{ id: ref.id, spec, qty: 3 }]);
  check(sum.total === (fee === null ? 0 : fee * 3), `${ref.id}[${spec}] ×3 합계`);
  check((sum.free.length === 1) === (fee === null), `${ref.id}[${spec}] 면제 분류`);
  check(HS.item(ref.id).specs[spec][0] === label, `${ref.id}[${spec}] 규격 이름`);
});
check(REF.items.filter(item => item.specs.length > 1).length === 26, "규격 여럿 26개");
check(REF.items.filter(item => item.specs.every(spec => spec[1] === null)).length === 26, "전부 면제 26개");

// 3) 크기 질문: 값이 다른 규격이 있는 물건만 묻고, 쉬운 말이 규격 수만큼 있다
for (const ref of REF.items) {
  const differ = new Set(ref.specs.map(spec => spec[1])).size > 1;
  check(HS.needsSize(ref.id) === differ, `${ref.id} 크기 질문 여부`);
  if (differ) { tally("sizeQ"); const info = HS.sizeInfo(ref.id); check(info && info.opts.length === ref.specs.length, `${ref.id} 쉬운 말 수`); }
}
for (const id of Object.keys(HS.S.sizes)) check(HS.needsSize(id), `ask-sizes.js의 ${id}는 질문이 필요 없는 물건`);

// 4) 모든 품목이 쓰임새 갈래로 닿는다(갈래 → 물건 단추 → 크기 또는 개수 화면)
const reach = new Set();
for (const group of HS.A.groups) for (const section of group.sections) for (const id of section.items) {
  check(Boolean(HS.item(id)), `갈래 ${group.id}의 없는 id ${id}`);
  reach.add(id);
  check(UI.itemHref(id) === (HS.needsSize(id) ? `#/size/${id}` : HS.isMeasured(id) ? `#/count/${id}/0` : `#/add/${id}/0`), `${id} 이동 주소`);
}
const missing = REF.items.filter(item => !reach.has(item.id)).map(item => item.id);
check(missing.length === 0, "쓰임새로 못 닿는 품목: " + missing.join(","));
check(HS.A.groups.length === 7, "갈래 7개");
for (const id of HS.A.popular) check(Boolean(HS.item(id)), `자주 버리는 물건 id ${id}`);

// 5) 별명·맞춤법 차이 검색: 첫 결과가 기대한 물건
const cases = JSON.parse(readFileSync(path.join(here, "fixtures", "search-cases.json"), "utf8"));
for (const [query, want] of cases) { tally("search"); const got = HS.search(query)[0]; check(got === want, `검색 "${query}" → ${got} (기대 ${want})`); }
check(HS.search("").length === 0, "빈 검색");
check(HS.search("우주선").length === 0, "없는 물건은 결과 없음");

// 6) 여러 개 담은 합계와 면제 섞임
const carts = [
  [[{ id: "sofa", spec: 2, qty: 1 }], 4000, 0],
  [[{ id: "wardrobe", spec: 1, qty: 3 }], 36000, 0],
  [[{ id: "fridge", spec: 0, qty: 1 }, { id: "chair", spec: 1, qty: 2 }], 8000, 1],
  [[{ id: "dishdryer", spec: 0, qty: 1 }, { id: "dishdryer", spec: 1, qty: 1 }, { id: "tv", spec: 0, qty: 2 }], 2000, 2],
  [[{ id: "bedding", spec: 0, qty: 4 }, { id: "wardrobe", spec: 0, qty: 2 }, { id: "treadmill", spec: 0, qty: 1 }], 44000, 1],
  [[{ id: "washer", spec: 1, qty: 1 }], 0, 1]
];
for (const [lines, total, freeCount] of carts) {
  tally("cart");
  const sum = HS.summarize(lines);
  check(sum.total === total && sum.free.length === freeCount, `담기 ${JSON.stringify(lines)} → ${sum.total}/${sum.free.length}`);
}

// 7) 돈을 내는 물건은 빼기 앱 경로가 있다(ppeggi.js에 없는 것은 따로 알리고 화면은 안내 문구로 대신한다)
const noPath = [];
for (const ref of REF.items) ref.specs.forEach(([, fee], spec) => { if (fee !== null && !UI.ppeggiPath(ref.id, spec)) noPath.push(ref.id); });
check(noPath.join() === "wallclock", "빼기 경로 없는 품목이 바뀜: " + noPath.join());
console.log("빼기 앱 분류표에 없는 품목:", noPath.join(", ") || "없음");

// 7-2) 읍·면 대표전화 11개: 홍성군 누리집 순서대로 041-630-9601 ~ 9611
const TOWNS = ["홍성읍", "광천읍", "홍북읍", "금마면", "홍동면", "장곡면", "은하면", "결성면", "서부면", "갈산면", "구항면"];
const towns = ctx.CONTACTS.towns;
check(towns.map(town => town.name).join() === TOWNS.join(), "읍·면 이름과 순서");
towns.forEach((town, i) => check(town.phone === `041-630-${9601 + i}`, `${town.name} 전화 ${town.phone}`));

// 7-3) 수거업체 구역: 홍성군 누리집 '대형폐기물 스티커'의 표와 같다(2026-12-23 확인)
const HAUL = { hongju: ["홍성읍", "홍북읍", "금마면", "구항면"], woori: ["광천읍", "홍동면", "장곡면", "은하면", "결성면", "서부면", "갈산면"] };
for (const [who, names] of Object.entries(HAUL)) names.forEach(name => check(towns.find(town => town.name === name).haul === who, `${name} 수거업체`));
check(towns.filter(town => town.except).map(town => `${town.name}:${town.except.haul}:${town.except.places}`).join() ===
  "홍성읍:woori:남장·학계·신성,구항면:woori:대정·지정·청광·신곡·마온", "마을에 따라 업체가 다른 곳");
check(ctx.CONTACTS.haulers.hongju.phone === "041-634-3999" && ctx.CONTACTS.haulers.woori.phone === "041-634-7554", "수거업체 전화");
towns.filter(town => town.direct).forEach(town => check(/^041-630-9\d{3}$/.test(town.direct) && town.direct !== town.phone && town.duty, `${town.name} 담당 전화`));
check(towns.filter(town => !town.direct).map(town => town.name).join() === "홍동면,결성면,서부면", "담당이 공개되지 않은 곳은 대표전화만");

// 7-4) 무상수거 분류: 수수료 없는 품목이 빠짐없이 한 번씩 들어 있다
const PICK = ctx.PICKUP, classes = [...PICK.one, ...PICK.bySize, ...PICK.small, ...PICK.never];
const freeIds = REF.items.filter(ref => ref.specs.some(([, fee]) => fee === null)).map(ref => ref.id);
check(classes.length === new Set(classes).size && classes.slice().sort().join() === freeIds.slice().sort().join(), "무상수거 분류가 면제 품목과 다름");
check(PICK.minSmall === 5 && PICK.never.includes("gasoven") && PICK.small.includes("fan") && PICK.one.includes("fridge") && PICK.one.includes("treadmill"), "무상수거 공식 기준");
Object.keys(PICK.askFirst).forEach(id => check(REF.items.some(ref => ref.id === id && ref.specs.some(([, fee]) => fee !== null)), `${id}는 수수료가 있는 품목`));

// 7-5) 검색: 정확히 맞는 이름은 바로, 목록에 없는 물건은 맨 뒤
check(HS.exact("선풍기") === "fan" && HS.exact("쇼파") === "sofa" && HS.exact("온열매트") === null && HS.exact("") === null, "정확한 이름 찾기");
for (const word of ["매트", "온열매트", "매트리스"]) { const ids = HS.search(word); check(ids.length > 1 ? ids.indexOf("other") < 0 || ids.indexOf("other") === ids.length - 1 : true, `${word}: 목록에 없는 물건이 맨 뒤`); }
check(HS.search("매트")[0] === "mattress" && HS.search("전기장판")[0] === "eblanket", "흔한 이름이 먼저");
check(UI.josa("냉장고", "은", "는") === "냉장고는" && UI.josa("선풍기, 냉장고", "은", "는").endsWith("는") && UI.josa("장농", "으로", "로") === "장농으로" && UI.josa("쇼파", "으로", "로") === "쇼파로" && UI.josa("서랍", "을", "를") === "서랍을", "조사");

// 7-6) 누름 수: 자주 버리는 물건은 1~3번, 쓰임새로 찾아도 4번이면 결과
const taps = id => (HS.A.popular.includes(id) ? 1 : 2) + (HS.needsSize(id) ? 1 : 0) + (HS.isMeasured(id) ? 1 : 0);
const allTaps = REF.items.map(ref => taps(ref.id));
check(Math.max(...allTaps) <= 4 && Math.max(...HS.A.popular.map(taps)) <= 3, "결과까지 누름 수");
console.log(`결과까지 누름 수: 가장 짧게 ${Math.min(...allTaps)}번, 가장 길게 ${Math.max(...allTaps)}번, 평균 ${(allTaps.reduce((a, b) => a + b) / allTaps.length).toFixed(1)}번`);

// 8) 인터넷 요청은 글꼴뿐: 코드에 fetch·XHR·외부 스크립트가 없다
for (const file of ["js/core.js", "js/cart.js", "js/pics.js", "js/ui.js", "js/ways.js", "js/screens-find.js", "js/screens-pick.js", "js/screens-result.js", "js/app.js"])
  check(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|import\(/.test(readFileSync(path.join(pub, file), "utf8")), `${file} 인터넷 요청 없음`);
const html = readFileSync(path.join(pub, "index.html"), "utf8");
const external = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map(match => match[1]).filter(url => !/fonts\.(googleapis|gstatic)\.com/.test(url));
check(external.length === 0, "index.html 외부 자원: " + external.join(","));

console.log(`규격별 수수료 ${counts.fee}건, 크기 질문 ${counts.sizeQ}개, 검색 ${counts.search}건, 담기 ${counts.cart}건, 쓰임새로 닿는 품목 ${reach.size}/95`);
console.log(`통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
