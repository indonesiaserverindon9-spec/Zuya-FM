import { createMarketPool, generateClubSquad, LEAGUES } from '../data/leaguesAndClubs';
import {
  CareerState,
  ClubTemplate,
  Fixture,
  Formation,
  LeagueTemplate,
  MatchEvent,
  Mentality,
  Player,
  Position,
  StandingRow,
} from '../types/game';

export interface FormationSlot {
  index: number;
  label: string;
  position: Position;
  x: number; // 0-100 percentage left-to-right
  y: number; // 0-100 percentage top-to-bottom (top = attacking goal, bottom = GK)
}

export const FORMATION_SLOTS: Record<Formation, FormationSlot[]> = {
  '4-3-3': [
    { index: 0, label: 'GK', position: 'GK', x: 50, y: 89 },
    { index: 1, label: 'LB', position: 'DEF', x: 16, y: 71 },
    { index: 2, label: 'CB', position: 'DEF', x: 38, y: 74 },
    { index: 3, label: 'CB', position: 'DEF', x: 62, y: 74 },
    { index: 4, label: 'RB', position: 'DEF', x: 84, y: 71 },
    { index: 5, label: 'CM', position: 'MID', x: 26, y: 49 },
    { index: 6, label: 'CDM', position: 'MID', x: 50, y: 55 },
    { index: 7, label: 'CM', position: 'MID', x: 74, y: 49 },
    { index: 8, label: 'LW', position: 'FWD', x: 20, y: 23 },
    { index: 9, label: 'ST', position: 'FWD', x: 50, y: 16 },
    { index: 10, label: 'RW', position: 'FWD', x: 80, y: 23 },
  ],
  '4-4-2': [
    { index: 0, label: 'GK', position: 'GK', x: 50, y: 89 },
    { index: 1, label: 'LB', position: 'DEF', x: 16, y: 71 },
    { index: 2, label: 'CB', position: 'DEF', x: 38, y: 74 },
    { index: 3, label: 'CB', position: 'DEF', x: 62, y: 74 },
    { index: 4, label: 'RB', position: 'DEF', x: 84, y: 71 },
    { index: 5, label: 'LM', position: 'MID', x: 16, y: 47 },
    { index: 6, label: 'CM', position: 'MID', x: 39, y: 50 },
    { index: 7, label: 'CM', position: 'MID', x: 61, y: 50 },
    { index: 8, label: 'RM', position: 'MID', x: 84, y: 47 },
    { index: 9, label: 'ST', position: 'FWD', x: 36, y: 19 },
    { index: 10, label: 'ST', position: 'FWD', x: 64, y: 19 },
  ],
  '3-5-2': [
    { index: 0, label: 'GK', position: 'GK', x: 50, y: 89 },
    { index: 1, label: 'CB', position: 'DEF', x: 25, y: 73 },
    { index: 2, label: 'CB', position: 'DEF', x: 50, y: 75 },
    { index: 3, label: 'CB', position: 'DEF', x: 75, y: 73 },
    { index: 4, label: 'LWB', position: 'MID', x: 14, y: 48 },
    { index: 5, label: 'CM', position: 'MID', x: 36, y: 52 },
    { index: 6, label: 'CAM', position: 'MID', x: 50, y: 38 },
    { index: 7, label: 'CM', position: 'MID', x: 64, y: 52 },
    { index: 8, label: 'RWB', position: 'MID', x: 86, y: 48 },
    { index: 9, label: 'ST', position: 'FWD', x: 36, y: 18 },
    { index: 10, label: 'ST', position: 'FWD', x: 64, y: 18 },
  ],
  '4-2-3-1': [
    { index: 0, label: 'GK', position: 'GK', x: 50, y: 89 },
    { index: 1, label: 'LB', position: 'DEF', x: 16, y: 72 },
    { index: 2, label: 'CB', position: 'DEF', x: 38, y: 75 },
    { index: 3, label: 'CB', position: 'DEF', x: 62, y: 75 },
    { index: 4, label: 'RB', position: 'DEF', x: 84, y: 72 },
    { index: 5, label: 'CDM', position: 'MID', x: 36, y: 55 },
    { index: 6, label: 'CDM', position: 'MID', x: 64, y: 55 },
    { index: 7, label: 'LAM', position: 'MID', x: 20, y: 34 },
    { index: 8, label: 'CAM', position: 'MID', x: 50, y: 34 },
    { index: 9, label: 'RAM', position: 'MID', x: 80, y: 34 },
    { index: 10, label: 'ST', position: 'FWD', x: 50, y: 16 },
  ],
  '5-3-2': [
    { index: 0, label: 'GK', position: 'GK', x: 50, y: 89 },
    { index: 1, label: 'LWB', position: 'DEF', x: 13, y: 68 },
    { index: 2, label: 'CB', position: 'DEF', x: 31, y: 74 },
    { index: 3, label: 'CB', position: 'DEF', x: 50, y: 76 },
    { index: 4, label: 'CB', position: 'DEF', x: 69, y: 74 },
    { index: 5, label: 'RWB', position: 'DEF', x: 87, y: 68 },
    { index: 6, label: 'CM', position: 'MID', x: 29, y: 49 },
    { index: 7, label: 'CM', position: 'MID', x: 50, y: 51 },
    { index: 8, label: 'CM', position: 'MID', x: 71, y: 49 },
    { index: 9, label: 'ST', position: 'FWD', x: 37, y: 20 },
    { index: 10, label: 'ST', position: 'FWD', x: 63, y: 20 },
  ],
};

