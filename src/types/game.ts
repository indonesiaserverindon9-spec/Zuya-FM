export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export type Formation = '4-3-3' | '4-4-2' | '3-5-2' | '4-2-3-1' | '5-3-2';

export type Mentality = 'defensive' | 'balanced' | 'attacking' | 'gegenpress';

export type NavTab =
  | 'dashboard'
  | 'squad'
  | 'transfers'
  | 'stadium'
  | 'competitions'
  | 'owner';

export interface Player {
  id: string;
  name: string;
  nationality: string;
  age: number;
  position: Position;
  ovr: number;
  pace: number;
  shooting: number;
  passing: number;
  defending: number;
  stamina: number;
  morale: number;
  marketValue: number;
  wage: number;
  contractYears: number;
  goals: number;
  assists: number;
  isLegend: boolean;
  clubId?: string;
}

export interface ClubTemplate {
  id: string;
  name: string;
  shortName: string;
  leagueId: string;
  primaryColor: string;
  secondaryColor: string;
  rating: number;
  attack: number;
  midfield: number;
  defense: number;
  startingBudget: number;
  stadiumName: string;
  baseCapacity: number;
}

export interface LeagueTemplate {
  id: string;
  name: string;
  country: string;
  tier: string;
  prizePool: number;
  clubs: ClubTemplate[];
}

export interface StandingRow {
  clubId: string;
  clubName: string;
  shortName: string;
  primaryColor: string;
  rating: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  pts: number;
}

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'yellow' | 'red' | 'sub' | 'save';
  team: 'home' | 'away';
  playerName: string;
  detail: string;
}

export interface Fixture {
  id: string;
  matchday: number;
  homeClubId: string;
  awayClubId: string;
  homeName: string;
  awayName: string;
  homeShort: string;
  awayShort: string;
  homeColor: string;
  awayColor: string;
  homeGoals: number;
  awayGoals: number;
  played: boolean;
  competition: 'league' | 'cup';
  events: MatchEvent[];
}

export interface SpecialItems {
  energyDrinks: number;
  goldenBoots: number;
  contractBoosts: number;
  scoutPasses: number;
}

export interface TrophyRecord {
  season: number;
  name: string;
  competition: string;
}

export interface FinanceEntry {
  id: string;
  label: string;
  amount: number;
  matchday: number;
}

export interface CareerState {
  id: string;
  clubId: string;
  clubName: string;
  shortName: string;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  leagueId: string;
  leagueName: string;
  season: number;
  currentMatchday: number;
  totalMatchdays: number;
  budgetEuro: number;
  infiniteEuro: boolean;
  ownerFreeTransfers: boolean;
  ownerVictoryBoost: boolean;
  formation: Formation;
  mentality: Mentality;
  starterIds: string[];
  benchIds: string[];
  squad: Player[];
  marketPool: Player[];
  standings: StandingRow[];
  fixtures: Fixture[];
  cupRound: 'QF' | 'SF' | 'FINAL' | 'WON' | 'ELIMINATED';
  cupOpponentName: string;
  cupOpponentRating: number;
  stadiumLevel: number;
  trainingLevel: number;
  academyLevel: number;
  medicalLevel: number;
  sponsorLevel: number;
  items: SpecialItems;
  trophies: TrophyRecord[];
  recentFinances: FinanceEntry[];
}
