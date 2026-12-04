import React from 'react';
import {
  ArrowRight,
  Crown,
  FastForward,
  Play,
  Shield,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { CareerState, Fixture, NavTab } from '../types/game';
import {
  computeTeamRatings,
  formatEuro,
  getStadiumCapacity,
  sortStandings,
} from '../utils/engine';
import { LEAGUES } from '../data/leaguesAndClubs';

interface DashboardViewProps {
  career: CareerState;
  isOwner: boolean;
  onNavigate: (tab: NavTab) => void;
  onPlayMatchday: () => void;
  onQuickSimMatchday: () => void;
  onAdvanceSeason: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  career,
  isOwner,
  onNavigate,
  onPlayMatchday,
  onQuickSimMatchday,
  onAdvanceSeason,
}) => {
  const teamRatings = computeTeamRatings(career.squad, career.starterIds, career.formation);
  const sortedStandings = sortStandings(career.standings);
  const userRank = sortedStandings.findIndex((r) => r.clubId === career.clubId) + 1;
  const seasonCompleted = career.currentMatchday > career.totalMatchdays;

  const nextFixture: Fixture | undefined = career.fixtures.find(
    (f) =>
      f.matchday === career.currentMatchday &&
      (f.homeClubId === career.clubId || f.awayClubId === career.clubId)
  );

  const leagueTemplate = LEAGUES.find((l) => l.id === career.leagueId);
  const clubTemplate = leagueTemplate?.clubs.find((c) => c.id === career.clubId);
  const stadiumCap = getStadiumCapacity(clubTemplate?.baseCapacity || 45000, career.stadiumLevel);

  const avgStamina = Math.round(
    career.starterIds.reduce((sum, id) => {
      const p = career.squad.find((item) => item.id === id);
      return sum + (p?.stamina || 85);
    }, 0) / Math.max(1, career.starterIds.length)
  );

  const topScorer = [...career.squad].sort((a, b) => b.goals - a.goals || b.ovr - a.ovr)[0];
  const starPlayer = [...career.squad].sort((a, b) => b.ovr - a.ovr)[0];

  const isHome = nextFixture?.homeClubId === career.clubId;
  const opponentName = nextFixture
    ? isHome
      ? nextFixture.awayName
      : nextFixture.homeName
    : 'Season Complete';
  const opponentId = nextFixture
    ? isHome
      ? nextFixture.awayClubId
      : nextFixture.homeClubId
    : '';
  const oppStanding = career.standings.find((s) => s.clubId === opponentId);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">Club Treasury</p>
          <p className="font-mono-num text-2xl font-bold text-amber-400">
            {formatEuro(career.budgetEuro, career.infiniteEuro)}
          </p>
          <p className="text-xs text-slate-500">
            {career.infiniteEuro ? 'Owner Infinite Vault Active' : `Sponsor Lv.${career.sponsorLevel}`}
          </p>
        </div>

        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">League Position</p>
          <p className="font-mono-num text-2xl font-bold text-white">
            #{userRank} <span className="text-sm font-normal text-slate-400">/ {sortedStandings.length}</span>
          </p>
          <p className="text-xs text-slate-500">
            {career.leagueName} · Season {career.season}
          </p>
        </div>

        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">Starting XI Rating</p>
          <p className="font-mono-num text-2xl font-bold text-emerald-400">
            {teamRatings.overall} <span className="text-sm font-normal text-slate-400">OVR</span>
          </p>
          <p className="text-xs text-slate-500 font-mono-num">
            ATT {teamRatings.attack} · MID {teamRatings.midfield} · DEF {teamRatings.defense}
          </p>
        </div>

        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">Squad Readiness</p>
          <p className="font-mono-num text-2xl font-bold text-white">
            {avgStamina}%
          </p>
          <p className="text-xs text-slate-500 font-mono-num">
            {stadiumCap.toLocaleString('en-US')} seats · {career.formation}
          </p>
        </div>
      </div>

      {/* Main Split: Next Matchday Hero & League Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#121C25] border border-white/8 rounded-xl overflow-hidden flex flex-col justify-between">
          <div className="relative p-6 sm:p-8 flex-1 flex flex-col justify-between min-h-[260px]">
            <img
              src="/src/assets/images/hero_stadium_night_1796387978528.jpg"
              alt="Matchday Arena"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121C25] via-[#121C25]/75 to-[#121C25]/45" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-medium text-emerald-400">
                {seasonCompleted
                  ? `Season ${career.season} Completed`
                  : `Matchday ${career.currentMatchday} of ${career.totalMatchdays} · ${isHome ? 'Home Ground' : 'Away Fixture'}`}
              </div>
              {career.ownerVictoryBoost && isOwner && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <Crown className="w-3.5 h-3.5" />
                  Owner Victory Boost Enabled
                </div>
              )}
            </div>

            {seasonCompleted ? (
              <div className="relative z-10 my-6 space-y-4">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  {userRank === 1
                    ? `Champions of ${career.leagueName}!`
                    : `Finished #${userRank} in ${career.leagueName}`}
                </h2>
                <p className="text-sm text-slate-300 max-w-lg">
                  All league fixtures for Season {career.season} are complete. Advance to the next season to collect prize Euro and develop young players.
                </p>
                <button
                  type="button"
                  onClick={onAdvanceSeason}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4" />
                  Start Season {career.season + 1}
                </button>
              </div>
            ) : (
              <div className="relative z-10 my-6 grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">Your Club</span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {career.clubName}
                  </h2>
                  <p className="font-mono-num text-xs text-emerald-400">
                    OVR {teamRatings.overall} · {career.formation}
                  </p>
                </div>

                <div className="text-center py-2">
                  <span className="font-display text-2xl font-bold text-slate-400 tracking-wider">
                    VS
                  </span>
                  <p className="text-xs text-slate-500 mt-1">
                    {isHome ? career.stadiumName : 'Away Stadium'}
                  </p>
                </div>

                <div className="sm:text-right space-y-1">
                  <span className="text-xs text-slate-400">Opponent</span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {opponentName}
                  </h2>
                  <p className="font-mono-num text-xs text-slate-300">
                    OVR {oppStanding?.rating || 80} · Rank #{sortedStandings.findIndex((s) => s.clubId === opponentId) + 1}
                  </p>
                </div>
              </div>
            )}

            {!seasonCompleted && (
              <div className="relative z-10 flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={onPlayMatchday}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  Play Live Match
                </button>
                <button
                  type="button"
                  onClick={onQuickSimMatchday}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#192632] hover:bg-[#223342] border border-white/10 text-slate-200 text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <FastForward className="w-4 h-4" />
                  Instant Sim
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('squad')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap ml-auto"
                >
                  Adjust Tactics
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* League Table Snapshot */}
        <div className="lg:col-span-5 bg-[#121C25] border border-white/8 rounded-xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white tracking-tight">
                {career.leagueName} Standings
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('competitions')}
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
              >
                Full Table
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 border-b border-white/8">
                    <th className="py-2 pr-2 font-medium">#</th>
                    <th className="py-2 pr-2 font-medium">Club</th>
                    <th className="py-2 px-2 text-right font-medium">P</th>
                    <th className="py-2 px-2 text-right font-medium">GD</th>
                    <th className="py-2 pl-2 text-right font-medium">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortedStandings.slice(0, 6).map((row, idx) => {
                    const isUser = row.clubId === career.clubId;
                    const gd = row.gf - row.ga;
                    return (
                      <tr
                        key={row.clubId}
                        className={isUser ? 'bg-emerald-500/10 text-white' : 'text-slate-300'}
                      >
                        <td className="py-2.5 pr-2 font-mono-num text-xs text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 pr-2 font-medium truncate max-w-[160px]">
                          {row.clubName}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num text-xs">
                          {row.played}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-num text-xs">
                          {gd > 0 ? `+${gd}` : gd}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono-num font-bold text-white">
                          {row.pts}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Key Players, Club Facilities, Treasury Log */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">Squad Leaders</h3>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-3 text-sm">
            {starPlayer && (
              <div className="flex items-center justify-between py-2 border-b border-white/6">
                <div>
                  <p className="font-semibold text-white">{starPlayer.name}</p>
                  <p className="text-xs text-slate-400">
                    Club Star · {starPlayer.position} · Age {starPlayer.age}
                  </p>
                </div>
                <span className="font-mono-num text-lg font-bold text-amber-400">
                  {starPlayer.ovr}
                </span>
              </div>
            )}
            {topScorer && (
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-semibold text-white">{topScorer.name}</p>
                  <p className="text-xs text-slate-400">
                    Top Scorer · {topScorer.assists} assists
                  </p>
                </div>
                <span className="font-mono-num text-lg font-bold text-emerald-400">
                  {topScorer.goals}G
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('transfers')}
            className="w-full py-2 px-3 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
          >
            Open Transfer Market
          </button>
        </div>

        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">Club Infrastructure</h3>
            <Shield className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Stadium Capacity', val: `Lv.${career.stadiumLevel}/10` },
              { label: 'Training Ground', val: `Lv.${career.trainingLevel}/10` },
              { label: 'Youth Academy', val: `Lv.${career.academyLevel}/10` },
              { label: 'Medical Center', val: `Lv.${career.medicalLevel}/10` },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-white/6 last:border-0">
                <span className="text-slate-400">{item.label}</span>
                <span className="font-mono-num font-semibold text-slate-100">{item.val}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('stadium')}
            className="w-full py-2 px-3 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
          >
            Manage Stadium &amp; Upgrades
          </button>
        </div>

        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">Recent Euro Ledger</h3>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-2.5 text-xs">
            {career.recentFinances.slice(0, 4).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-white/6 last:border-0"
              >
                <span className="text-slate-300 truncate">{entry.label}</span>
                <span
                  className={`font-mono-num font-semibold shrink-0 ${
                    entry.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {entry.amount >= 0 ? `+${formatEuro(entry.amount)}` : formatEuro(entry.amount)}
                </span>
              </div>
            ))}
          </div>
          {isOwner && (
            <button
              type="button"
              onClick={() => onNavigate('owner')}
              className="w-full py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-semibold text-amber-300 transition-colors"
            >
              Open Owner Euro Vault
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