export function formatEuro(amount: number, infinite = false): string {
  if (infinite) return '€ ∞';
  const abs = Math.abs(amount);
  const prefix = amount < 0 ? '-€' : '€';
  if (abs >= 1_000_000_000) {
    return `${prefix}${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${prefix}${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${prefix}${(abs / 1_000).toFixed(0)}K`;
  }
  return `${prefix}${abs.toLocaleString('en-US')}`;
}

export function formatEuroFull(amount: number, infinite = false): string {
  if (infinite) return '€ ∞ (Unlimited)';
  return `€${Math.round(amount).toLocaleString('en-US')}`;
}

export function getStadiumCapacity(baseCapacity: number, stadiumLevel: number): number {
  return Math.round(baseCapacity + (stadiumLevel - 1) * 9500);
}

export function getFacilityUpgradeCost(currentLevel: number, baseCost = 8500000): number {
  return Math.round(baseCost * Math.pow(1.42, currentLevel - 1));
}

export function pickStartersForFormation(squad: Player[], formation: Formation): {
  starterIds: string[];
  benchIds: string[];
} {
  const slots = FORMATION_SLOTS[formation];
  const remaining = [...squad].sort((a, b) => b.ovr - a.ovr);
  const starterIds: string[] = [];

  for (const slot of slots) {
    const exactIndex = remaining.findIndex((p) => p.position === slot.position);
    if (exactIndex !== -1) {
      starterIds.push(remaining[exactIndex].id);
      remaining.splice(exactIndex, 1);
    } else if (remaining.length > 0) {
      starterIds.push(remaining[0].id);
      remaining.splice(0, 1);
    }
  }

  return {
    starterIds,
    benchIds: remaining.map((p) => p.id),
  };
}

export function computeTeamRatings(
  squad: Player[],
  starterIds: string[],
  formation: Formation
): { overall: number; attack: number; midfield: number; defense: number } {
  const slots = FORMATION_SLOTS[formation];
  const starters = starterIds
    .map((id, idx) => {
      const player = squad.find((p) => p.id === id);
      if (!player) return null;
      const expected = slots[idx]?.position;
      const penalty = expected && player.position !== expected ? -4 : 0;
      const fatiguePenalty = player.stamina < 60 ? -4 : player.stamina < 75 ? -1 : 0;
      const moraleBonus = player.morale >= 85 ? 2 : player.morale < 60 ? -2 : 0;
      return {
        ...player,
        effectiveOvr: Math.max(50, Math.min(99, player.ovr + penalty + fatiguePenalty + moraleBonus)),
      };
    })
    .filter((p): p is Player & { effectiveOvr: number } => p !== null);

  if (starters.length === 0) {
    return { overall: 70, attack: 70, midfield: 70, defense: 70 };
  }

  const avg = (arr: number[], fallback: number) =>
    arr.length ? Math.round(arr.reduce((sum, v) => sum + v, 0) / arr.length) : fallback;

  const overall = avg(
    starters.map((p) => p.effectiveOvr),
    75
  );
  const attack = avg(
    starters.filter((p) => p.position === 'FWD').map((p) => p.effectiveOvr),
    overall
  );
  const midfield = avg(
    starters.filter((p) => p.position === 'MID').map((p) => p.effectiveOvr),
    overall
  );
  const defense = avg(
    starters.filter((p) => p.position === 'DEF' || p.position === 'GK').map((p) => p.effectiveOvr),
    overall
  );

  return { overall, attack, midfield, defense };
}

