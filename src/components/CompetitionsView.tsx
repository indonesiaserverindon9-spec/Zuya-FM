import React, { useState } from 'react';
import { Award, Calendar, Trophy } from 'lucide-react';
import { CareerState } from '../types/game';
import { sortStandings } from '../utils/engine';

interface CompetitionsViewProps {
  career: CareerState;
}

export const CompetitionsView: React.FC<CompetitionsViewProps> = ({ career }) => {
  const [viewMode, setViewMode] = useState<'table' | 'fixtures' | 'scorers' | 'trophies'>('table');
  const sortedStandings = sortStandings(career.standings);

  const userFixtures = career.fixtures.filter(
    (f) => f.homeClubId === career.clubId || f.awayClubId === career.clubId
  );

  const topScorers = [...career.squad]
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.ovr - a.ovr)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Competition Header */}
      <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {career.leagueName} · Season {career.season}
          </h1>
          <p className="text-sm text-slate-400">
            Matchday {Math.min(career.currentMatchday, career.totalMatchdays)} of {career.totalMatchdays} · {career.trophies.length} Club Trophies Won
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
          {([
            { id: 'table', label: 'League Table' },
            { id: 'fixtures', label: 'Fixtures' },
            { id: 'scorers', label: 'Top Scorers' },
            { id: 'trophies', label: 'Trophy Room' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'table' && (
        <div className="bg-[#121C25] border border-white/8 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 border-b border-white/8 bg-[#0E161E]">
                  <th className="py-3 px-4 font-medium">#</th>
                  <th className="py-3 px-3 font-medium">Club</th>
                  <th className="py-3 px-2 text-right font-medium">P</th>
                  <th className="py-3 px-2 text-right font-medium">W</th>
                  <th className="py-3 px-2 text-right font-medium">D</th>
                  <th className="py-3 px-2 text-right font-medium">L</th>
                  <th className="py-3 px-2 text-right font-medium">GF</th>
                  <th className="py-3 px-2 text-right font-medium">GA</th>
                  <th className="py-3 px-2 text-right font-medium">GD</th>
                  <th className="py-3 px-4 text-right font-medium">PTS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sortedStandings.map((row, idx) => {
                  const isUser = row.clubId === career.clubId;
                  const gd = row.gf - row.ga;
                  return (
                    <tr
                      key={row.clubId}
                      className={isUser ? 'bg-emerald-500/10 text-white' : 'text-slate-300'}
                    >
                      <td className="py-3 px-4 font-mono-num text-xs">
                        <span className={idx === 0 ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-white">
                        {row.clubName}
                        {isUser && (
                          <span className="ml-2 text-xs font-normal text-emerald-400">
                            · You
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.played}</td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.won}</td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.drawn}</td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.lost}</td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.gf}</td>
                      <td className="py-3 px-2 text-right font-mono-num">{row.ga}</td>
                      <td className="py-3 px-2 text-right font-mono-num">
                        {gd > 0 ? `+${gd}` : gd}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-white">
                        {row.pts}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'fixtures' && (
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            {career.clubName} Season Schedule
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {userFixtures.map((fix) => (
              <div
                key={fix.id}
                className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 ${
                  fix.matchday === career.currentMatchday && !fix.played
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-[#0B1218] border-white/6'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-mono-num text-slate-400">
                    Matchday {fix.matchday}
                  </p>
                  <p className="text-sm font-semibold text-white truncate">
                    {fix.homeName} vs {fix.awayName}
                  </p>
                </div>
                <div className="font-mono-num text-sm font-bold shrink-0">
                  {fix.played ? (
                    <span className="text-emerald-400">
                      {fix.homeGoals} - {fix.awayGoals}
                    </span>
                  ) : (
                    <span className="text-slate-500 text-xs">Upcoming</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'scorers' && (
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Award className="w-4 h-4 text-amber-400" />
            Club Golden Boot Race
          </div>
          <div className="divide-y divide-white/6">
            {topScorers.map((p, idx) => (
              <div key={p.id} className="py-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-xs text-slate-400 w-6">{idx + 1}.</span>
                  <div>
                    <p className="font-semibold text-white">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.position} · OVR {p.ovr}</p>
                  </div>
                </div>
                <div className="font-mono-num text-right">
                  <span className="font-bold text-emerald-400">{p.goals} Goals</span>
                  <span className="text-xs text-slate-400 ml-3">{p.assists} Assists</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'trophies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-[#121C25] border border-white/8 rounded-xl overflow-hidden flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-44 h-44 rounded-xl overflow-hidden border border-amber-400/25 bg-[#0B1218]">
              <img
                src="/src/assets/images/trophy_champions_cup_1796387978857.jpg"
                alt="Championship Trophy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Club Trophy Cabinet</h2>
              <p className="text-xs text-slate-400 mt-1">
                Finish 1st in {career.leagueName} at the end of a season to claim the Championship Trophy.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#121C25] border border-white/8 rounded-xl p-6">
            {career.trophies.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-12 text-center space-y-2">
                <Trophy className="w-8 h-8 text-slate-500" />
                <p className="text-sm font-medium text-slate-300">No silverware in the cabinet yet</p>
                <p className="text-xs text-slate-500">
                  Lead {career.clubName} to top spot in Season {career.season} to lift your first trophy.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {career.trophies.map((t, idx) => (
                  <div
                    key={`${t.season}_${idx}`}
                    className="p-4 rounded-lg bg-[#0B1218] border border-amber-500/25 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Trophy className="w-5 h-5 text-amber-400" />
                      <div>
                        <p className="font-semibold text-white">{t.name}</p>
                        <p className="text-xs text-slate-400">{t.competition}</p>
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-amber-300">
                      Season {t.season}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
