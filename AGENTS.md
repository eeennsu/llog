# LLog

## 프로젝트

LLog — 리그 오브 레전드 전적검색 모바일 앱 (Expo + React Native + TypeScript, Expo Router).
Riot ID(`gameName#tagLine`)로 소환사 프로필·랭크·숙련도·매치 히스토리·매치 상세를 조회한다. **지역은 KR 고정**(지역 선택 기능 없음).
**개인 빌드 전용**이다. 릴리즈 APK를 내 폰에만 깔고 남에게 배포하지 않는다.

- 루트: Expo 앱 (`src/`)
- `server/`: 예전 Vercel 프록시. 지금은 쓰지 않고, 프록시 경유로 되돌릴 때를 위해 남겨 둔다. 별도 `package.json`·`tsconfig`이고 루트 `tsconfig.json`·`eslint.config.js`에서 제외된다.

## 명령어

```bash
npm install
npm run start                     # Expo dev server (a / i / w). API 키는 앱 홈 화면에서 입력
npm run typecheck                 # tsc --noEmit
npm run lint                      # expo lint (eslint-config-expo)
npm test                          # jest-expo, src/**/*.test.ts
npm install --no-save sharp       # 아래 스크립트만 쓰는 패키지라 package.json에 없다
node scripts/generate-brand-assets.js   # 아이콘/스플래시 재생성
```

검증은 `typecheck`·`lint`·`test` 통과다. 화면이나 요청 경로(키 저장·재시도 포함)를 바꿨을 때만 기기 검증을 더한다: 앱을 띄워 홈에서 API 키를 등록하고 KR 계정 1건을 프로필 → 랭크 → 매치목록 → 매치상세 순으로 조회하고, 에러 케이스(키 없음 401 / 만료 키 403 / 잘못된 Riot ID 404 / rate limit 429)에서 에러 뷰가 뜨는지 확인한다.
Expo web에서는 Riot API가 CORS를 막아 조회가 실패한다. 동작 확인은 Android 기기나 에뮬레이터로 한다.

### 릴리즈 APK

JDK 17 이상과 Android SDK가 필요하다. `android/`는 `expo prebuild`가 만드는 생성물이라 gitignore 되어 있다.

```bash
npx expo run:android --variant release   # 연결된 기기에 빌드·설치

# APK 파일만 만들 때 (폰은 arm64라 ABI를 하나로 줄여 빌드 시간을 줄인다)
npx expo prebuild -p android
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a   # PowerShell은 .\gradlew.bat
# 결과: android/app/build/outputs/apk/release/app-release.apk
```

`npx expo run:android`와 `npx expo prebuild`는 `package.json`의 `android`·`ios` 스크립트를 `expo run:*`로 바꾼다. 돌린 뒤에는 `expo start --android`·`expo start --ios`로 되돌린다.

릴리즈 빌드는 prebuild 템플릿대로 디버그 키스토어로 서명된다. 개인 설치용이라 그대로 둔다. 키스토어가 바뀌면 기존 앱을 지우고 다시 깔아야 한다.

## 아키텍처

### 요청 경로: 앱 → Riot (직접 호출)
- 모든 Riot 호출은 `src/api/client.ts`의 `riotFetch(hostKey, path, query)`를 거쳐 `https://<hostKey>.api.riotgames.com/<riot path>`로 간다.
- **API 키는 빌드에 넣지 않는다.** 홈 화면의 `ApiKeyCard`에서 입력받아 Zustand persist(AsyncStorage)에 저장하고, `riotFetch`가 `useAppStore.getState().apiKey`를 `X-Riot-Token` 헤더에 넣는다. 개발 키는 24시간마다 만료되므로 재빌드 없이 폰에서 키만 교체하는 구조다. 키가 기기에 평문으로 남아서 빌드를 남에게 주면 안 된다.
- 키가 없으면 `riotFetch`가 요청 없이 `ApiError(401)`을 던진다. 401이라 재시도되지 않는다.
- 프록시 경유로 되돌릴 때는 `server/README.md`를 따르고, 키를 다시 서버 환경변수로 옮긴다.
- `hostKey` 라우팅은 `src/api/regions.ts` 상수로 고정: `PLATFORM='kr'`(summoner/league/mastery), `REGIONAL='asia'`(match-v5), `ACCOUNT_REGIONAL='asia'`(account-v1).
- Riot ID 흐름: `account-v1`로 PUUID 해석 → 이후 모든 호출은 PUUID 기반(`src/api/riot.ts`).
- `riotFetch`는 실패 시 `ApiError(status, 한글 메시지)`를 던진다(status 0 = Riot 연결 실패). `src/lib/queryClient.ts`의 retry 정책이 이 status를 보고 429/5xx만 1회 재시도, 4xx는 재시도 안 함.