export function generateLeagueSchedule(clubs: ClubTemplate[]): Fixture[] {
  const n = clubs.length;
  const list = [...clubs];
  if (list.length % 2 !== 0) {
    // Ensure even count
    list.pop();
  }
  const rounds = list.length - 1;
  const half = list.length / 2;
  const firstHalfFixtures: Fixture[] = [];

  const rotating = [...list];
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < half; i++) {
      const home = rotating[i];
      const away = rotating[rotating.length - 1 - i];
      const swap = round % 2 === 1 && i === 0;
      const h = swap ? away : home;
      const a = swap ? home : away;
      firstHalfFixtures.push({
        id: `md_${round + 1}_${h.id}_${a.id}`,
        matchday: round + 1,
        homeClubId: h.id,
        awayClubId: a.id,
        homeName: h.name,
        awayName: a.name,
        homeShort: h.shortName,
        awayShort: a.shortName,
        homeColor: h.primaryColor,
        awayColor: a.primaryColor,
        homeGoals: 0,
        awayGoals: 0,
        played: false,
        competition: 'league',
        events: [],
      });
    }
    const last = rotating.pop()!;
    rotating.splice(1, 0, last);
  }

  const secondHalfFixtures: Fixture[] = firstHalfFixtures.map((f) => ({
    ...f,
    id: `md_${f.matchday + rounds}_${f.awayClubId}_${f.homeClubId}`,
    matchday: f.matchday + rounds,
    homeClubId: f.awayClubId,
    awayClubId: f.homeClubId,
    homeName: f.awayName,
    awayName: f.homeName,
    homeShort: f.awayShort,
    awayShort: f.homeShort,
    homeColor: f.awayColor,
    awayColor: f.homeColor,
  }));

  return [...firstHalfFixtures, ...secondHalfFixtures].sort((a, b) => a.matchday - b.matchday);
}

export function createNewCareer(
  league: LeagueTemplate,
  club: ClubTemplate,
  isOwnerMode = false
): CareerState {
  const squad = generateClubSquad(club.id, league.country, club.rating);
  const formation: Formation = '4-3-3';
  const { starterIds, benchIds } = pickStartersForFormation(squad, formation);
  const fixtures = generateLeagueSchedule(league.clubs);
  const totalMatchdays = Math.max(...fixtures.map((f) => f.matchday));

  const standings: StandingRow[] = league.clubs.map((c) => ({
    clubId: c.id,
    clubName: c.name,
    shortName: c.shortName,
    primaryColor: c.primaryColor,
    rating: c.rating,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    gf: 0,
    ga: 0,
    pts: 0,
  }));

  return {
    id: 'career_main',
    clubId: club.id,
    clubName: club.name,
    shortName: club.shortName,
    primaryColor: club.primaryColor,
    secondaryColor: club.secondaryColor,
    stadiumName: club.stadiumName,
    leagueId: league.id,
    leagueName: league.name,
    season: 1,
    currentMatchday: 1,
    totalMatchdays,
    budgetEuro: isOwnerMode ? 999999999999 : club.startingBudget,
    infiniteEuro: isOwnerMode,
    ownerFreeTransfers: isOwnerMode,
    ownerVictoryBoost: false,
    formation,
    mentality: 'balanced',
    starterIds,
    benchIds,
    squad,
    marketPool: createMarketPool(),
    standings,
    fixtures,
    cupRound: 'QF',
    cupOpponentName: 'FC Porto',
    cupOpponentRating: 82,
    stadiumLevel: 1,
    trainingLevel: 1,
    academyLevel: 1,
    medicalLevel: 1,
    sponsorLevel: 1,
    items: {
      energyDrinks: isOwnerMode ? 99 : 3,
      goldenBoots: isOwnerMode ? 99 : 1,
      contractBoosts: isOwnerMode ? 99 : 2,
      scoutPasses: isOwnerMode ? 99 : 2,
    },
    trophies: [],
    recentFinances: [
      {
        id: 'init_budget',
        label: 'Initial Club Treasury',
        amount: isOwnerMode ? 999999999999 : club.startingBudget,
        matchday: 1,
      },
    ],
  };
}

