import { describe, expect, it } from '@jest/globals';

import { aggregateChampionStats, matchInCategory } from '@/lib/stats';
import { makeMatch, makeParticipant } from '@/test/match';
import { ParticipantDto } from '@/types/riot';

const ME = 'me';

function game(me: Partial<ParticipantDto>, gameDuration = 1800) {
  return makeMatch(
    [makeParticipant({ puuid: ME, ...me }), makeParticipant({ puuid: 'other', championName: 'Zed' })],
    { gameDuration },
  );
}

describe('matchInCategory', () => {
  it('큐 ID를 카테고리에 맞게 거른다', () => {
    expect(matchInCategory(420, 'solo')).toBe(true);
    expect(matchInCategory(440, 'solo')).toBe(false);
    expect(matchInCategory(430, 'normal')).toBe(true);
    expect(matchInCategory(450, 'aram')).toBe(true);
    expect(matchInCategory(9999, 'all')).toBe(true);
  });
});

describe('aggregateChampionStats', () => {
  it('내 챔피언별로 합산하고 게임 수, 승률 순으로 정렬한다', () => {
    const stats = aggregateChampionStats(
      [
        game({ championName: 'Ahri', win: true, kills: 10, deaths: 2, assists: 4, totalMinionsKilled: 200 }),
        game({ championName: 'Ahri', win: false, kills: 2, deaths: 6, assists: 8, totalMinionsKilled: 150, neutralMinionsKilled: 10 }),
        game({ championName: 'Annie', win: false }),
        game({ championName: 'Lux', win: true }),
      ],
      ME,
    );

    expect(stats.map((s) => s.championName)).toEqual(['Ahri', 'Lux', 'Annie']);
    expect(stats[0]).toMatchObject({
      games: 2,
      wins: 1,
      losses: 1,
      winRate: 50,
      kills: 12,
      deaths: 8,
      assists: 12,
      kdaRatio: 3,
      csAvg: 180,
    });
  });

  it('다시하기(5분 미만)와 내가 없는 매치는 집계하지 않는다', () => {
    const stats = aggregateChampionStats(
      [game({ championName: 'Ahri' }, 299), makeMatch([makeParticipant({ puuid: 'other' })])],
      ME,
    );
    expect(stats).toEqual([]);
  });
});
