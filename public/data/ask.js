// 질문 흐름 자료: 쓰임새 갈래 7개, 자주 버리는 물건, 보통 부르는 이름, 별명. 수수료·규격은 pricelist.js만 근거로 쓴다.
window.ASK = {
  // 첫 화면의 자주 버리는 물건 단추(pricelist.js의 id)
  popular: ["sofa", "wardrobe", "bed", "mattress", "fridge", "washer", "tv", "desk", "chair", "diningtable", "drawerchest", "bedding"],

  // 이름을 모를 때 쓰임새로 찾기. 한 물건이 여러 갈래에 들어가도 된다. 95개 모두 적어도 한 갈래에 있어야 한다(tests/run.mjs가 확인).
  groups: [
    { id: "sit", name: "앉거나 눕는 것", hint: "소파, 의자, 침대, 이불", sections: [
      { items: ["sofa", "chair", "massagechair", "bed", "mattress", "jademat", "eblanket", "bedding"] }] },
    { id: "store", name: "넣어 두는 것", hint: "장롱, 서랍장, 책장, 신발장", sections: [
      { title: "옷과 이불", items: ["wardrobe", "drawerchest", "drawer", "hanger", "mungap"] },
      { title: "책과 그릇, 신발", items: ["bookshelf", "bookstand", "cabinet", "shoerack", "tvstand", "towelbox"] },
      { title: "그 밖에", items: ["filecabinet", "displayrack", "ricebox", "jar"] }] },
    { id: "table", name: "상과 책상", hint: "책상, 식탁, 밥상, 화장대", sections: [
      { items: ["desk", "diningtable", "lowtable", "gyojasang", "coffeetable", "tvstand", "dresser"] }] },
    { id: "electric", name: "전기로 쓰는 것", hint: "냉장고, 세탁기, 텔레비전", sections: [
      { title: "큰 가전", items: ["fridge", "washer", "spinner", "tv", "aircon", "aircon_out", "purifier", "airpurifier", "vending"] },
      { title: "부엌 가전", items: ["ricecooker", "microwave", "gasoven", "gasrange", "dishwasher", "dishdryer", "mixer"] },
      { title: "생활 가전", items: ["vacuum", "humidifier", "fan", "heater", "iron", "eblanket", "jademat", "sewing", "massagechair", "treadmill", "bidet", "boiler", "ventfan", "lampframe"] },
      { title: "컴퓨터, 소리, 영상", items: ["pc", "monitor", "printer", "fax", "shredder", "audio", "speaker", "cassette", "video", "organ", "arcade"] }] },
    { id: "bath", name: "욕실과 주방", hint: "싱크대, 변기, 세면대, 욕조", sections: [
      { title: "욕실", items: ["toilet", "washbasin", "bathtub", "bidet", "towelbox"] },
      { title: "주방", items: ["sink", "gasrange", "gasoven", "dishdryer", "ventfan", "ricebox", "jar", "cabinet"] }] },
    { id: "hobby", name: "운동·취미·아이 용품", hint: "자전거, 러닝머신, 유모차, 피아노", sections: [
      { title: "운동", items: ["treadmill", "bike_fitness", "bicycle"] },
      { title: "아이 용품", items: ["stroller", "toy", "doll", "blackboard"] },
      { title: "악기와 취미", items: ["piano", "organ", "aquarium", "arcade", "sewing", "pot"] }] },
    { id: "deco", name: "집 꾸미기와 그 밖", hint: "거울, 액자, 카펫, 문짝", sections: [
      { title: "꾸미기", items: ["mirror", "frame", "wallclock", "lampframe", "carpet", "blind", "pot"] },
      { title: "집 고치고 남은 것", items: ["door", "linoleum", "brokenglass", "watertank", "boiler"] },
      { title: "살림살이", items: ["bag", "ironboard", "dryrack", "trashcan", "extinguisher"] },
      { title: "목록에 없는 물건", items: ["other"] }] }
  ],

  // 화면에 보이는 보통 이름. 없으면 pricelist.js의 name을 그대로 쓴다. 스티커 이름(name)과 다르면 결과 화면에 알려 준다.
  names: {
    sofa: "소파", wardrobe: "장롱", sink: "싱크대", microwave: "전자레인지", gasrange: "가스레인지",
    gasoven: "가스오븐레인지", aircon: "에어컨·온풍기", carpet: "카펫", treadmill: "러닝머신",
    filecabinet: "캐비닛(철제 사물함)", toilet: "변기", drawer: "서랍(한 개씩 뺀 것)", other: "목록에 없는 큰 물건",
    tvstand: "텔레비전 받침대(거실장)", audio: "전축·오디오", cassette: "카세트·라디오", video: "비디오·DVD",
    organ: "전자오르간", eblanket: "전기장판·전기담요", extinguisher: "소화기", printer: "프린터", fax: "팩스", lowtable: "밥상", lampframe: "형광등 틀·조명",
    cabinet: "장식장·찬장", towelbox: "욕실 수건함", ironboard: "다리미판", mixer: "믹서·녹즙기", brokenglass: "깨진 유리"
  },

  // 이름만으로는 무엇인지 알기 어려운 물건의 한 줄 설명(목록에서 이름 아래에 보인다)
  hints: {
    mungap: "안방에 두는 낮고 긴 장", cabinet: "그릇이나 장식품을 넣는 유리문 장", gyojasang: "여럿이 둘러앉는 접이식 큰 상",
    lowtable: "바닥에 앉아 먹는 작은 상", coffeetable: "소파 앞에 두는 낮은 탁자", jademat: "옥이나 돌이 든 따뜻한 매트",
    eblanket: "전기로 따뜻해지는 장판이나 요", bookstand: "책상 위에 올리는 작은 것", displayrack: "물건을 올려 두는 선반",
    towelbox: "욕실 벽에 붙이는 작은 장", spinner: "빨래 물기만 빼는 기계", linoleum: "방바닥에 까는 것", other: "쌀자루(80kg) 크기로 셉니다"
  },

  // pricelist.js aliases에 더해 군민이 흔히 쓰는 말과 틀리기 쉬운 표기
  aliases: {
    sofa: ["쇼파", "소파", "쇼퍄", "카우치"], wardrobe: ["장롱", "장농", "옷장", "농짝", "자개장", "이불장"],
    tv: ["티비", "티브이", "테레비", "텔레비", "텔레비젼", "tv"], fridge: ["김치냉장고", "냉동고", "냉장고"],
    washer: ["빨래기계", "세탁기"], mattress: ["매트리스", "메트리스", "매트래스", "침대매트리스"],
    bed: ["침대", "싱글침대", "퀸침대", "더블침대", "킹침대"], aircon: ["에어컨", "에어콘", "에어컨디셔너"],
    microwave: ["전자레인지", "전자렌지", "렌지"], sink: ["싱크대", "씽크대", "개수대"], toilet: ["변기", "양변기", "좌변기"],
    treadmill: ["러닝머신", "런닝머신", "런닝기계"], pc: ["컴퓨터", "피씨", "pc"], carpet: ["카펫", "카페트", "양탄자", "러그"],
    bedding: ["이불", "요", "베개", "솜이불", "담요"], filecabinet: ["캐비닛", "캐비넷", "철제장", "사물함"],
    drawerchest: ["서랍장", "수납장", "협탁", "낮은장"], desk: ["책상", "공부책상", "컴퓨터책상"], diningtable: ["식탁", "식탁테이블"],
    chair: ["의자", "사무용의자", "식탁의자", "흔들의자"], bicycle: ["자전거", "어린이자전거", "아동자전거"],
    gasrange: ["가스레인지", "가스렌지", "가스곤로", "곤로"], piano: ["피아노", "그랜드피아노", "업라이트피아노"],
    eblanket: ["전기장판", "전기요", "전기매트", "전기담요", "온열매트", "온수매트", "카본매트", "찜질매트"], jademat: ["옥매트", "옥돌매트", "돌매트", "온열매트", "흙침대매트"], mungap: ["문갑", "반닫이", "낮은장"], massagechair: ["안마의자", "안마기"],
    other: ["목재", "철제", "잡동사니", "기타", "그외"], dresser: ["화장대", "경대"], jar: ["항아리", "장독", "옹기", "독"],
    stroller: ["유모차", "유아차"], washbasin: ["세면대", "세면기"], boiler: ["보일러", "온수기", "기름보일러"]
  }
};
