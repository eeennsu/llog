---
name: LLog
description: 게임 직후 펼쳐보는 KR 전적 장부 — C 레이아웃(인셋 그룹 시트) + OS 라이트/다크 자동 전환
modes:
  light:
    bg: "#F2F3F5"
    surface: "#FFFFFF"
    surfaceElevated: "#F7F8FA"
    surfaceSunken: "#EBEDF0"
    hover: "#E6E8EC"
    border: "#E6E8EC"
    borderStrong: "#CFD4DC"
    text: "#15171A"
    textSecondary: "#4F555E"
    textMuted: "#626872"
    textDisabled: "#7A818C"
    primary: "#181A1F"
    onPrimary: "#FFFFFF"
    highlight: "#8A5907"
    highlightSurface: "#F9F0DC"
    win: "#1D56B8"
    winSurface: "#EAF1FC"
    loss: "#BD2C33"
    lossSurface: "#FCECEE"
    success: "#16794B"
    chipBg: "#F0F1F4"
  dark:
    bg: "#0B0B0C"
    surface: "#141417"
    surfaceElevated: "#1C1C21"
    surfaceSunken: "#1C1C21"
    hover: "#24242A"
    border: "#232328"
    borderStrong: "#38383F"
    text: "#F0F0EC"
    textSecondary: "#AEAEA7"
    textMuted: "#8B8B84"
    textDisabled: "#70706A"
    primary: "#E5A93C"
    onPrimary: "#141008"
    highlight: "#E5A93C"
    highlightSurface: "rgba(229, 169, 60, 0.14)"
    win: "#5A9BF7"
    winSurface: "rgba(90, 155, 247, 0.14)"
    loss: "#EE6860"
    lossSurface: "rgba(238, 104, 96, 0.14)"
    success: "#4CC38A"
    chipBg: "#222227"
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  pill: "999px"
spacing:
  xxs: "2px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  xxl: "24px"
  xxxl: "32px"
  huge: "48px"
---

# Design System: LLog

## Overview

2026-12-20 베이스 재디자인(design-flow `전체`)으로 다크 슬레이트·시안 카드 구조를 걷어 내고, **C 레이아웃(인셋 그룹 시트)**과 **OS 라이트/다크 자동 전환**(라이트: C 팔레트 / 다크: B 매트 블랙·앰버 팔레트)으로 전면 교체했다. 정본 토큰은 `src/theme/index.ts`다.

**핵심 원칙**
- OS 설정(`useColorScheme()`)을 자동으로 따른다(`app.json` `userInterfaceStyle: "automatic"`).
- 그림자와 외곽 테두리 대신 바탕과 시트의 표면 단차(`bg` ↔ `surface` ↔ `surfaceSunken`)와 내부 인셋 헤어라인 디바이더로 영역을 가른다.
- 모든 텍스트·상태 조합의 명도 대비는 WCAG AA(4.5:1) 이상이다.
- 거부 대상: 좌측 3px 색 띠, 틴트 카드 전체 채움, 테두리 알약 배지 나열, 과한 그라데이션·네온 글로우·드롭섀도·이모지.

## Colors

### 라이트 (C · Grouped Utility)
- 바탕 `#F2F3F5`, 그룹 시트 `#FFFFFF`, 입력·스켈레톤 `#EBEDF0`, 구분선 `#E6E8EC`.
- 주 조작색(`primary`)은 차콜 `#181A1F`(활성 탭 캡슐, 전적 검색 버튼, 재시도 버튼, 포커스 링).
- 핵심 강조(`highlight`)는 골드 `#8A5907`(MVP 태그, 즐겨찾기 별, 스코어보드 본인 행).

### 다크 (B · Match Terminal)
- 바탕 `#0B0B0C`, 평면 그룹 시트 `#141417`, 입력·스켈레톤 `#1C1C21`, 구분선 `#232328`.
- 주 조작색·핵심 강조(`primary`/`highlight`)는 앰버 골드 `#E5A93C`(`onPrimary: #141008`).

