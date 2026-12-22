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
for (const file of ["data/pricelist.js", "data/ppeggi.js", "data/contacts.js", "data/ask.js", "data/ask-sizes.js", "js/core.js", "js/ui.js"])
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
  check(UI.itemHref(id) === (HS.needsSize(id) ? `#/size/${id}` : `#/count/${id}/0`), `${id} 이동 주소`);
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

// 8) 인터넷 요청은 글꼴뿐: 코드에 fetch·XHR·외부 스크립트가 없다
for (const file of ["js/core.js", "js/cart.js", "js/pics.js", "js/ui.js", "js/screens-find.js", "js/screens-pick.js", "js/screens-done.js", "js/app.js"])
  check(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|import\(/.test(readFileSync(path.join(pub, file), "utf8")), `${file} 인터넷 요청 없음`);
const html = readFileSync(path.join(pub, "index.html"), "utf8");
const external = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map(match => match[1]).filter(url => !/fonts\.(googleapis|gstatic)\.com/.test(url));
check(external.length === 0, "index.html 외부 자원: " + external.join(","));

console.log(`규격별 수수료 ${counts.fee}건, 크기 질문 ${counts.sizeQ}개, 검색 ${counts.search}건, 담기 ${counts.cart}건, 쓰임새로 닿는 품목 ${reach.size}/95`);
console.log(`통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
