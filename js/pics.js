// 크기 질문에서 "어디를 재는지" 보여 주는 단순한 선 그림(SVG). 색은 CSS 변수(currentColor, --accent)를 따른다. 의존성 없음.
(function (root) {
  const arrowH = (x1, x2, y, label) => `<g class="m"><path d="M${x1} ${y}H${x2}M${x1 + 7} ${y - 6}L${x1} ${y}l7 6M${x2 - 7} ${y - 6}L${x2} ${y}l-7 6"/>` +
    `<text x="${(x1 + x2) / 2}" y="${y - 10}" text-anchor="middle">${label}</text></g>`;
  const arrowV = (x, y1, y2, label) => `<g class="m"><path d="M${x} ${y1}V${y2}M${x - 6} ${y1 + 7}L${x} ${y1}l6 7M${x - 6} ${y2 - 7}L${x} ${y2}l6 -7"/>` +
    `<text x="${x + 10}" y="${(y1 + y2) / 2 + 6}">${label}</text></g>`;
  const num = (x, y, n) => `<g class="n"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 6}" text-anchor="middle">${n}</text></g>`;

  const PICS = {
    sofa: `<g transform="translate(0 -25)"><path class="o" d="M40 70h240v60H40zM30 80h20v60H30zM270 80h20v60h-20zM50 130v18M270 130v18"/>
      <path class="o" d="M50 100h70v30H50zM125 100h70v30h-70zM200 100h70v30h-70z"/>${num(85, 85, 1)}${num(160, 85, 2)}${num(235, 85, 3)}</g>
      <text class="c" x="160" y="160" text-anchor="middle">세 자리면 세 사람</text>`,
    wardrobe: `<path class="o" d="M20 44h84v110H20zM62 44v110M118 44h84v110h-84zM160 44v110M216 44h84v110h-84zM258 44v110"/>
      <path class="hl" d="M20 44h84v110H20z"/>${arrowH(20, 104, 34, "한 쪽 폭")}${num(62, 100, 1)}${num(160, 100, 2)}${num(258, 100, 3)}
      <text class="c" x="160" y="177" text-anchor="middle">문은 여섯이지만 세 쪽입니다</text>`,
    desk: `<path class="o" d="M30 60h260v12H30zM40 72h60v80H40zM220 72h60v80h-60zM40 98h60M40 124h60M220 98h60M220 124h60"/>
      <text class="c" x="160" y="120" text-anchor="middle">양쪽에 서랍</text><text class="c" x="160" y="176" text-anchor="middle">서랍이 한쪽에만 있으면 작은 책상</text>`,
    bookshelf: `<path class="o" d="M80 30h100v120H80zM80 60h100M80 90h100M80 120h100"/>${arrowH(80, 180, 22, "폭 90cm")}
      ${arrowV(200, 30, 150, "높이 180cm")}<text class="c" x="160" y="178" text-anchor="middle">폭과 높이가 둘 다 넘으면 큰 책장</text>`,
    table: `<path class="o" d="M90 60h140v70H90z"/><g class="o">
      <rect x="100" y="34" width="30" height="18"/><rect x="145" y="34" width="30" height="18"/><rect x="190" y="34" width="30" height="18"/>
      <rect x="100" y="138" width="30" height="18"/><rect x="145" y="138" width="30" height="18"/><rect x="190" y="138" width="30" height="18"/></g>
      <text class="c" x="160" y="101" text-anchor="middle">의자 6개</text><text class="c" x="160" y="178" text-anchor="middle">둘레에 놓는 의자 수를 세어 보세요</text>`,
    levels: `<path class="o" d="M110 25h100v140H110zM110 53h100M110 81h100M110 109h100M110 137h100"/>
      ${num(85, 39, 1)}${num(85, 67, 2)}${num(85, 95, 3)}${num(85, 123, 4)}${num(85, 151, 5)}
      <text class="c" x="225" y="100">위아래</text><text class="c" x="225" y="122">층 수</text>`,
    chair: `<path class="o" d="M120 20h60v70h-60zM110 90h80v14h-80zM120 104v50M180 104v50"/>${arrowV(205, 20, 154, "높이")}
      <text class="c" x="160" y="180" text-anchor="middle">바닥에서 등받이 끝까지</text>`,
    bed: `<path class="o" d="M60 50h200v110H60zM60 50h200v26H60zM80 84h70v20H80zM170 84h70v20h-70z"/>${arrowH(60, 260, 40, "가로 폭")}
      <text class="c" x="160" y="178" text-anchor="middle">머리 쪽에서 본 너비</text>`
  };

  root.PICS = {
    has: type => Boolean(PICS[type]),
    svg: (type, label) => PICS[type] ? `<svg class="pic" viewBox="0 0 320 185" role="img" aria-label="${label}">${PICS[type]}</svg>` : ""
  };
})(window);