### 시맨틱
- `win` / `winSurface`: 승리 스탬프, 승리 라벨, 승패 바.
- `loss` / `lossSurface`: 패배 스탬프, KDA 데스 수치, 오류 아이콘·문구.
- 다시하기(`remake`): `outcomeColors(win, true, colors)`가 중립(`textMuted` / `chipBg`)을 돌려준다.
- 티어 색은 `src/lib/lol.ts` `tierColor()`를 솔로 랭크 모노그램(`44×44`, `tierMonogram()`) 틴트·텍스트에만 쓴다.

## Typography

시스템 폰트(Android Roboto, iOS SF Pro) + `tabular` prop으로 고정폭 숫자를 켠다.

- `display` (30/36, 800): 홈 워드마크 `LLog`, 매치 상세 히어로 KDA(26px 오버라이드).
- `h1` (24/30, 800): 소환사 이름.
- `h2` (20/26, 800): 랭크 티어(18px), 최근 폼 승/패 수치, 매치 행 KDA(18px).
- `title` (16/22, 700): 카드 제목, 빈 상태 제목.
- `body` (14/20, 400) / `bodyStrong` (14/20, 700): 본문, 버튼 라벨, 챔피언 통계 수치.
- `caption` (12/16, 500): 메타 정보, 큐 필터, 설명.
- `micro` (11/14, 600): 마이크로 라벨, 스탬프, 승률 보조 값.

## Layout & Shapes

- 8pt 그리드(보조 2·4). 화면 좌우 거터 `lg`(16). 터치 영역 최소 48dp(`touchTarget`).
- `radii.lg`(16): 그룹 시트, 홈 검색·즐겨찾기 카드, 하단 API 키 행.
- `radii.md`(10): 프로필 아바타, 챔피언 아이콘, 입력창, 버튼.
- `radii.sm`(6): 승/패 스탬프, 아이템, 마이크로 태그.
- `radii.pill`(999): 메인 뷰 전환 캡슐(`전적` / `챔피언 통계`), API 키 활성 상태 칩.

## Screens & Signature Components

- **홈 (`src/app/index.tsx`)**: 워드마크 + API 키 활성 칩(등록 시) → 검색 히어로 카드(`SearchBar` + `전적 검색` 버튼) → 즐겨찾기 2열 카드 → 최근 검색 통합 그룹 시트(`전체 삭제` 포함) → 하단 `ApiKeyCard`.
- **소환사 (`src/app/summoner/[riotId].tsx`)**: `ProfileHeader`(`KR 서버`) → 통합 랭크·최근 폼 시트(`RankOverview`: 솔로 티어 모노그램 중심 + 자유 우측 축소 + `RecentSummary` 승패 바·주 챔피언 3) → 캡슐형 `SegmentedToggle` → 가벼운 `QueueFilter` → 통합 매치 목록 시트(`FlatList` 가상화 유지, `position` prop으로 첫/중간/끝 모서리와 인셋 구분선 처리) 또는 `ChampionStatsView` + `MasteryStrip`.
- **매치 상세 (`src/app/match/[matchId].tsx`)**: 결과·큰 KDA·한 줄 뱃지 요약 시트 → 팀별 스코어보드 시트(`TeamScoreboard`, 본인 행은 `highlightSurface`, 데미지 바는 팀 색/본인 `highlight`).
- **뱃지 (`BadgeList`)**: 핵심 뱃지 1개만 테두리 없는 마이크로 태그로 세우고 나머지는 middot 텍스트로 이어 붙인다.
- **매치 행 (`MatchRow`)**: 좌측 끝 3px 띠 대신 독립된 `24×44` 승/패/무 스탬프 + 챔피언(44) + 큐·시간·게임 시간 + 18px KDA + 우측 핵심 뱃지 + 하단 스펠/핵심룬·아이템·CS.
