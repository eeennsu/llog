# LLog

리그 오브 레전드 **전적검색 모바일 앱** (Expo + React Native + TypeScript).
Riot ID(`소환사명#태그`)로 한국(KR) 서버의 소환사 프로필 · 랭크 · 매치 히스토리 · 매치 상세를 조회합니다.

> 지역은 **한국(KR) 고정**입니다. (platform=`kr`, regional=`asia`)

## 구조

```
LLog/
  src/
    app/                     # Expo Router 화면
      index.tsx              # 검색 + 최근검색 + 즐겨찾기
      summoner/[riotId].tsx  # 프로필 + 랭크 + 숙련도 + 매치 히스토리(무한스크롤)
      match/[matchId].tsx    # 매치 상세 스코어보드
    api/                     # Riot API 클라이언트 / Riot 엔드포인트 / DDragon / 지역 상수
    hooks/                   # React Query 훅 (riot, useStaticData)
    components/              # UI 컴포넌트 (ui/ 프리미티브 포함)
    store/                   # Zustand (API 키/최근검색/즐겨찾기, AsyncStorage 영속)
    lib/                     # 포맷·도메인 유틸, 매치 뱃지, 네비게이션, QueryClient
    theme/                   # 디자인 토큰 (라이트/다크 팔레트, OS 설정에 따라 자동 전환)
    types/                   # Riot API 타입
    test/                    # 테스트용 매치 픽스처
  server/                    # 예전 Vercel 프록시 (지금은 쓰지 않음)
```

## 아키텍처 핵심

- **개인 빌드 전용이다.** 앱이 Riot API를 직접 호출하고, API 키는 앱 홈 화면에서 입력받아 기기(AsyncStorage)에 저장한다.
  개발용 키가 24시간마다 만료되어도 재빌드 없이 폰에서 키만 바꾸면 된다.
  키가 기기에 평문으로 남기 때문에 이 빌드를 다른 사람에게 배포하면 안 된다.
- **Riot ID 표준**: `account-v1`로 PUUID 해석 → `summoner-v4`/`league-v4`/`match-v5`/`champion-mastery-v4` 호출.
- **정적 데이터**: Data Dragon은 CORS 허용 + 키 불필요 → 앱에서 직접 호출(챔피언/아이템/룬/스펠/프로필 아이콘).
- **상태**: 서버 상태는 TanStack Query(캐싱/무한스크롤/재시도), 클라이언트 상태는 Zustand(+persist).

## 실행

```bash
npm install
npm run start                   # Expo Dev Server (a: Android / i: iOS)
```

앱을 처음 열면 홈 화면에 API 키 입력 카드가 나온다. [Riot Developer Portal](https://developer.riotgames.com)에서 발급한 키를 붙여넣는다.
웹(`w`)에서는 Riot API가 CORS를 막아서 전적을 조회할 수 없으니 Android 기기나 에뮬레이터로 실행한다.

## 릴리즈 APK 만들기

JDK 17 이상과 Android SDK가 필요하다.

```bash
# 폰을 USB로 연결했으면 빌드하고 바로 설치한다
npx expo run:android --variant release

# APK 파일만 만들 때
npx expo prebuild -p android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a   # PowerShell에서는 .\gradlew.bat
```

APK는 `android/app/build/outputs/apk/release/app-release.apk`에 생긴다. 이 파일을 폰으로 옮겨 설치한다.
`-PreactNativeArchitectures=arm64-v8a`는 요즘 폰이 쓰는 arm64용으로만 빌드해서 빌드 시간을 줄이는 옵션이다.

## 검증

```bash
npm run typecheck
npm run lint
npm test
```

앱에서는 API 키를 등록한 뒤 KR 계정 1건을 프로필 → 랭크 → 매치목록 → 매치상세 순으로 조회한다.
키 없음(401), 만료 키(403), 잘못된 Riot ID(404), rate limit(429)에서 에러 화면이 뜨는지도 확인한다.

## 디자인 원칙

기기의 라이트/다크 설정을 자동으로 따른다. 라이트는 쿨 그레이 바탕에 흰 시트를 올리고 골드로 강조하며, 다크는 매트 블랙 바탕에 앰버 골드로 강조한다.
테두리와 그림자 없이 바탕과 시트의 밝기 차이로 영역을 나누고, 시트 안의 항목은 얇은 구분선으로 가른다. 승/패를 나타내는 블루/레드는 전적 결과·데스·오류에만 쓴다.
간격은 8pt 그리드를 따르고, 모든 색/간격/타이포는 `src/theme` 토큰을 사용한다. 화면별 구성은 [DESIGN.md](DESIGN.md)에 적어 두었다.
