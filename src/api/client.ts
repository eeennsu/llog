/**
 * Riot API 클라이언트 (직접 호출).
 *
 * 개인 빌드 전용이다. 남에게 배포하지 않으므로 프록시(server/)를 거치지 않고
 *   https://<hostKey>.api.riotgames.com/<riot path>
 * 로 바로 호출하고, 기기에 저장된 키를 X-Riot-Token 헤더로 넣는다.
 * 키는 앱 번들이 아니라 홈 화면에서 입력받아 AsyncStorage에 둔다 — 키가 만료돼도
 * 재빌드 없이 폰에서 교체할 수 있다.
 *
 * hostKey 예: 'kr' (platform) / 'asia' (regional)
 */

import { useAppStore } from '@/store/useAppStore';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** HTTP 상태코드를 사용자 친화 메시지로 변환 */
function messageForStatus(status: number, fallback: string): string {
  switch (status) {
    case 400:
      return '잘못된 요청입니다. 입력값을 확인해 주세요.';
    case 401:
    case 403:
      return 'Riot API 키가 만료되었거나 잘못되었습니다. 홈 화면에서 키를 다시 등록해 주세요.';
    case 404:
      return '해당 소환사 또는 데이터를 찾을 수 없습니다.';
    case 429:
      return '요청이 많아 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'Riot 서버에 일시적 오류가 발생했습니다.';
    default:
      return fallback || '알 수 없는 오류가 발생했습니다.';
  }
}

/** 다시 시도로 해결될 수 있는 실패인지 (연결 실패·rate limit·서버 오류) */
export function isRetryable(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  return error.status === 0 || error.status === 429 || error.status >= 500;
}

export type QueryParams = Record<string, string | number | undefined>;

function buildUrl(hostKey: string, path: string, query?: QueryParams): string {
  const cleanPath = path.replace(/^\//, '');
  const url = new URL(`https://${hostKey}.api.riotgames.com/${cleanPath}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function riotFetch<T>(
  hostKey: string,
  path: string,
  query?: QueryParams,
): Promise<T> {
  const apiKey = useAppStore.getState().apiKey;
  if (!apiKey) {
    // 401 로 던져야 queryClient 의 retry 정책이 재시도하지 않는다
    throw new ApiError(401, 'Riot API 키가 없습니다. 홈 화면에서 키를 등록해 주세요.');
  }

  const url = buildUrl(hostKey, path, query);

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Riot-Token': apiKey },
    });
  } catch {
    throw new ApiError(
      0,
      'Riot 서버에 연결할 수 없습니다. 네트워크를 확인하고 다시 시도해 주세요.',
    );
  }

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body?.status?.message ?? body?.message ?? '';
    } catch {
      // ignore parse error
    }
    throw new ApiError(res.status, messageForStatus(res.status, detail));
  }

  return (await res.json()) as T;
}
