import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { ApiError, isRetryable, riotFetch } from '@/api/client';
import { useAppStore } from '@/store/useAppStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const fetchMock = jest.fn<typeof fetch>();
Object.assign(global, { fetch: fetchMock });

function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

beforeEach(() => {
  fetchMock.mockReset();
  useAppStore.setState({ apiKey: 'RGAPI-test' });
});

describe('riotFetch', () => {
  it('키가 없으면 요청하지 않고 재시도하지 않는 401을 던진다', async () => {
    useAppStore.setState({ apiKey: '' });
    const error = await riotFetch('kr', '/lol/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(401);
    expect(isRetryable(error)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('Riot 호스트로 직접 요청하고 키를 X-Riot-Token 헤더에 넣는다', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, ['KR_1']));

    const ids = await riotFetch<string[]>('asia', '/lol/match/v5/matches/by-puuid/abc/ids', {
      start: 0,
      count: 10,
      queue: undefined,
    });

    expect(ids).toEqual(['KR_1']);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://asia.api.riotgames.com/lol/match/v5/matches/by-puuid/abc/ids?start=0&count=10');
    expect(init?.headers).toMatchObject({ 'X-Riot-Token': 'RGAPI-test' });
  });

  it('HTTP 실패를 status와 한국어 메시지가 담긴 ApiError로 바꾼다', async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { status: { message: 'Data not found' } }));
    await expect(riotFetch('kr', '/x')).rejects.toMatchObject({
      status: 404,
      message: '해당 소환사 또는 데이터를 찾을 수 없습니다.',
    });
  });

  it('네트워크 실패는 status 0으로 던지고 재시도 대상이다', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const error = await riotFetch('kr', '/x').catch((e: unknown) => e);
    expect((error as ApiError).status).toBe(0);
    expect(isRetryable(error)).toBe(true);
  });
});

describe('isRetryable', () => {
  it('429와 5xx만 재시도한다', () => {
    expect(isRetryable(new ApiError(429, ''))).toBe(true);
    expect(isRetryable(new ApiError(503, ''))).toBe(true);
    expect(isRetryable(new ApiError(403, ''))).toBe(false);
    expect(isRetryable(new ApiError(404, ''))).toBe(false);
  });
});
