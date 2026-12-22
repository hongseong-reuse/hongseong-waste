# 실제 브라우저 시험(Playwright): 4가지 흐름을 여러 화면 크기·어두운 화면에서 끝까지 눌러 보고 넘침·겹침·콘솔 오류·외부 요청·누름 영역을 확인한다.
# 실행: /opt/homebrew/bin/python3.12 tests/browser.py http://127.0.0.1:8791/ [화면그림 폴더]
import sys, json, re
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
VIEWS = [("390", 390, 844, "light"), ("360", 360, 740, "light"), ("1280", 1280, 900, "light"), ("390dark", 390, 844, "dark")]
problems, notes = [], []

AUDIT_JS = """() => {
  const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('가로 넘침 ' + document.documentElement.scrollWidth);
  for (const el of document.querySelectorAll('main *, header *, footer *')) {
    const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility === 'hidden') continue;
    if (r.right > vw + 1 || r.left < -1) out.push('넘침: ' + el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 20));
    if (el.matches('a, button, input') && !el.closest('p') && (r.height < 52 || r.width < 44) && !el.classList.contains('skip'))
      out.push('작은 누름 영역 ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + (el.textContent || el.id).trim().slice(0, 20));
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own && el.closest('main') && parseFloat(getComputedStyle(el).fontSize) < 16 && !el.closest('svg'))
      out.push('작은 글자 ' + getComputedStyle(el).fontSize + ': ' + el.textContent.trim().slice(0, 20));
  }
  // 아래 합계 막대가 본문 마지막 요소를 덮지 않는지(맨 아래까지 내렸을 때)
  const bar = document.getElementById('cartBar');
  if (!bar.hidden) {
    window.scrollTo(0, document.body.scrollHeight);
    const last = [...document.querySelectorAll('main > *')].filter(e => e.getBoundingClientRect().height).pop();
    if (last && last.getBoundingClientRect().bottom > bar.getBoundingClientRect().top + 1) out.push('합계 막대가 마지막 요소를 덮음 ' + [last.className, Math.round(last.getBoundingClientRect().bottom), Math.round(bar.getBoundingClientRect().top), scrollY, document.body.scrollHeight, innerHeight, document.body.className, getComputedStyle(document.body).paddingBottom].join('/'));
    window.scrollTo(0, 0);
  }
  // 글자 대비(배경은 가장 가까운 불투명 배경)
  const rgb = s => { const v = (s.match(/[\\d.]+/g) || []).map(Number); return s.startsWith('color(') ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : v; };
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  for (const el of document.querySelectorAll('main *, footer *')) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || el.closest('svg') || !el.getClientRects().length) continue;
    const fg = rgb(getComputedStyle(el).color); let node = el, bg = null;
    while (node && node.nodeType === 1) { const c = rgb(getComputedStyle(node).backgroundColor); if (c.length === 3 || (c[3] ?? 1) > .9) { bg = c; break; } node = node.parentElement; }
    if (!bg) bg = rgb(getComputedStyle(document.body).backgroundColor);
    const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x), ratio = (hi + .05) / (lo + .05);
    if (ratio < 4.5 && parseFloat(getComputedStyle(el).opacity) > .5 && !el.closest('[disabled]')) out.push('대비 ' + ratio.toFixed(2) + ': ' + el.textContent.trim().slice(0, 20));
  }
  return out;
}"""

def audit(page, tag):
    for p in page.evaluate(AUDIT_JS):
        problems.append(f"[{tag}] {p}")

def focused_is_title(page):
    return page.evaluate("document.activeElement && document.activeElement.id === 'pageTitle'")

