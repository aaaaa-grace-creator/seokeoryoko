export interface Destination {
  id: string;
  name: string;
  region: string;
  image: string;
  images?: string[];
  description: string;
}

export const destinations: Destination[] = [
  {
    id: "shibuya-sky",
    name: "시부야 스카이",
    region: "시부야",
    image: "/shibuya-sky.png",
    description:
      "신카이 마코토 작품 명소 투어 (신주쿠 > 지요다)\n\n운영 시간: 10:00 ~ 22:30\n요금(성인 현장가):\n- 15:00 이전 3000엔\n- 15:00 이후 3700엔\n\n안내:\n- 시부야 스크램블 스퀘어 14층\n- 우천 시 루프탑 이용 불가\n- 삼각대, 셀카봉, 캐리어, 음식물 반입 금지\n\nTIP:\n- 티켓은 방문 2주 전 00시 전후 오픈\n- 일몰~야경 시간은 오픈 직후 예매 추천\n- 공홈보다 예매 플랫폼(예: 클룩)이 빠른 경우가 있음",
  },
  {
    id: "shibuya-scramble",
    name: "시부야 스크램블 스퀘어",
    region: "시부야",
    image: "/shibuya-scramble-square.png",
    description:
      "시부야역 C3번 출구에서 도보 1분.\n시부야 스카이가 있는 복합 쇼핑몰로, 전망대 외에도 갤러리/레스토랑/패션/소품샵을 함께 즐길 수 있습니다.\n\nTIP:\n- 시부야역은 구조가 복잡해 길 찾기 시간이 더 걸릴 수 있음\n- 근처 스크램블 교차로도 함께 방문 추천",
  },
  {
    id: "shibuya-109",
    name: "시부야 109",
    region: "시부야",
    image: "/shibuya-109.png",
    description:
      "시부야 대표 랜드마크 쇼핑 스폿.\n하치코 개찰구로 나오면 하치코 동상도 함께 볼 수 있습니다.\n\n동선:\n- 시부야 스크램블 스퀘어에서 도보 약 7분\n\n포인트:\n- 원피스 공식샵, 산리오샵 등 굿즈샵\n- 서브컬처 의상 브랜드 매장\n- 지하 2층 프리쿠라",
  },
  {
    id: "shibuya-parco",
    name: "시부야 파르코",
    region: "시부야",
    image: "/shibuya-parco.png",
    description:
      "주소: 도쿄도 시부야구 우다가와초 15-1\n운영 시간: 10:00 ~ 21:00\n\n포인트:\n- 6층: 닌텐도샵, 점프샵, 포켓몬센터 등 메이저 굿즈샵",
  },
  {
    id: "seibu-shinjuku-mcd",
    name: "맥도날드 세이부 신주쿠역",
    region: "신주쿠",
    image: "/seibu-shinjuku-mcd.png",
    description:
      "작품: 날씨의 아이\n영업 시간: 07:00 ~ 24:00\n\n교통/편의:\n- 세이부 신주쿠역(대중교통)\n- 역 내 화장실\n\nTIP:\n- 세이부선을 탈 때는 'JR 신주쿠역'이 아니라 '세이부 신주쿠역' 기준으로 길 찾기",
  },
  {
    id: "shinjuku-gyoen",
    name: "신주쿠 교엔",
    region: "신주쿠",
    image: "/shinjuku-gyoen.png",
    description:
      "작품: 언어의 정원\n공식 사이트 기준 티켓: 약 4,719원\n\n운영 시간:\n- 3/15~9/30: 09:00~18:00\n- 6/11~7/31: 09:00~19:00\n- 10/1~3/14: 09:00~16:30\n- 입장 마감: 마감 30분 전\n\n휴무일:\n- 매주 월요일(공휴일이면 다음 평일)\n- 12/29~1/3\n- 단, 3/25~4/24 및 11/1~11/15는 월요일도 개장 가능\n\n교통/편의:\n- 세이부신주쿠 -> 신주쿠교엔마에(M 마루노우치선 + 도보)\n- 신주쿠 대온실/사쿠라엔지/사사야이오리 근처 화장실",
  },
  {
    id: "suga-shrine",
    name: "스가 신사",
    region: "신주쿠",
    image: "/suga-shrine.png",
    description:
      "작품: 너의 이름은\n운영: 24시간\n\n교통/편의:\n- 신주쿠교엔마에 -> 요쓰야산초메 (M 마루노우치선)\n- 신사 내 화장실\n\n동선:\n- 스가신사 -> 스가신사 옆 계단\n- 근처 '너의 이름은' 삼거리 우체통도 함께 방문 추천",
  },
  {
    id: "ochanomizu-station",
    name: "오차노미즈역",
    region: "치요다",
    image: "/ochanomizu-station.png",
    description:
      "작품: 스즈메의 문단속\n\n교통:\n- 요쓰야역 -> 오차노미즈역\n- JC 주오선, JB 주오·소부선 이용 가능\n\n편의:\n- 역 근처 화장실 다수",
  },
  {
    id: "akihabara-electric-town",
    name: "아키하바라 전자상가",
    region: "아키하바라",
    image: "/akihabara-electric-town.png",
    description:
      "도쿄 아키하바라 | 만화/애니의 성지\n\n아키하바라를 대표하는 전자제품 거리입니다. 컴퓨터 부품, 게임기, 음향기기, 레트로 게임 등을 판매하는 상점이 많으며 일본 전자문화의 중심지로 유명합니다.\n\n운영 시간: 오전 10시 ~ 오후 8시 (매장별 상이)\n\n교통:\n- 위치: 일본 도쿄도 지요다구 아키하바라 일대\n- 아키하바라역 인근 도보 이동\n\nTIP:\n- 전자제품·게임·피규어 상점이 밀집한 지역\n- 매장마다 운영 시간이 조금씩 다름",
  },
  {
    id: "radio-kaikan",
    name: "라디오 회관",
    region: "아키하바라",
    image: "/radio-kaikan.png",
    description:
      "도쿄 아키하바라 | 만화/애니의 성지\n\n애니메이션 굿즈와 피규어 매장으로 유명한 쇼핑몰입니다. 다양한 캐릭터 상품과 희귀 피규어를 판매해 서브컬처 팬들이 많이 방문합니다.\n\n운영 시간: 오전 10시 ~ 오후 8시\n\n교통:\n- 위치: 도쿄도 지요다구 소토칸다 1-15-16\n- 아키하바라역 전기거리 출구 바로 앞\n\nTIP:\n- 피규어·애니 굿즈·카드샵으로 유명",
  },
  {
    id: "super-potato",
    name: "슈퍼 포테이토",
    region: "아키하바라",
    image: "/super-potato.png",
    description:
      "도쿄 아키하바라 | 만화/애니의 성지\n\n레트로 게임 전문점으로 유명한 장소입니다. 옛날 닌텐도 게임기와 카세트 게임 등을 판매하며 일본 고전 게임 문화를 체험할 수 있습니다.\n\n운영 시간: 오전 11시 ~ 오후 8시\n\n교통:\n- 위치: 도쿄도 지요다구 소토칸다 1-11-2\n- 아키하바라역 인근 도보 이동\n\nTIP:\n- 관광객에게 매우 유명한 레트로 게임 매장",
  },
  {
    id: "kiddyland-harajuku",
    name: "키디랜드 하라주쿠점",
    region: "하라주쿠",
    image: "/kiddyland-harajuku.png",
    description:
      "도쿄 하라주쿠 | 인기 캐릭터 굿즈 전문점\n\n오모테산도 대로변에 위치한 대형 캐릭터 굿즈 매장입니다. 산리오, 스누피, 디즈니 등 다양한 인기 캐릭터 상품을 층별로 만나볼 수 있습니다.\n\n운영 시간\n- 영업 시간: 매일 11:00 ~ 20:00\n- 휴무: 연중무휴 (연말연시 등 특정 시즌 제외)\n\n교통\n- 위치: 도쿄도 시부야구 진구마에 6초메 1-9\n- 오모테산도 대로변\n\nTIP\n- 연말연시 등 특정 시즌을 제외하고 연중무휴로 운영",
  },
  {
    id: "sanrio-harajuku",
    name: "산리오 하라주쿠점",
    region: "하라주쿠",
    image: "/sanrio-harajuku.png",
    description:
      "도쿄 하라주쿠 | 산리오 공식 매장\n\n유동 인구가 많은 다케시타 거리 중심부에 위치한 산리오 공식 매장입니다. 헬로키티를 비롯한 다양한 산리오 캐릭터 상품을 만나볼 수 있습니다.\n\n운영 시간\n- 영업 시간: 매일 11:00 ~ 19:00\n\n교통\n- 위치: 도쿄도 시부야구 진구마에 1초메 16-4 다케시타 거리 스퀘어 빌딩 1층·2층\n- 다케시타 거리 중심부\n\nTIP\n- 다른 매장들에 비해 폐점 시간이 이른 편이니 방문 시간에 유의",
  },
  {
    id: "tokyu-plaza-harajuku",
    name: "도큐 플라자 하라주쿠",
    region: "하라주쿠",
    image: "/tokyu-plaza-harajuku.png",
    description:
      "도쿄 하라주쿠 | 복합 쇼핑 시설\n\n하라주쿠 교차로를 사이에 두고 신관 '하라카도'와 본관 '오모카도'가 마주 보고 있는 복합 쇼핑 시설입니다.\n\n운영 시간\n- 하라카도(신관): 매일 11:00 ~ 23:00\n- 오모카도(본관): 매일 11:00 ~ 20:00\n\n교통\n- 하라카도(신관): 도쿄도 시부야구 진구마에 6초메 31-21\n- 오모카도(본관): 도쿄도 시부야구 진구마에 4초메 30-3\n\nTIP\n- 두 건물 모두 식당가와 카페의 경우 매장별로 영업시간이 상이할 수 있음",
  },
  {
    id: "harajuku-quest",
    name: "하라주쿠 퀘스트",
    region: "하라주쿠",
    image: "/harajuku-quest.png",
    description:
      "도쿄 하라주쿠 | 신규 복합 시설\n\n전면 재개발 후 새로 오픈한 복합 시설입니다. 다양한 매장과 레스토랑이 입점해 있습니다.\n\n운영 시간\n- 영업 시간: 매일 10:00 ~ 23:00\n\n교통\n- 위치: 도쿄도 시부야구 진구마에 1초메 13-14\n\nTIP\n- 내부 입점 매장 및 레스토랑의 개별 방침에 따라 실제 운영 시간이 다를 수 있음",
  },
  {
    id: "laforet-harajuku",
    name: "라포레 하라주쿠",
    region: "하라주쿠",
    image: "/laforet-harajuku.png",
    description:
      "도쿄 하라주쿠 | 패션 랜드마크\n\n메이지진구마에역 바로 앞에 위치한 하라주쿠의 대표 패션 빌딩입니다. 개성 있는 패션 브랜드가 다수 입점해 있습니다.\n\n운영 시간\n- 영업 시간: 매일 11:00 ~ 20:00\n\n교통\n- 위치: 도쿄도 시부야구 진구마에 1초메 11-6\n- 메이지진구마에역 바로 앞으로 접근성이 좋음\n\nTIP\n- 부정기적인 휴관일이 있으므로 방문 전 공식 안내 확인 권장",
  },
  {
    id: "mataichi-salt-maker-totan",
    name: "마타이치노시오 제염소 공방 톳탄",
    region: "후쿠오카",
    image: "/mataichi-salt-pudding.png",
    images: [
      "/mataichi-salt-pudding.png",
      "/mataichi-salt-pudding-2.png",
      "/mataichi-salt-pudding-3.png",
      "/mataichi-salt-pudding-4.png",
    ],
    description:
      "후쿠오카현 이토시마의 '마타이치노시오 제염소 공방 톳탄(Mataichi Salt Maker)'.\n대표 디저트인 하나시오 푸딩은 달콤한 커스터드에 볶은 천연 소금과 캐러멜 시럽을 더해 단짠 풍미를 즐길 수 있습니다.\n\n운영 시간\n- 운영 시간: 10:00 ~ 17:00\n- 가격: 푸딩류 1개 약 450엔\n- 휴무: 연말연시\n\n교통\n- 위치: 후쿠오카현 이토시마시 시마쿠타야 3757\n- 차량: 니시큐슈 자동차도 마에하라 IC에서 약 11분\n- 차량: 후쿠오카 공항에서 약 35분(고속도로 이용)\n- 전철: 덴진역 -> 치쿠젠후카에역 약 45분 + 도보 약 23분\n- 치쿠젠후카에역에는 택시가 없을 수 있어 택시 호출 권장\n- 근처 택시: 워커스 코프 택시 후쿠오카 마에하라 영업소 (TEL: 0120-848-660)\n\nTIP\n- 현장에서 먹으면 소금/시럽을 따로 제공해 취향대로 단계를 조절해 먹기 좋습니다.\n- 바다 전망과 전통 제염 방식 관람을 함께 즐길 수 있습니다.",
  },
];

export const SHINKAI_MAKOTO_FILTER = {
  key: "shinkai-makoto",
  label: "신카이 마코토 작품",
  ids: [
    "seibu-shinjuku-mcd",
    "shinjuku-gyoen",
    "suga-shrine",
    "ochanomizu-station",
  ] as const,
};

export function getDestinationById(id: string): Destination | undefined {
  return destinations.find((d) => d.id === id);
}

export function getUniqueRegions(
  items: Destination[] = destinations
): string[] {
  return [...new Set(items.map((d) => d.region))];
}
