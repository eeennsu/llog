/**
 * 디자인 토큰 — 단일 진실 소스.
 *
 * C 레이아웃(인셋 그룹 시트) + OS 라이트/다크 자동 전환:
 *  - 라이트(C): 쿨 그레이 바탕(#F2F3F5) + 테두리·그림자 없는 흰색 그룹 시트(#FFFFFF) + 차콜 주 조작(#181A1F) + 골드 강조(#8A5907)
 *  - 다크(B): 매트 블랙 바탕(#0B0B0C) + 평면 그룹 시트(#141417) + 앰버 골드 주 조작·강조(#E5A93C)
 *  - 승/패(블루/레드)는 전적 결과·데스·오류에만 쓴다. 좌측 3px 색 띠와 틴트 카드 전체 채움은 쓰지 않는다.
 *  - 모든 대비는 WCAG AA(4.5:1) 이상으로 맞춘다.
 */

import { useColorScheme } from 'react-native';

export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  // 표면 단차
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceSunken: string;
  hover: string;

  // 구분선 (그룹 시트 내부 인셋 디바이더용)
  border: string;
  borderStrong: string;

  // 텍스트 위계
  text: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  onPrimary: string;

  // 주 조작색 (활성 탭, 검색 버튼, 재시도 버튼, 포커스)
  primary: string;
  primaryDim: string;
  primarySurface: string;
  primaryBorder: string;

  // 핵심 강조 (MVP·즐겨찾기 별·스코어보드 본인 행)
  highlight: string;
  highlightSurface: string;

  // 시맨틱 (승/패·오류·상태)
  win: string;
  winSurface: string;
  loss: string;
  lossSurface: string;
  danger: string;
  success: string;

  // 중립 칩·배지 바탕
  chipBg: string;
  transparent: string;
};

export const lightColors: ThemeColors = {
  bg: '#F2F3F5',
  surface: '#FFFFFF',
  surfaceElevated: '#F7F8FA',
  surfaceSunken: '#EBEDF0',
  hover: '#E6E8EC',

  border: '#E6E8EC',
  borderStrong: '#CFD4DC',

  text: '#15171A',
  textSecondary: '#4F555E',
  textMuted: '#626872',
  textDisabled: '#7A818C',
  onPrimary: '#FFFFFF',

  primary: '#181A1F',
  primaryDim: '#343841',
  primarySurface: '#E6E8EC',
  primaryBorder: '#181A1F',

  highlight: '#8A5907',
  highlightSurface: '#F9F0DC',

  win: '#1D56B8',
  winSurface: '#EAF1FC',
  loss: '#BD2C33',
  lossSurface: '#FCECEE',
  danger: '#BD2C33',
  success: '#16794B',

  chipBg: '#F0F1F4',
  transparent: 'transparent',
};

export const darkColors: ThemeColors = {
  bg: '#0B0B0C',
  surface: '#141417',
  surfaceElevated: '#1C1C21',
  surfaceSunken: '#1C1C21',
  hover: '#24242A',

  border: '#232328',
  borderStrong: '#38383F',

  text: '#F0F0EC',
  textSecondary: '#AEAEA7',
  textMuted: '#8B8B84',
  textDisabled: '#70706A',
  onPrimary: '#141008',

  primary: '#E5A93C',
  primaryDim: '#B9862B',
  primarySurface: 'rgba(229, 169, 60, 0.14)',
  primaryBorder: '#E5A93C',

  highlight: '#E5A93C',
  highlightSurface: 'rgba(229, 169, 60, 0.14)',

  win: '#5A9BF7',
  winSurface: 'rgba(90, 155, 247, 0.14)',
  loss: '#EE6860',
  lossSurface: 'rgba(238, 104, 96, 0.14)',
  danger: '#EE6860',
  success: '#4CC38A',

  chipBg: '#222227',
  transparent: 'transparent',
};

/** 8pt 그리드 (보조로 2·4 허용) */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** 모서리 — C 레이아웃 그룹 시트 기준 */
export const radii = {
  none: 0,
  sm: 6, // 승/패 스탬프, 아이템, 마이크로 뱃지
  md: 10, // 아이콘, 버튼, 입력창
  lg: 16, // 그룹 시트, 홈 검색·즐겨찾기 카드
  pill: 999, // 메인 뷰 탭 캡슐
} as const;

export const borderWidths = {
  hairline: 1,
} as const;

/** 타이포 스케일 — 수치와 라벨의 굵기·크기 대비를 분명히 둔다 */
export const typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.8 },
  h1: { fontSize: 24, lineHeight: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '800' as const, letterSpacing: -0.3 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodyStrong: { fontSize: 14, lineHeight: 20, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  micro: { fontSize: 11, lineHeight: 14, fontWeight: '600' as const },
} as const;

export type TypographyVariant = keyof typeof typography;

/** 터치 영역 최소 크기 (Material 48dp) */
export const touchTarget = 48;

export function getColors(scheme: ColorScheme): ThemeColors {
  return scheme === 'dark' ? darkColors : lightColors;
}

/** OS 테마에 맞춘 현재 팔레트와 토큰 */
export function useTheme() {
  const raw = useColorScheme();
  const scheme: ColorScheme = raw === 'dark' ? 'dark' : 'light';
  const colors = getColors(scheme);
  return {
    scheme,
    isDark: scheme === 'dark',
    colors,
    spacing,
    radii,
    typography,
    touchTarget,
  };
}

/** 6자리 hex 색에 투명도를 얹어 옅은 틴트 바탕을 만든다 (티어 모노그램 등) */
export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 승/패에 따른 시맨틱 색 묶음. 다시하기(remake)는 승패가 아니므로 중립 */
export function outcomeColors(win: boolean, remake: boolean, c: ThemeColors) {
  if (remake) {
    return { main: c.textMuted, surface: c.chipBg };
  }
  return win
    ? { main: c.win, surface: c.winSurface }
    : { main: c.loss, surface: c.lossSurface };
}