def run_view(browser, name, w, h, scheme):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if name == "390" else 1, color_scheme=scheme, reduced_motion="reduce")
    page = ctx.new_page()
    errors, external = [], []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: external.append(r.url) if not r.url.startswith(BASE) and not re.search(r"fonts\.(googleapis|gstatic)\.com", r.url) else None)
    shot = lambda label: page.screenshot(path=f"{SHOTS}/{label}.png", full_page=False) if SHOTS and name == "390" else None
    full = lambda label: page.screenshot(path=f"{SHOTS}/review_{name}_{label}.png", full_page=True) if SHOTS else None

    page.goto(BASE); page.evaluate("localStorage.clear(); sessionStorage.clear()"); page.goto(BASE + "#/"); page.reload()
    page.wait_for_selector("#pageTitle"); audit(page, f"{name} 첫 화면"); shot("1_home"); full("home")

    def fresh():
        page.evaluate("localStorage.clear(); sessionStorage.clear()"); page.goto(BASE + "#/"); page.reload(); page.wait_for_selector("#pageTitle")
    tile = lambda text: page.click(f"a.tile:has(b:text-is('{text}'))")
    h1 = lambda: page.inner_text("h1").replace("\n", " ")

    # 가: 소파 한 개. 두 번 누르면 결과. 사는 곳을 고르면 전화와 수거업체가 나오고, 뒤로 가서 크기를 바꾸면 한 줄만 남는다
    fresh(); tile("소파"); page.wait_for_selector(".opts"); assert focused_is_title(page), "크기 화면에서 제목 초점"
    audit(page, f"{name} 소파 크기"); shot("2_size"); page.click(".unsure summary"); audit(page, f"{name} 잘 모르겠어요"); full("size_sofa")
    page.click("a.opt:has-text('두세 사람')"); page.wait_for_selector(".lines"); assert "4,000원" in h1(), h1()
    audit(page, f"{name} 소파 결과(읍·면 고르기 전)"); full("result_before_town")
    page.click(".town-pick button:text-is('홍성읍')"); page.wait_for_selector(".town-now")
    hrefs = [a.get_attribute("href") for a in page.locator(".todo a.call").all()]
    assert hrefs == ["tel:0416309190", "tel:0416309601", "tel:0416343999", "tel:0416347554"], f"홍성읍 전화 {hrefs}"
    audit(page, f"{name} 소파 결과(홍성읍)"); shot("3_result"); full("result_sofa")
    page.click("[data-way='app']"); page.wait_for_selector(".paths"); assert page.locator(".todo > li").count() == 4, "앱 순서 4단계"
    audit(page, f"{name} 빼기 앱"); full("result_app"); page.click("[data-way='sticker']")
    page.go_back(); page.wait_for_selector(".opts"); page.click("a.opt:has-text('네다섯 사람')"); page.wait_for_selector(".lines")
    assert page.locator(".line").count() == 1 and "6,000원" in h1(), "크기를 바꾸면 한 줄"
    page.reload(); page.wait_for_selector(".town-now"); assert "6,000원" in h1(), "새로 고쳐도 남는다"

    # 나: 이사. 장롱 세 쪽 + 의자 네 개 + 냉장고
    page.click("#moreBtn"); page.wait_for_selector("#cartBar:not([hidden])"); audit(page, f"{name} 첫 화면(담은 것 있음)")
    page.fill("#q", "장농"); page.keyboard.press("Enter"); page.wait_for_selector(".opts"); audit(page, f"{name} 장롱 크기"); full("size_wardrobe")
    page.click("a.opt:has-text('90cm 이상')"); page.wait_for_selector(".keys"); audit(page, f"{name} 장롱 쪽 수"); full("count_wardrobe")
    page.click(".key:has-text('3쪽')"); page.wait_for_selector(".lines"); assert "42,000원" in h1(), h1()
    page.click("#moreBtn"); tile("의자"); page.click("a.opt:has-text('보통 의자')"); page.wait_for_selector(".lines")
    page.fill(".line[data-id='chair'] .qty", "4"); page.keyboard.press("Enter"); page.keyboard.press("Tab"); page.wait_for_function("document.querySelector('h1').innerText.includes('58,000원')")
    page.click("#moreBtn"); tile("냉장고"); page.wait_for_selector(".card.free"); assert "냉장고는 따로 부르세요" in page.inner_text(".card.free h2").replace("\n", " ")
    audit(page, f"{name} 여러 물건 결과"); shot("4_mix"); full("result_mix")
    page.click(".line[data-id='sofa'] [data-remove]"); page.wait_for_function("document.querySelector('h1').innerText.includes('52,000원')")
    page.click("#clearBtn"); page.click("#clearBtn"); page.wait_for_selector(".grid"); assert page.locator("#cartBar").is_hidden(), "모두 지우기"

    # 다: 수수료 없는 가전. 냉장고는 바로 예약, 선풍기 하나는 5개부터라고 알리고, 가스오븐은 받지 않는다고 알린다
    fresh(); tile("냉장고"); page.wait_for_selector(".card.free"); assert "수수료 없이" in h1() and page.locator(".notes li").count() == 0, "냉장고"
    audit(page, f"{name} 냉장고 결과"); full("result_fridge")
    fresh(); page.fill("#q", "선풍기"); page.keyboard.press("Enter"); page.wait_for_selector(".lines"); assert "5개부터" in h1(), h1()
    audit(page, f"{name} 선풍기 결과"); full("result_fan"); page.fill(".qty", "5"); page.keyboard.press("Tab"); page.wait_for_function("document.querySelector('h1').innerText.includes('수수료 없이')")
    fresh(); page.goto(BASE + "#/add/gasoven/0"); page.wait_for_selector(".notes"); assert "가스를 쓰는" in page.inner_text(".notes") and page.locator(".card.free a.call").count() == 0, "가스오븐"
    fresh(); page.goto(BASE + "#/add/massagechair/0"); page.wait_for_selector(".line-tip"); assert "1599-0903" in page.inner_text(".line-tip"), "안마의자 안내"

    # 라: 전화부터 묻는 사람, 이름을 모르는 사람, 글쇠만 쓰는 사람
    fresh(); page.fill("#q", "광천"); page.wait_for_selector("#results .calls"); assert "041-630-9294" in page.inner_text("#results") and "041-634-7554" in page.inner_text("#results"), "광천읍 검색"
    audit(page, f"{name} 읍·면 검색"); full("search_town"); fresh(); page.click(".town-pick button:text-is('결성면')"); page.wait_for_selector(".town-now")
    assert page.locator(".calls a.call").count() == 2, "결성면은 대표전화와 수거업체"; audit(page, f"{name} 첫 화면 전화")
    fresh(); page.click("a.row-btn:has-text('운동·취미·아이 용품')"); page.wait_for_selector(".rows"); audit(page, f"{name} 쓰임새 갈래"); full("group_hobby")
    page.click("a.row-btn:has-text('유모차')"); page.wait_for_selector(".lines"); assert "6,000원" in h1(), h1()
    fresh(); page.focus("#q"); page.keyboard.type("티비"); page.keyboard.press("Enter"); page.wait_for_selector(".lines"); assert "31인치" in page.inner_text(".notes"), "글쇠로 텔레비전"
    page.goto(BASE + "#/cart"); page.wait_for_selector(".lines"); page.goto(BASE + "#/unsure/bed"); page.wait_for_selector(".opts")   # 예전 주소
    for gid in ["sit", "store", "table", "electric", "bath", "deco"]:
        page.goto(BASE + f"#/group/{gid}"); page.wait_for_selector(".rows"); audit(page, f"{name} 갈래 {gid}")
    for sid in ["bookshelf", "chair", "shoerack", "diningtable", "desk", "boiler"]:
        page.goto(BASE + f"#/size/{sid}"); page.wait_for_selector(".opts"); audit(page, f"{name} 크기 {sid}"); full(f"size_{sid}")
    if errors: problems.append(f"[{name}] 콘솔 오류: {errors}")
    if external: problems.append(f"[{name}] 외부 요청: {sorted(set(external))}")
    notes.append(f"{name}: 흐름 4개 통과")
    ctx.close()

def run_broken(browser):
    """파일 하나를 못 받은 경우: 어느 파일이 빠져도 빈 화면 대신 다시 불러오기 단추가 나와야 한다."""
    for missing in ["data/pricelist.js", "data/ask.js", "js/core.js", "js/ui.js", "js/cart.js", "js/screens-find.js", "js/screens-result.js", "js/ways.js", "data/pickup.js", "js/app.js"]:
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.route(f"**/{missing}", lambda route: route.abort()); page.goto(BASE)
        if not page.locator("button:has-text('다시 불러오기')").is_visible(): problems.append(f"{missing}를 못 받으면 안내가 없음")
        if SHOTS and missing == "js/ui.js": page.screenshot(path=f"{SHOTS}/broken.png")
        page.close()
    notes.append("파일을 못 받은 경우 10가지: 안내 나옴")

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for view in VIEWS:
        try: run_view(browser, *view)
        except Exception as err: problems.append(f"[{view[0]}] 흐름 실패: {err}")
    run_broken(browser)
    browser.close()

print("\n".join(notes))
print("문제 %d건" % len(problems)); print("\n".join(sorted(set(problems))))
sys.exit(1 if problems else 0)