export function sortStandings(rows: StandingRow[]): StandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.clubName.localeCompare(b.clubName);
  });
}

export function simulateAiMatch(
  fixture: Fixture,
  homeRating: number,
  awayRating: number
): Fixture {
  const diff = (homeRating + 2 - awayRating) / 14;
  const homeExpected = Math.max(0.35, 1.35 + diff);
  const awayExpected = Math.max(0.3, 1.15 - diff);

  const sampleGoals = (lambda: number): number => {
    let g = 0;
    for (let i = 0; i < 6; i++) {
      if (Math.random() < lambda / 6) g++;
    }
    return g;
  };

  return {
    ...fixture,
    homeGoals: sampleGoals(homeExpected),
    awayGoals: sampleGoals(awayExpected),
    played: true,
    events: [],
  };
}

export function applyFixtureToStandings(
  standings: StandingRow[],
  fixture: Fixture
): StandingRow[] {
  return standings.map((row) => {
    if (row.clubId !== fixture.homeClubId && row.clubId !== fixture.awayClubId) {
      return row;
    }
    const isHome = row.clubId === fixture.homeClubId;
    const gf = isHome ? fixture.homeGoals : fixture.awayGoals;
    const ga = isHome ? fixture.awayGoals : fixture.homeGoals;
    const won = gf > ga ? 1 : 0;
    const drawn = gf === ga ? 1 : 0;
    const lost = gf < ga ? 1 : 0;
    const pts = won * 3 + drawn;
    return {
      ...row,
      played: row.played + 1,
      won: row.won + won,
      drawn: row.drawn + drawn,
      lost: row.lost + lost,
      gf: row.gf + gf,
      ga: row.ga + ga,
      pts: row.pts + pts,
    };
  });
}

