// 수수료 없는 가전의 무상방문수거 기준. 출처: 폐가전 무상방문수거 누리집 '이용안내'와 '자주 묻는 질문'(15990903.or.kr), 홍성군 누리집 '가전제품'(kor/sub05_060903.do), 2026-12-23 확인.
window.PICKUP = {
  minSmall: 5,   // 작은 가전은 이만큼 모아야 가져간다
  // 1개부터: 냉장고·세탁기·탈수기·에어컨은 품목으로, 나머지는 크기(12kg 이상 또는 가로+세로+높이 150cm 이상)로
  one: ["fridge", "washer", "spinner", "aircon", "aircon_out", "dishwasher", "vending", "treadmill"],
  // 크기에 따라 1개도 되고 5개를 모아야 하기도 하는 것
  bySize: ["tv", "monitor", "microwave", "purifier", "airpurifier", "dishdryer", "audio"],
  // 보통 작아서 5개부터인 것
  small: ["ricecooker", "vacuum", "humidifier", "fax", "cassette", "video", "fan", "mixer", "iron", "pc", "printer"],
  // 가스·기름을 쓰는 제품은 무상방문수거가 받지 않는다
  never: ["gasoven"],
  // 붙박이로 설치된 것은 미리 떼어 두어야 가져간다
  detach: ["aircon", "aircon_out", "purifier", "tv", "dishwasher"],
  // 조례에는 수수료가 있지만 전기로 쓰는 제품이면 무상방문수거가 될 수 있는 것(먼저 물어보면 돈을 아낀다)
  askFirst: {
    massagechair: "안마의자는 집 밖에 내놓으면 무상으로 가져가기도 합니다.",
    organ: "전자오르간은 건반을 무상으로 가져가기도 합니다.",
    speaker: "전기로 쓰는 스피커는 무상으로 가져가기도 합니다.",
    heater: "전기난로는 무상으로 가져가기도 합니다. 가스와 석유난로는 안 됩니다.",
    arcade: "전기로 쓰는 오락기는 무상으로 가져가기도 합니다.",
    shredder: "전기로 쓰는 세단기는 무상으로 가져가기도 합니다.",
    bidet: "전기 비데는 무상으로 가져가기도 합니다."
  }
};
