// 연락처: 군청, 수거업체와 맡은 구역, 읍·면 대표전화와 환경 담당 전화. 출처와 확인한 날은 줄마다 적음. 비워 두면 화면에서 빠진다.
window.CONTACTS = {
  county: { label: "홍성군청 환경과 청소행정팀", phone: "041-630-1350", desc: "수수료, 환불, 헷갈리는 물건" },
  freePickup: { label: "폐가전 무상방문수거", phone: "1599-0903", url: "https://www.15990903.or.kr/portal/reserve/reserve.do", hours: "평일 8시~18시, 점심 12시~1시 쉼" },

  // 수거업체 구역: 홍성군 누리집 '대형폐기물 스티커'(kor/sub05_060901.do)와 빼기 고객센터 문서(2026-10-23)가 같음을 2026-12-23에 확인
  haulers: { hongju: { label: "홍주환경", phone: "041-634-3999" }, woori: { label: "우리환경", phone: "041-634-7554" } },

  // phone: 읍·면 대표전화(누리집 em/subNN_0104.do). direct: 직원안내(em/subNN_0103)에 환경·쓰레기·스티커 업무로 적힌 자리(2026-12-23 확인).
  // 홍동면·결성면·서부면은 담당이 적혀 있지 않아 대표전화만 둔다. 인사이동(1월·7월)이 있으면 다시 확인할 것.
  towns: [
    { name: "홍성읍", phone: "041-630-9601", direct: "041-630-9190", duty: "환경팀", haul: "hongju", except: { haul: "woori", places: "남장·학계·신성" } },
    { name: "광천읍", phone: "041-630-9602", direct: "041-630-9294", duty: "환경 담당", haul: "woori" },
    { name: "홍북읍", phone: "041-630-9603", direct: "041-630-9549", duty: "쓰레기·환경 담당", haul: "hongju", note: "내포신도시도 여기입니다." },
    { name: "금마면", phone: "041-630-9604", direct: "041-630-9342", duty: "환경 담당", haul: "hongju" },
    { name: "홍동면", phone: "041-630-9605", haul: "woori" },
    { name: "장곡면", phone: "041-630-9606", direct: "041-630-9383", duty: "환경 담당", haul: "woori" },
    { name: "은하면", phone: "041-630-9607", direct: "041-630-9403", duty: "스티커 판매 담당", haul: "woori" },
    { name: "결성면", phone: "041-630-9608", haul: "woori" },
    { name: "서부면", phone: "041-630-9609", haul: "woori" },
    { name: "갈산면", phone: "041-630-9610", direct: "041-630-9462", duty: "환경 담당", haul: "woori" },
    { name: "구항면", phone: "041-630-9611", direct: "041-630-9487", duty: "환경 담당", haul: "hongju", except: { haul: "woori", places: "대정·지정·청광·신곡·마온" } }
  ],

  ppeggi: {
    android: "https://play.google.com/store/apps/details?id=com.ppeggi.android",
    ios: "https://apps.apple.com/kr/app/id1395783297",
    web: "https://www.ppeggi.com",
    help: "1644-9560"
  }
};
