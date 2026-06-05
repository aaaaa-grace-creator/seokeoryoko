# 서커료코 (Seoker-Ryoko)

서브컬처·애니메이션 팬을 위한 일본 여행지 가이드 및 회화 플랫폼 (운산고 공명프로젝트)

## 저장소 구조

```
├── ui/          # 프론트엔드 (Next.js 15, React, Tailwind)
├── backend/     # 백엔드 (추후 Node.js / Python 등)
└── docs/        # PRD 및 기획 문서
```

## 빠른 시작 (프론트엔드)

루트에서:

```bash
npm install --prefix ui
npm run dev
```

또는 `ui` 폴더에서 직접:

```bash
cd ui
npm install
npm run dev
```

개발 서버: [http://localhost:3000](http://localhost:3000)

## 검색엔진 노출 (SEO)

Google·네이버 등 **외부 검색엔진**이 사이트를 수집·표시할 수 있도록 메타 설명, Open Graph, `sitemap.xml`, `robots.txt`를 설정해 두었습니다. (GNB **검색** 메뉴는 사이트 **내부** 통합 검색이며, SEO와는 별개입니다.)

배포 전 `ui/.env` 또는 루트 `.env`에 공개 도메인을 넣어 주세요:

```env
NEXT_PUBLIC_SITE_URL=https://실제-배포-도메인.com
```

배포 후 [Google Search Console](https://search.google.com/search-console)에서 사이트를 등록하고 `https://도메인/sitemap.xml`을 제출하면 색인에 도움이 됩니다.

## 스크립트 (루트)

| 명령 | 설명 |
|------|------|
| `npm run dev` | UI 개발 서버 |
| `npm run build` | UI 프로덕션 빌드 |
| `npm run start` | UI 프로덕션 실행 |
| `npm run lint` | UI ESLint |

## 문서

- [제품 PRD](docs/PRD.md)
- [프론트엔드 UI PRD](docs/PRD-Frontend-UI.md)
