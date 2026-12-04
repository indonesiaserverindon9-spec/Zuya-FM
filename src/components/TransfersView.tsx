import React, { useMemo, useState } from 'react';
import { Crown, Search, Sparkles, UserPlus } from 'lucide-react';
import { CareerState, Player } from '../types/game';
import { formatEuro } from '../utils/engine';
import { soundFx } from '../utils/sound';

interface TransfersViewProps {
  career: CareerState;
  isOwner: boolean;
  onSignPlayer: (player: Player, fee: number) => void;
  onScoutYouth: () => void;
}

export const TransfersView: React.FC<TransfersViewProps> = ({
  career,
  isOwner,
  onSignPlayer,
  onScoutYouth,
}) => {
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<'ALL' | 'GK' | 'DEF' | 'MID' | 'FWD'>('ALL');
  const [category, setCategory] = useState<'all' | 'legends' | 'wonderkids'>('all');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredPool = useMemo(() => {
    return career.marketPool
      .filter((p) => {
        if (posFilter !== 'ALL' && p.position !== posFilter) return false;
        if (category === 'legends' && !p.isLegend) return false;
        if (category === 'wonderkids' && (p.age > 22 || p.isLegend)) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.nationality.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.ovr - a.ovr);
  }, [career.marketPool, posFilter, category, query]);

  const effectiveFee = (player: Player): number => {
    if (isOwner && (career.infiniteEuro || career.ownerFreeTransfers)) return 0;
    return player.marketValue;
  };

  const handleBuy = (player: Player) => {
    const fee = effectiveFee(player);
    if (!career.infiniteEuro && career.budgetEuro < fee) {
      setNotice(`Insufficient Euro! Need ${formatEuro(fee)} to sign ${player.name}.`);
      setTimeout(() => setNotice(null), 3000);
      return;
    }
    soundFx.playCash();
    onSignPlayer(player, fee);
    setSelectedPlayer(null);
    setNotice(`${player.name} signed for ${fee === 0 ? '€0 (Owner VIP)' : formatEuro(fee)}!`);
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Transfer Market &amp; World Legends
            </h1>
            <p className="text-sm text-slate-400">
              Available Budget:{' '}
              <span className="font-mono-num font-semibold text-amber-400">
                {formatEuro(career.budgetEuro, career.infiniteEuro)}
              </span>
              {isOwner && career.ownerFreeTransfers && (
                <span className="ml-2 text-amber-300 font-medium">
                  · Owner €0 Free Signings Active
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onScoutYouth}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Promote Youth Talent (Pass: {career.infiniteEuro ? '∞' : career.items.scoutPasses})
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search player name or nationality..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#0B1218] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
              {([
                { id: 'all', label: 'All Stars' },
                { id: 'legends', label: 'Legends' },
                { id: 'wonderkids', label: 'U-22 Gems' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    category === tab.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
              {(['ALL', 'GK', 'DEF', 'MID', 'FWD'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosFilter(pos)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    posFilter === pos
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-4 py-2.5 rounded-lg text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Market Grid + Negotiation Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#121C25] border border-white/8 rounded-xl overflow-hidden">
          {filteredPool.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-300">No players match your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPosFilter('ALL');
                  setCategory('all');
                }}
                className="text-xs font-semibold text-emerald-400 hover:underline"
              >
                Reset Market Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 border-b border-white/8 bg-[#0E161E]">
                    <th className="py-3 px-4 font-medium">Pos</th>
                    <th className="py-3 px-3 font-medium">Player</th>
                    <th className="py-3 px-2 text-right font-medium">Age</th>
                    <th className="py-3 px-2 text-right font-medium">OVR</th>
                    <th className="py-3 px-3 text-right font-medium">Transfer Fee</th>
                    <th className="py-3 px-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredPool.map((player) => {
                    const fee = effectiveFee(player);
                    const canAfford = career.infiniteEuro || career.budgetEuro >= fee;
                    return (
                      <tr
                        key={player.id}
                        onClick={() => setSelectedPlayer(player)}
                        className={`cursor-pointer transition-colors ${
                          selectedPlayer?.id === player.id
                            ? 'bg-emerald-500/10'
                            : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono-num text-xs font-bold text-emerald-400">
                          {player.position}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            {player.name}
                            {player.isLegend && (
                              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-xs text-slate-400">
                            {player.nationality} · Wage {formatEuro(player.wage)}/wk
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right font-mono-num text-slate-300">
                          {player.age}
                        </td>
                        <td className="py-3 px-2 text-right font-mono-num font-bold text-white">
                          {player.ovr}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-num font-semibold text-amber-400">
                          {fee === 0 ? '€0' : formatEuro(fee)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuy(player);
                            }}
                            disabled={!canAfford}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                              canAfford
                                ? player.isLegend
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-white/5 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            Sign Now
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Player Scouting Card */}
        <div className="lg:col-span-4 bg-[#121C25] border border-white/8 rounded-xl p-5 h-fit">
          {selectedPlayer ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    {selectedPlayer.isLegend ? 'World Legend Icon' : 'Scout Report'} · {selectedPlayer.position}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                    {selectedPlayer.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {selectedPlayer.nationality} · Age {selectedPlayer.age} · {selectedPlayer.contractYears}y contract
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono-num text-3xl font-bold text-emerald-400">
                    {selectedPlayer.ovr}
                  </span>
                  <p className="text-[11px] text-slate-400">OVR</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/8 text-sm">
                {[
                  { label: 'Pace', val: selectedPlayer.pace },
                  { label: 'Shooting', val: selectedPlayer.shooting },
                  { label: 'Passing', val: selectedPlayer.passing },
                  { label: 'Defending', val: selectedPlayer.defending },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[#0B1218] border border-white/6 rounded-lg p-3 flex items-center justify-between">
                    <span className="text-xs text-slate-400">{stat.label}</span>
                    <span className="font-mono-num font-bold text-white">{stat.val}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-3 border-t border-white/8 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Market Valuation</span>
                  <span className="font-mono-num text-slate-200">{formatEuro(selectedPlayer.marketValue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Your Signing Fee</span>
                  <span className="font-mono-num font-bold text-amber-400">
                    {effectiveFee(selectedPlayer) === 0 ? '€0 (Owner)' : formatEuro(effectiveFee(selectedPlayer))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Weekly Salary</span>
                  <span className="font-mono-num text-slate-200">{formatEuro(selectedPlayer.wage)}/wk</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBuy(selectedPlayer)}
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                Complete Transfer
              </button>
            </div>
          ) : (
            <div className="py-12 text-center space-y-2">
              <Crown className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-medium text-slate-300">Select a player to inspect attributes</p>
              <p className="text-xs text-slate-500">
                Click any row in the market table to view full technical ratings and contract details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
