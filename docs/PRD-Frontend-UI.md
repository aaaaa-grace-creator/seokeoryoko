# 서커료코 — 프론트엔드 UI PRD (As-Built)

| 항목 | 내용 |
|------|------|
| **문서 유형** | Frontend UI / UX 명세 (현재 구현 기준) |
| **근거 코드** | `ui/app/`, `ui/components/`, `ui/app/api/`, `prisma/schema.prisma` |
| **버전** | 1.2 |
| **최종 수정일** | 2026-06-01 |
| **연관 문서** | [PRD.md](./PRD.md) |

> 본 문서는 **현재 동작하는 UI·API 연동**을 화면·컴포넌트·스타일·상호작용 단위로 정리한 As-Built 문서입니다.

---

## 1. UI 아키텍처 개요

### 1.1 기술 스택 (UI 관련)

| 구분 | 구현 |
|------|------|
| 프레임워크 | Next.js 15 App Router |
| UI | React 19, TypeScript |
| 스타일 | Tailwind CSS 3 + `brand.*` |
| 폰트 | **Dongle** (`--font-dongle`) |
| 이미지 | `next/image`, 로컬 `public/` + 원격 허용 |
| 데이터 | 정적 TS + REST API (Prisma/PostgreSQL) |

### 1.2 화면(라우트) 구성

| 라우트 | 파일 | Shell | 주요 UI |
|--------|------|-------|---------|
| `/` | `app/page.tsx` | Navbar + Footer | 레이어드 히어로, DestinationGrid |
| `/destinations/[id]` | `destinations/[id]/page.tsx` | Navbar + Footer | 상세·캐러셀·뒤로가기·좋아요 |
| `/conversation` | `conversation/page.tsx` | Navbar + Footer | 카테고리 타일 → 문장 카드 |
| `/register` | `register/page.tsx` | Navbar | 회원가입 폼 |
| `/login` | `login/page.tsx` | Navbar | 로그인 폼 |
| `/profile` | `profile/page.tsx` | Navbar + Footer | 프로필·캐러셀·Q&A 링크 |
| `/qna` | `qna/page.tsx` | Navbar + Footer | FAQ 아코디언·문의 |
| `/board` | `board/page.tsx` | Navbar + Footer | 게시 목록·글쓰기·좋아요·댓글 |
| 404 | `not-found.tsx` | 없음 | 안내 + 메인 링크 |

### 1.3 컴포넌트 트리 (요약)

```
HomePage
├── Navbar (인증 상태별 우측 UI)
├── Hero (3-layer + CSS animation)
├── DestinationGrid (+ DestinationLikeButton)
└── Footer

ProfilePage
├── 프로필 카드 / 수정 폼
├── ActivityCarousel × 2
└── Link → /qna

BoardPage
├── 글쓰기 (토글)
└── BoardPostCard[] (좋아요·댓글·아바타)

ConversationPage
└── ConversationList (2-level)
```

---

## 2. 디자인 시스템

### 2.1 브랜드 컬러

| 토큰 | HEX | 용도 |
|------|-----|------|
| `brand.bg` | `#f2f5fd` | 페이지·카드 배경 |
| `brand.light` | `#b6dcef` | CTA·필터 활성(일부) |
| `brand.decor` | `#cbe0eb` | 테두리 |
| 필터 텍스트/선택 | `#74b8de` | 여행지 필터 pill |
| 닉네임·발음 | `#5a9fc8` | GNB·회화·게시판 |
| 좋아요 활성 | `#ec4899` | 하트 fill/stroke |

### 2.2 레이아웃 토큰

| 패턴 | 클래스 | 사용처 |
|------|--------|--------|
| `max-w-7xl` | Navbar, Grid, Footer | |
| `max-w-5xl` | 여행지 상세 | |
| `max-w-3xl` | 회화, 프로필, 게시판, Q&A | |
| 히어로 비율 | `aspect-[16/9]` | 메인 히어로 카드 |
| 카드 비율 | `aspect-[1.618/1]` | 여행지·활동 캐러셀 |
| 회화 타일 | `aspect-[4/3]` | 카테고리 타일 |

---

## 3. 페이지별 UI 명세

### 3.1 메인 페이지 (`/`)

#### 히어로 (레이어드 카드)

| 레이어 | 파일 | 동작 |
|--------|------|------|
| 배경 | `/hero-bg.png` | `object-cover`, 고정 |
| 캐릭터 | `/hero-character.png` (투명) | `hero-char-in` — 아래→위 슬라이드 인 후 **고정** |
| 텍스트 | `/hero-title.png` (투명) | `hero-title-in` — 아래→위 슬라이드 인 후 `hero-float` **둥실둥실** |

