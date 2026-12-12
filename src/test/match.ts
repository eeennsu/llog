/** 테스트용 Riot 매치 픽스처. 테스트에 필요한 필드만 덮어쓴다 */

import { MatchDto, MatchInfoDto, ParticipantDto } from '@/types/riot';

export function makeParticipant(overrides: Partial<ParticipantDto> = {}): ParticipantDto {
  return {
    puuid: 'p0',
    championId: 1,
    championName: 'Annie',
    champLevel: 18,
    kills: 0,
    deaths: 0,
    assists: 0,
    totalMinionsKilled: 0,
    neutralMinionsKilled: 0,
    goldEarned: 0,
    totalDamageDealtToChampions: 0,
    visionScore: 0,
    win: true,
    teamId: 100,
    teamPosition: 'MIDDLE',
    summoner1Id: 4,
    summoner2Id: 14,
    item0: 0,
    item1: 0,
    item2: 0,
    item3: 0,
    item4: 0,
    item5: 0,
    item6: 0,
    doubleKills: 0,
    tripleKills: 0,
    quadraKills: 0,
    pentaKills: 0,
    perks: { statPerks: { defense: 0, flex: 0, offense: 0 }, styles: [] },
    ...overrides,
  };
}

export function makeMatch(
  participants: ParticipantDto[],
  info: Partial<MatchInfoDto> = {},
): MatchDto {
  return {
    metadata: { matchId: 'KR_1', participants: participants.map((p) => p.puuid) },
    info: {
      gameCreation: 0,
      gameStartTimestamp: 0,
      gameDuration: 1800,
      gameMode: 'CLASSIC',
      gameType: 'MATCHED_GAME',
      queueId: 420,
      gameVersion: '16.1.1',
      mapId: 11,
      participants,
      teams: [],
      ...info,
    },
  };
}