export function simulateUserMatchInstant(
  fixture: Fixture,
  userIsHome: boolean,
  userTeamRating: number,
  oppRating: number,
  mentality: Mentality,
  starters: Player[],
  ownerBoost: boolean
): {
  finishedFixture: Fixture;
  goalScorerIds: string[];
  assistPlayerIds: string[];
} {
  const mentalityMod =
    mentality === 'gegenpress'
      ? 0.25
      : mentality === 'attacking'
      ? 0.15
      : mentality === 'defensive'
      ? -0.15
      : 0;

  let userGoals = 0;
  let oppGoals = 0;
  const events: MatchEvent[] = [];
  const goalScorerIds: string[] = [];
  const assistPlayerIds: string[] = [];

  const attackers = starters.filter((p) => p.position === 'FWD' || p.position === 'MID');
  const pickScorer = (): Player => {
    const pool = attackers.length ? attackers : starters;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  if (ownerBoost) {
    userGoals = 4 + Math.floor(Math.random() * 3);
    oppGoals = Math.random() < 0.25 ? 1 : 0;
    for (let i = 0; i < userGoals; i++) {
      const scorer = pickScorer();
      goalScorerIds.push(scorer.id);
      const assister = starters[Math.floor(Math.random() * starters.length)];
      if (assister && assister.id !== scorer.id) assistPlayerIds.push(assister.id);
      events.push({
        minute: Math.min(89, 8 + i * 14 + Math.floor(Math.random() * 8)),
        type: 'goal',
        team: userIsHome ? 'home' : 'away',
        playerName: scorer.name,
        detail: 'Clinical finish into the bottom corner',
      });
    }
    if (oppGoals > 0) {
      events.push({
        minute: 72,
        type: 'goal',
        team: userIsHome ? 'away' : 'home',
        playerName: 'Opponent Striker',
        detail: 'Consolation strike from distance',
      });
    }
  } else {
    const homeBonus = userIsHome ? 2 : -1;
    const diff = (userTeamRating + homeBonus - oppRating) / 14;
    const userLambda = Math.max(0.45, 1.45 + diff + mentalityMod);
    const oppLambda = Math.max(0.35, 1.15 - diff + (mentality === 'gegenpress' ? 0.12 : 0));

    for (let m = 5; m <= 90; m += 5) {
      if (Math.random() < userLambda / 18) {
        userGoals++;
        const scorer = pickScorer();
        goalScorerIds.push(scorer.id);
        const assister = starters[Math.floor(Math.random() * starters.length)];
        if (assister && assister.id !== scorer.id) assistPlayerIds.push(assister.id);
        events.push({
          minute: m + Math.floor(Math.random() * 4),
          type: 'goal',
          team: userIsHome ? 'home' : 'away',
          playerName: scorer.name,
          detail: 'Goal scored from open play',
        });
      }
      if (Math.random() < oppLambda / 18) {
        oppGoals++;
        events.push({
          minute: m + Math.floor(Math.random() * 4),
          type: 'goal',
          team: userIsHome ? 'away' : 'home',
          playerName: `${userIsHome ? fixture.awayShort : fixture.homeShort} Forward`,
          detail: 'Counter-attack finish',
        });
      }
    }
  }

  events.sort((a, b) => a.minute - b.minute);

  return {
    finishedFixture: {
      ...fixture,
      homeGoals: userIsHome ? userGoals : oppGoals,
      awayGoals: userIsHome ? oppGoals : userGoals,
      played: true,
      events,
    },
    goalScorerIds,
    assistPlayerIds,
  };
}

export function advanceSeason(career: CareerState): CareerState {
  const league = LEAGUES.find((l) => l.id === career.leagueId) || LEAGUES[0];
  const sorted = sortStandings(career.standings);
  const champion = sorted[0];
  const userRank = sorted.findIndex((r) => r.clubId === career.clubId) + 1;
  const prize =
    userRank === 1
      ? league.prizePool
      : Math.round(league.prizePool * Math.max(0.18, 1 - userRank * 0.12));

  const newTrophies = [...career.trophies];
  if (champion.clubId === career.clubId) {
    newTrophies.push({
      season: career.season,
      name: `${league.name} Champions`,
      competition: league.name,
    });
  }

  const nextSquad = career.squad.map((p) => {
    const youngGrowth = p.age <= 23 ? 2 : p.age <= 27 ? 1 : p.age >= 32 ? -1 : 0;
    const trainingBonus = career.trainingLevel >= 5 ? 1 : 0;
    const newOvr = Math.min(99, Math.max(60, p.ovr + youngGrowth + trainingBonus));
    return {
      ...p,
      age: p.age + 1,
      ovr: newOvr,
      stamina: 100,
      morale: 90,
      contractYears: Math.max(1, p.contractYears - 1),
      goals: 0,
      assists: 0,
    };
  });

  const newFixtures = generateLeagueSchedule(league.clubs);
  const newStandings: StandingRow[] = league.clubs.map((c) => ({
    clubId: c.id,
    clubName: c.name,
    shortName: c.shortName,
    primaryColor: c.primaryColor,
    rating: c.rating,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    gf: 0,
    ga: 0,
    pts: 0,
  }));

  return {
    ...career,
    season: career.season + 1,
    currentMatchday: 1,
    totalMatchdays: Math.max(...newFixtures.map((f) => f.matchday)),
    budgetEuro: career.infiniteEuro ? 999999999999 : career.budgetEuro + prize,
    squad: nextSquad,
    standings: newStandings,
    fixtures: newFixtures,
    cupRound: 'QF',
    cupOpponentName: 'Bayern Munich',
    cupOpponentRating: 85,
    trophies: newTrophies,
    recentFinances: [
      {
        id: `season_prize_${career.season}`,
        label: `Season ${career.season} League Prize (#${userRank})`,
        amount: prize,
        matchday: 1,
      },
      ...career.recentFinances.slice(0, 14),
    ],
  };
}