| 컨테이너 | `relative aspect-[16/9] overflow-hidden rounded-3xl shadow-md` |
| 애니메이션 | `globals.css`: `heroRiseTitle`, `heroRiseChar`, `heroFloat`; `prefers-reduced-motion` 시 비활성 |

#### DestinationGrid

| 항목 | 구현 |
|------|------|
| 섹션 제목 | `Image` `/destinations-heading.png`, `object-contain` |
| 필터 | 전체·신카이 마코토·지역; 선택 `bg-[#74b8de] text-white`, 기본 `text-[#74b8de]` |
| 카드 | `rounded-2xl`, 이름 하단 그라데이션 오버레이 |
| 좋아요 | `DestinationLikeButton` — 우상단, 흰 테두리 하트 / 분홍 채움 |

---

### 3.2 여행지 상세 (`/destinations/[id]`)

| 블록 | UI |
|------|-----|
| 뒤로가기 | 이미지 `absolute` 좌상단, 원형 `←`, `rgba(15,23,42,0.7)` 배경, 그라데이션 border |
| 이미지 | `1.618:1`; `images[]` 있으면 `DestinationImageCarousel` (`<` `>`) |
| 본문 | 운영·교통·TIP 박스 |
| 활동 | `DestinationActivityActions` — 하트+숫자, 최근 본 POST |
| Footer | 포함 |

---

### 3.3 회화 (`/conversation`)

#### 1단계 — 카테고리 그리드

| 항목 | 구현 |
|------|------|
| 그리드 | `grid-cols-2 lg:grid-cols-3`, gap |
| 타일 | 직각(`rounded` 없음), 상·하 `h-4 sm:h-5` 밴드 `bg-white/30`, 중앙 `object-cover` 4:3 |
| 카테고리 | 인사, 시장, 식당, 도움, 교통, 숙소 |
| 이미지 | `conversation-greeting.png` 등 `public/` |

#### 2단계 — 문장 목록

| 항목 | 구현 |
|------|------|
| 뒤로 | `‹ 카테고리` 버튼 |
| 정렬 | `japanese.length` 오름차순 |
| 카드 | `ConversationCard` — 일본어, 발음, 한국어, TTS |

---

### 3.4 로그인·회원가입

| 페이지 | 필드·동작 |
|--------|-----------|
| `/login` | email, password → 세션 쿠키 → Navbar 갱신 |
| `/register` | email, password, name → 가입 후 로그인 유도 |

---

### 3.5 프로필 (`/profile`)

| 섹션 | UI |
|--------|-----|
| 헤더 | 아바타·닉네임·bio; 연필 → 인라인 수정 폼 |
| 좋아요 누른 여행지 | `ActivityCarousel` |
| 최근 본 여행지 | `ActivityCarousel` (동일 스타일) |
| Q & A | `Link /qna` — 카드형, `›` |

#### ActivityCarousel

| 항목 | 구현 |
|------|------|
| 카드 | `w-44`, 직각, `1.618:1`, 이름 **이미지 위** 그라데이션 (여행지 그리드와 동일) |
| 화살표 | `‹` `›`, `text-5xl`, 카드 **밖** flex 배치; 3개 이하 invisible, 끝에서 방향별 invisible |
| 시작점 | 좌·우 화살표 공간 항상 확보 → 두 캐러셀 정렬 일치 |

---

### 3.6 Q & A (`/qna`)

| 섹션 | UI |
|--------|-----|
| FAQ | 5문항 아코디언 (`▾` 회전) |
| 문의 | textarea + 「문의 메일 보내기」 `mailto` |

---

### 3.7 게시판 (`/board`)

| 상태 | UI |
|------|-----|
| 목록 | 「전체 글 N개」; 빈 목록 「게시물이 없습니다.」 |
| 글쓰기 | 우상단 pill; 로그인 필수 |
| 작성 폼 | 작성자 표시(닉네임/익명 안내), 제목·내용 |
| 게시물 | `BoardPostCard` |

#### BoardPostCard

| 영역 | 구현 |
|------|-----|
| 헤더 | 원형 프로필 이미지(없으면 👤) + 닉네임 + 시간 |
| 본문 | 제목·내용 |
| 액션 | 하트+합산 수, 댓글 수 버튼 |
| 댓글 펼침 | 목록(아바타+닉네임+말풍선) + 입력(로그인) |
| 삭제 | 본인만 |
| 좋아요 | 비로그인 alert; optimistic + API rollback; 1인 1좋아요 |

---

## 4. Navbar (GNB)

