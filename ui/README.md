# 서커료코 — 프론트엔드 (UI)

Next.js 15 App Router 기반 웹 UI입니다.

## 기술 스택

- Next.js 15, React 19, TypeScript
- Tailwind CSS 3
- 데이터: `data/destinations.ts` (정적, 추후 API 연동 예정)

## 디렉터리

```
ui/
├── app/              # App Router 페이지
├── components/       # Navbar, DestinationGrid, Footer
├── data/             # 여행지 데이터
├── public/           # 정적 에셋 (로고 등)
└── docs 참고        # ../docs/PRD-Frontend-UI.md
```

## 개발

```bash
npm install
npm run dev
```

| 스크립트 | 설명 |
|----------|------|
| `npm run dev` | 개발 서버 (포트 3000) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |
| `npm run lint` | ESLint |

## 환경 변수

프로젝트 루트 `.env` 또는 `ui/.env.local`:

| 변수 | 설명 |
|------|------|
| `DATABASE_URL` | PostgreSQL 연결 문자열 |
| `SESSION_SECRET` | 세션 서명 키 (프로덕션에서 변경) |
최고 관리자는 **`keh8226@gmail.com` 계정만** 사용합니다 (다른 계정은 `SUPER_ADMIN`으로 승격할 수 없음).

시드 계정 생성:

```bash
npm run prisma:seed
```

기본 비밀번호는 시드 스크립트(`prisma/seed.mjs`)에 정의되어 있습니다. GNB **회원 관리**에서 다른 사용자에게 `ADMIN`만 부여할 수 있습니다.
