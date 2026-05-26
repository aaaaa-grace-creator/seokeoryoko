export interface Destination {
  id: string;
  name: string;
  region: string;
  image: string;
  description: string;
}

export const destinations: Destination[] = [
  {
    id: "shibuya-sky",
    name: "시부야 스카이",
    region: "시부야",
    image:
      "https://images.unsplash.com/photo-1540959736672-2819c8492d0a?w=800&q=80",
    description:
      "도쿄 시부야의 랜드마크인 시부야 스카이는 지상 229m 높이의 전망대로, 360도 파노라마 뷰를 감상할 수 있습니다. 낮에는 후지산과 도쿄 시내가, 밤에는 화려한 네온 불빛이 펼쳐지는 로맨틱한 야경이 유명합니다. 스카이 엣지 존에서는 발밑이 투명한 유리 바닥 위를 걸으며 짜릿한 체험도 가능합니다.",
  },
  {
    id: "shibuya-scramble",
    name: "시부야 스크램블 스퀘어",
    region: "시부야",
    image:
      "https://images.unsplash.com/photo-1542051841853-5f72c85ef344?w=800&q=80",
    description:
      "세계에서 가장 붐비는 횡단보도로 유명한 시부야 스크램블 스퀘어입니다. 한 번에 수천 명이 교차하는 역동적인 풍경은 일본 여행의 필수 코스입니다. 스크램블 스퀘어 빌딩 전망대에서는 이 장관을 위에서 내려다볼 수 있으며, 주변 쇼핑·맛집과 함께 즐기기 좋습니다.",
  },
  {
    id: "shibuya-109",
    name: "시부야 109",
    region: "시부야",
    image:
      "https://images.unsplash.com/photo-1528164346305-05ae69b87638?w=800&q=80",
    description:
      "1996년 개장 이후 젊은 문화의 상징이 된 시부야 109는 독특한 원통형 건축물로 유명합니다. 10층 규모의 패션·뷰티·잡화 매장이 집중되어 있어 일본 최신 트렌드를 한곳에서 만날 수 있습니다. 갸루 문화의 발상지로도 알려져 있어, 쇼핑과 거리 구경을 동시에 즐기기에 최적입니다.",
  },
  {
    id: "shibuya-parco",
    name: "시부야 파르코",
    region: "시부야",
    image:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&q=80",
    description:
      "2019년 리뉴얼을 마친 시부야 파르코는 패션, 예술, 엔터테인먼트가 어우러진 복합 문화 공간입니다. 닌텐도 도쿄 매장, 애니메이션·아트 전시, 독립 디자이너 브랜드 등 다채로운 콘텐츠를 제공합니다. 건축가인 소우 후지모토가 설계한 개방적인 외관도 포토 스팟으로 인기가 많습니다.",
  },
];

export function getDestinationById(id: string): Destination | undefined {
  return destinations.find((d) => d.id === id);
}

export function getUniqueRegions(
  items: Destination[] = destinations
): string[] {
  return [...new Set(items.map((d) => d.region))];
}