**파일:** `components/Navbar.tsx`, `NavIcons.tsx`

| navLinks | href | Icon | 비고 |
|----------|------|------|------|
| 홈 | `/` | HomeIcon | |
| 여행지 | `/#destinations` | PlaneIcon | |
| 회화 | `/conversation` | HiraganaAIcon | |
| 게시판 | `/board` | BoardIcon | **`h-6 w-6`** (말풍선 stroke) |

**로그인 시:** 로그아웃 · 닉네임 · 프로필 링크(이미지 `?v=` 캐시 버스팅, `onError` → 👤).

**인증:** `fetch /api/auth/me`, `pathname` 변경 시 재호출.

---

## 5. Footer

| 항목 | 구현 |
|------|------|
| 제작자 | 6명 + **한나연** `text-gray-300` |
| 이메일 | `mailto:keh8226@gmail.com` |
| 노출 | 메인·회화·상세·프로필·게시판·Q&A 등 (페이지별 적용) |

---

## 6. API 연동 (UI 관점)

| 기능 | 엔드포인트 |
|------|------------|
| 세션 | `GET /api/auth/me` |
| 프로필 | `PUT /api/user/profile` |
| 활동 | `GET /api/user/activity` |
| 여행지 좋아요 | `GET/POST/DELETE /api/travel/[id]/like` |
| 최근 본 | `POST /api/travel/[id]/recent` |
| 게시글 | `GET/POST /api/board/posts` |
| 게시글 삭제 | `DELETE /api/board/posts/[id]` |
| 게시글 좋아요 | `GET/POST/DELETE /api/board/posts/[id]/like` |
| 댓글 | `GET/POST /api/board/posts/[id]/comments` |

---

## 7. 상호작용·애니메이션

| 대상 | 효과 |
|------|------|
| 히어로 텍스트·캐릭터 | 진입 슬라이드 업 → 텍스트만 float |
| 여행지 카드 | hover 상승·이미지 scale |
| 좋아요 | optimistic UI, 실패 시 rollback |
| 좋아요 동기화 | 15초 interval + `window focus` refetch |
| ActivityCarousel | smooth scroll 220px |
| 회화 FAQ | 아코디언 토글 |

---

## 8. 이미지·에셋 (주요)

| 에셋 | 용도 |
|------|------|
| `logo.png` | GNB |
| `hero-bg.png`, `hero-title.png`, `hero-character.png` | 메인 히어로 레이어 |
| `destinations-heading.png` | 추천 여행지 제목 |
| `conversation-*.png` | 회화 카테고리 타일 |
| `public/*` | 여행지 카드·상세 이미지 |

---

## 9. UI 수용 기준 (체크리스트)

- [x] 레이어드 히어로 카드·진입·플로팅 애니메이션
- [x] GNB 게시판·동적 로그인 UI
- [x] 여행지 필터·그리드·카드 좋아요
- [x] 상세 뒤로가기·Footer·좋아요·캐러셀
- [x] 회화 2단계·6카테고리·타일 4:3
- [x] 로그인·프로필·활동 캐러셀·Q&A
- [x] 게시판 목록·글·댓글·좋아요·프로필 이미지
- [x] 푸터 한나연

---

## 10. 파일–UI 매핑

| UI 영역 | 소스 |
|---------|------|
| 히어로·애니메이션 | `app/page.tsx`, `globals.css` |
| GNB | `Navbar.tsx`, `NavIcons.tsx` |
| 그리드·필터 | `DestinationGrid.tsx`, `DestinationLikeButton.tsx` |
| 상세 | `destinations/[id]/page.tsx`, `DestinationActivityActions.tsx`, `DestinationImageCarousel.tsx` |
| 회화 | `ConversationList.tsx`, `ConversationCard.tsx`, `data/conversations.ts` |
| 프로필 | `profile/page.tsx`, `ActivityCarousel.tsx` |
| Q&A | `qna/page.tsx` |
| 게시판 | `board/page.tsx`, `BoardPostCard.tsx` |
| API | `app/api/**` |
| DB 스키마 | `prisma/schema.prisma` |

---

## 11. 변경 이력

| 버전 | 날짜 | 내용 |
|------|------|------|
| 1.0 | 2026-05-27 | 최초 As-Built |
| 1.1 | 2026-05-28 | 여행지·회화·GNB 반영 |
| 1.2 | 2026-06-01 | 히어로 레이어·인증·프로필·좋아요·게시판·Q&A·회화 UI·캐러셀·Footer·상세 UX 전면 반영 |

---

*UI·기능 변경 시 [PRD.md](./PRD.md)와 본 문서를 함께 갱신합니다.*
