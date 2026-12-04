import React, { useState } from 'react';
import { ArrowLeftRight, BatteryCharging, Dumbbell, FileSignature, Sparkles, Wand2 } from 'lucide-react';
import { CareerState, Formation, Mentality, Player } from '../types/game';
import {
  computeTeamRatings,
  FORMATION_SLOTS,
  formatEuro,
  pickStartersForFormation,
} from '../utils/engine';

interface SquadTacticsViewProps {
  career: CareerState;
  onUpdateCareer: (next: CareerState) => void;
  onSellPlayer: (player: Player) => void;
}

const FORMATIONS: Formation[] = ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2'];
const MENTALITIES: Array<{ value: Mentality; label: string }> = [
  { value: 'defensive', label: 'Defensive' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'attacking', label: 'Attacking' },
  { value: 'gegenpress', label: 'Gegenpress' },
];

export const SquadTacticsView: React.FC<SquadTacticsViewProps> = ({
  career,
  onUpdateCareer,
  onSellPlayer,
}) => {
  const [selectedSwapId, setSelectedSwapId] = useState<string | null>(null);
  const [posFilter, setPosFilter] = useState<'ALL' | 'GK' | 'DEF' | 'MID' | 'FWD'>('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  const slots = FORMATION_SLOTS[career.formation];
  const ratings = computeTeamRatings(career.squad, career.starterIds, career.formation);

  const starters = career.starterIds
    .map((id) => career.squad.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));
  const bench = career.benchIds
    .map((id) => career.squad.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2600);
  };

  const handleFormationChange = (formation: Formation) => {
    const picked = pickStartersForFormation(career.squad, formation);
    onUpdateCareer({
      ...career,
      formation,
      starterIds: picked.starterIds,
      benchIds: picked.benchIds,
    });
    setSelectedSwapId(null);
  };

  const handleAutoPick = () => {
    const picked = pickStartersForFormation(career.squad, career.formation);
    onUpdateCareer({
      ...career,
      starterIds: picked.starterIds,
      benchIds: picked.benchIds,
    });
    setSelectedSwapId(null);
    showNotice('Best Starting XI assigned for ' + career.formation);
  };

  const handlePlayerClickForSwap = (playerId: string) => {
    if (!selectedSwapId) {
      setSelectedSwapId(playerId);
      return;
    }
    if (selectedSwapId === playerId) {
      setSelectedSwapId(null);
      return;
    }

    const nextStarters = [...career.starterIds];
    const nextBench = [...career.benchIds];

    const s1 = nextStarters.indexOf(selectedSwapId);
    const s2 = nextStarters.indexOf(playerId);
    const b1 = nextBench.indexOf(selectedSwapId);
    const b2 = nextBench.indexOf(playerId);

    if (s1 !== -1 && s2 !== -1) {
      [nextStarters[s1], nextStarters[s2]] = [nextStarters[s2], nextStarters[s1]];
    } else if (s1 !== -1 && b2 !== -1) {
      nextStarters[s1] = playerId;
      nextBench[b2] = selectedSwapId;
    } else if (b1 !== -1 && s2 !== -1) {
      nextStarters[s2] = selectedSwapId;
      nextBench[b1] = playerId;
    } else if (b1 !== -1 && b2 !== -1) {
      [nextBench[b1], nextBench[b2]] = [nextBench[b2], nextBench[b1]];
    }

    onUpdateCareer({
      ...career,
      starterIds: nextStarters,
      benchIds: nextBench,
    });
    setSelectedSwapId(null);
  };

  const handleTrainPlayer = (player: Player) => {
    const cost = career.infiniteEuro ? 0 : 1200000;
    if (!career.infiniteEuro && career.budgetEuro < cost) {
      showNotice('Insufficient Euro to run individual training (€1.2M required).');
      return;
    }
    if (player.ovr >= 99) {
      showNotice(`${player.name} is already at maximum 99 OVR.`);
      return;
    }

    const updatedSquad = career.squad.map((p) =>
      p.id === player.id
        ? {
            ...p,
            ovr: Math.min(99, p.ovr + 1),
            pace: Math.min(99, p.pace + 1),
            shooting: Math.min(99, p.shooting + 1),
            passing: Math.min(99, p.passing + 1),
            defending: Math.min(99, p.defending + 1),
            stamina: Math.max(45, p.stamina - 6),
          }
        : p
    );

    onUpdateCareer({
      ...career,
      budgetEuro: career.infiniteEuro ? career.budgetEuro : career.budgetEuro - cost,
      squad: updatedSquad,
    });
    showNotice(`${player.name} trained up to ${Math.min(99, player.ovr + 1)} OVR`);
  };

  const handleUseEnergyDrink = (player: Player) => {
    if (!career.infiniteEuro && career.items.energyDrinks <= 0) {
      showNotice('No Energy Drinks left in inventory.');
      return;
    }
    const updatedSquad = career.squad.map((p) =>
      p.id === player.id ? { ...p, stamina: 100, morale: Math.min(100, p.morale + 5) } : p
    );
    onUpdateCareer({
      ...career,
      squad: updatedSquad,
      items: {
        ...career.items,
        energyDrinks: career.infiniteEuro ? career.items.energyDrinks : career.items.energyDrinks - 1,
      },
    });
    showNotice(`${player.name} stamina restored to 100%`);
  };

  const handleRenewContract = (player: Player) => {
    const bonus = career.infiniteEuro ? 0 : player.wage * 6;
    if (!career.infiniteEuro && career.budgetEuro < bonus) {
      showNotice('Not enough Euro for signing bonus.');
      return;
    }
    const updatedSquad = career.squad.map((p) =>
      p.id === player.id
        ? { ...p, contractYears: Math.min(5, p.contractYears + 2), morale: Math.min(100, p.morale + 8) }
        : p
    );
    onUpdateCareer({
      ...career,
      budgetEuro: career.infiniteEuro ? career.budgetEuro : career.budgetEuro - bonus,
      squad: updatedSquad,
    });
    showNotice(`${player.name} contract extended by 2 years`);
  };

  const filteredSquad = career.squad
    .filter((p) => (posFilter === 'ALL' ? true : p.position === posFilter))
    .sort((a, b) => {
      const aStarter = career.starterIds.includes(a.id) ? 1 : 0;
      const bStarter = career.starterIds.includes(b.id) ? 1 : 0;
      if (aStarter !== bStarter) return bStarter - aStarter;
      return b.ovr - a.ovr;
    });

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="bg-[#121C25] border border-white/8 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
            {FORMATIONS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => handleFormationChange(fmt)}
                className={`px-3 py-1.5 rounded-md font-mono-num text-xs font-semibold transition-colors whitespace-nowrap ${
                  career.formation === fmt
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
            {MENTALITIES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => onUpdateCareer({ ...career, mentality: m.value })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  career.mentality === m.value
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-300 font-mono-num">
            OVR <span className="font-bold text-emerald-400">{ratings.overall}</span> · ATT {ratings.attack} · MID {ratings.midfield} · DEF {ratings.defense}
          </div>
          <button
            type="button"
            onClick={handleAutoPick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
            Best XI
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-4 py-2.5 rounded-lg text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Interactive Pitch + Bench Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 2D Football Pitch */}
        <div className="lg:col-span-7 bg-[#121C25] border border-white/8 rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl font-bold text-white">
              Tactical Pitch ({career.formation})
            </h2>
            <span className="text-xs text-slate-400">
              {selectedSwapId
                ? 'Select second player to swap positions'
                : 'Click any player to swap'}
            </span>
          </div>

          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-xl pitch-surface border border-white/15 overflow-hidden select-none">
            {/* SVG Pitch Lines */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
            >
              <rect x="4" y="4" width="92" height="92" fill="none" stroke="white" strokeWidth="0.6" />
              <line x1="4" y1="50" x2="96" y2="50" stroke="white" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="10" fill="none" stroke="white" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="0.8" fill="white" />
              <rect x="24" y="4" width="52" height="14" fill="none" stroke="white" strokeWidth="0.5" />
              <rect x="24" y="82" width="52" height="14" fill="none" stroke="white" strokeWidth="0.5" />
            </svg>

            {/* Starter Nodes */}
            {slots.map((slot, idx) => {
              const player = starters[idx];
              if (!player) return null;
              const isSelected = selectedSwapId === player.id;
              const outOfPos = player.position !== slot.position;
              return (
                <button
                  key={`${slot.index}_${player.id}`}
                  type="button"
                  onClick={() => handlePlayerClickForSwap(player.id)}
                  style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition-transform duration-150 focus:outline-none ${
                    isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'
                  }`}
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex flex-col items-center justify-center border-2 font-mono-num transition-colors ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white'
                        : player.isLegend
                        ? 'bg-amber-600 text-white border-amber-300'
                        : outOfPos
                        ? 'bg-rose-900/90 text-white border-rose-400'
                        : 'bg-[#0B1218]/90 text-white border-emerald-400'
                    }`}
                  >
                    <span className="text-xs font-bold leading-none">{player.ovr}</span>
                    <span className="text-[9px] opacity-80 leading-none mt-0.5">{slot.label}</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-[#0B1218]/85 text-[10px] font-medium text-white max-w-[82px] truncate border border-white/10">
                    {player.name.split(' ').slice(-1)[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Substitutes Bench */}
        <div className="lg:col-span-5 bg-[#121C25] border border-white/8 rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl font-bold text-white">
              Substitutes &amp; Reserves ({bench.length})
            </h2>
            <span className="text-xs font-mono-num text-amber-400">
              Drinks: {career.infiniteEuro ? '∞' : career.items.energyDrinks}
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[420px] pr-1">
            {bench.map((player) => {
              const isSelected = selectedSwapId === player.id;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => handlePlayerClickForSwap(player.id)}
                  className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400'
                      : 'bg-[#0B1218]/70 border-white/8 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num text-xs font-bold w-8 text-center py-1 rounded bg-[#17232E] text-emerald-400 shrink-0">
                      {player.position}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {player.name}
                        {player.isLegend && (
                          <Sparkles className="inline w-3.5 h-3.5 text-amber-400 ml-1.5" />
                        )}
                      </p>
                      <p className="text-xs text-slate-400 font-mono-num">
                        Age {player.age} · Stamina {player.stamina}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-num text-base font-bold text-white">
                      {player.ovr}
                    </span>
                    <ArrowLeftRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Squad Roster Management Table */}
      <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-white">
            Full Squad Roster ({career.squad.length} Players)
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[#0B1218] border border-white/8 rounded-lg">
            {(['ALL', 'GK', 'DEF', 'MID', 'FWD'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosFilter(pos)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  posFilter === pos
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 border-b border-white/8">
                <th className="py-2.5 pr-3 font-medium">Role</th>
                <th className="py-2.5 pr-3 font-medium">Player</th>
                <th className="py-2.5 px-2 text-right font-medium">Age</th>
                <th className="py-2.5 px-2 text-right font-medium">OVR</th>
                <th className="py-2.5 px-2 text-right font-medium">Stamina</th>
                <th className="py-2.5 px-2 text-right font-medium">Goals</th>
                <th className="py-2.5 px-2 text-right font-medium">Value</th>
                <th className="py-2.5 px-2 text-right font-medium">Contract</th>
                <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredSquad.map((player) => {
                const isStarter = career.starterIds.includes(player.id);
                return (
                  <tr key={player.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-3 font-mono-num text-xs">
                      <span className={isStarter ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                        {isStarter ? 'XI' : 'SUB'} · {player.position}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">
                        {player.name}
                        {player.isLegend && (
                          <span className="ml-2 text-[11px] font-medium text-amber-400">Legend</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        {player.nationality} · PAC {player.pace} / SHO {player.shooting} / PAS {player.passing}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300">
                      {player.age}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num font-bold text-white">
                      {player.ovr}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num">
                      <span className={player.stamina < 70 ? 'text-amber-400' : 'text-emerald-400'}>
                        {player.stamina}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300">
                      {player.goals}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-amber-400">
                      {formatEuro(player.marketValue)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num text-slate-300">
                      {player.contractYears}y
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Train (+1 OVR)"
                          onClick={() => handleTrainPlayer(player)}
                          className="p-1.5 rounded bg-[#17232E] hover:bg-emerald-600/30 border border-white/10 text-emerald-400 transition-colors"
                        >
                          <Dumbbell className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Restore Stamina"
                          onClick={() => handleUseEnergyDrink(player)}
                          className="p-1.5 rounded bg-[#17232E] hover:bg-sky-600/30 border border-white/10 text-sky-400 transition-colors"
                        >
                          <BatteryCharging className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Renew Contract"
                          onClick={() => handleRenewContract(player)}
                          className="p-1.5 rounded bg-[#17232E] hover:bg-amber-600/30 border border-white/10 text-amber-400 transition-colors"
                        >
                          <FileSignature className="w-3.5 h-3.5" />
                        </button>
                        {career.squad.length > 14 && (
                          <button
                            type="button"
                            onClick={() => onSellPlayer(player)}
                            className="px-2 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-medium transition-colors whitespace-nowrap"
                          >
                            Sell
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