### 정적 데이터
Data Dragon(`src/api/ddragon.ts`)은 CORS 허용·키 불필요라 **앱에서 직접 호출**한다(`ko_KR`). 최신 버전 조회 후 챔피언/스펠/룬 룩업 맵을 한 번 만들어 `useStaticData()`로 공유한다. 챔피언 맵 키는 숫자 `key`(Riot API의 championId), 이미지 파일명은 `id`.

### 상태
- 서버 상태: TanStack Query. 쿼리 키는 `src/hooks/riot.ts`의 `qk` 팩토리를 쓴다 — `useMatchDetails`(`useQueries`)와 `MatchRow`의 `useMatch`가 `qk.match(id)`로 캐시를 공유하므로 키 형식을 어긋나게 만들면 중복 fetch가 생긴다. 매치 상세는 불변이라 `staleTime: Infinity`. 매치 목록은 `useInfiniteQuery`.
- 클라이언트 상태: Zustand + persist(AsyncStorage) — `src/store/useAppStore.ts` (Riot API 키·최근검색·즐겨찾기, 소환사 키는 `summonerKey()` 소문자 정규화).

### 라우팅 (`src/app/`, typedRoutes)
- `index.tsx` 검색 / `summoner/[riotId].tsx` (param은 `"gameName#tagLine"` 문자열) / `match/[matchId].tsx` (`puuid` 쿼리 param으로 기준 플레이어 전달).
- 화면 이동은 `src/lib/nav.ts`의 `goToSummoner` / `goToMatch`를 쓴다.
- `app.json`에서 React Compiler가 켜져 있다. 렌더 중 `Date.now()` 같은 비순수 호출은 lint(`react-hooks/purity`)가 막으므로 `useState(() => Date.now())`로 고정한다.

### 도메인 유틸
`src/lib/lol.ts`(큐 이름, KDA/CS 포맷 등), `src/lib/stats.ts`(챔피언별 집계, 큐 카테고리 필터), `src/lib/badges.ts`(매치 뱃지) — 모두 순수 함수. Riot DTO 타입은 `src/types/riot.ts`.

### 테스트
테스트는 대상 옆에 `*.test.ts`로 두고, 매치 픽스처는 `src/test/match.ts`의 `makeParticipant`·`makeMatch`를 쓴다. `describe`·`it`·`expect`·`jest`는 `@jest/globals`에서 import한다(전역 jest 타입은 설치하지 않았다). 스토어를 거치는 코드는 AsyncStorage를 `@react-native-async-storage/async-storage/jest/async-storage-mock`으로 mock한다.

## 디자인 규칙

OS 자동 라이트/다크 전환(`userInterfaceStyle: automatic`). 모든 색·간격·타이포·라운드는 `src/theme` 토큰(`useTheme()`)을 쓴다(하드코딩 금지). 색의 예외는 티어 색 하나로, `src/lib/lol.ts`의 `tierColor()`에 둔다.
화면을 만들거나 고칠 때는 `DESIGN.md`에서 토큰의 용도와 화면별 구성을 확인한다. 토큰 값의 정본은 `src/theme/index.ts`다.
레이아웃은 테두리·그림자 없는 인셋 그룹 시트 + 8pt 그리드 + 내부 헤어라인 디바이더 기준이다. 라이트는 쿨 그레이 바탕·흰 시트·차콜 주 조작·골드 강조, 다크는 매트 블랙 바탕·평면 시트·앰버 골드 주 조작/강조다. 승/패 블루/레드는 전적 결과(스탬프·승패 바·스코어보드 팀 색)·데스·오류에만 쓴다. 좌측 3px 색 띠, 틴트 카드 전체 채움, 테두리 알약 배지 나열, 과한 그라데이션/네온 글로우/드롭섀도/이모지를 쓰지 않는다.
공용 프리미티브는 `src/components/ui/` (`Text`, `Card`, `Divider`, `Pill`, `Sprite`, `States`)를 먼저 재사용한다.

## 주의

- 경로 alias(`@/*`)를 바꿀 때는 `tsconfig.json`의 `paths`와 `package.json`의 jest `moduleNameMapper`를 함께 고친다.
- 사용자 대상 문자열·주석은 한국어.
