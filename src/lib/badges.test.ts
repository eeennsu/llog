import { describe, expect, it } from '@jest/globals';

import { computeMatchBadges } from '@/lib/badges';
import { makeMatch, makeParticipant } from '@/test/match';
import { MatchInfoDto, ParticipantDto } from '@/types/riot';

function badgeKeys(participants: ParticipantDto[], info: Partial<MatchInfoDto> = {}) {
  const result = computeMatchBadges(makeMatch(participants, info));
  return Object.fromEntries(
    Object.entries(result).map(([puuid, badges]) => [puuid, badges.map((b) => b.key)]),
  );
}

const lobby = () => [
  makeParticipant({ puuid: 'a', teamId: 100, win: true, kills: 10, deaths: 1, assists: 5, totalDamageDealtToChampions: 30_000 }),
  makeParticipant({ puuid: 'b', teamId: 100, win: true, kills: 1, deaths: 5, assists: 2, totalDamageDealtToChampions: 5_000 }),
  makeParticipant({ puuid: 'c', teamId: 200, win: false, kills: 5, deaths: 3, assists: 1, totalDamageDealtToChampions: 20_000 }),
  makeParticipant({ puuid: 'd', teamId: 200, win: false, kills: 0, deaths: 8, assists: 1, totalDamageDealtToChampions: 3_000 }),
];

describe('computeMatchBadges', () => {
  it('승리팀 최고점에 MVP, 패배팀 최고점에 ACE, 1등 지표에 해당 뱃지를 준다', () => {
    expect(badgeKeys(lobby())).toEqual({
      a: ['mvp', 'damage', 'kills'],
      b: [],
      c: ['ace'],
      d: [],
    });
  });

  it('다시하기(5분 미만)에는 아무 뱃지도 주지 않는다', () => {
    expect(badgeKeys(lobby(), { gameDuration: 299 })).toEqual({ a: [], b: [], c: [], d: [] });
  });

  it('1등 동점이면 모두 받고, 최고값이 0이면 아무도 받지 않는다', () => {
    const [a, b, c, d] = lobby();
    const keys = badgeKeys([{ ...a, goldEarned: 12_000 }, { ...b, goldEarned: 12_000 }, c, d]);
    expect(keys.a).toContain('gold');
    expect(keys.b).toContain('gold');
    // visionScore 는 전원 0
    expect(Object.values(keys).flat()).not.toContain('vision');
  });

  it('멀티킬은 가장 높은 것 하나만, 불사는 15분 이상 게임에서만 준다', () => {
    const [a, b, c, d] = lobby();
    const players = [{ ...a, deaths: 0, quadraKills: 1, pentaKills: 1 }, b, c, d];
    expect(badgeKeys(players).a).toEqual(['mvp', 'penta', 'deathless', 'damage', 'kills']);
    expect(badgeKeys(players, { gameDuration: 600 }).a).not.toContain('deathless');
  });

  it('시야왕은 소환사의 협곡에서만, CS왕은 분당 CS 3 이상인 모드에서만 준다', () => {
    const [a, b, c, d] = lobby();
    const players = [{ ...a, visionScore: 40, totalMinionsKilled: 240 }, b, c, d];
    expect(badgeKeys(players).a).toEqual(expect.arrayContaining(['vision', 'cs']));
    expect(badgeKeys(players, { mapId: 12 }).a).not.toContain('vision');
    expect(badgeKeys([{ ...a, totalMinionsKilled: 60 }, b, c, d]).a).not.toContain('cs');
  });
});
