import React, { useState } from 'react';
import {
  BatteryCharging,
  Building2,
  Coins,
  Crown,
  Plus,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { WORLD_LEGENDS } from '../data/leaguesAndClubs';
import { CareerState, Player, Position } from '../types/game';
import { formatEuroFull } from '../utils/engine';
import { soundFx } from '../utils/sound';

interface OwnerConsoleViewProps {
  career: CareerState;
  ownerEmail: string;
  onUpdateCareer: (next: CareerState) => void;
  onInstantWinMatchday: () => void;
}

export const OwnerConsoleView: React.FC<OwnerConsoleViewProps> = ({
  career,
  ownerEmail,
  onUpdateCareer,
  onInstantWinMatchday,
}) => {
  const [customEuro, setCustomEuro] = useState('500000000');
  const [newPlayerName, setNewPlayerName] = useState('Zuya Wonderkid');
  const [newPlayerNat, setNewPlayerNat] = useState('Indonesia');
  const [newPlayerPos, setNewPlayerPos] = useState<Position>('FWD');
  const [newPlayerOvr, setNewPlayerOvr] = useState(99);
  const [selectedEditPlayerId, setSelectedEditPlayerId] = useState<string>(
    career.squad[0]?.id || ''
  );
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const selectedPlayer = career.squad.find((p) => p.id === selectedEditPlayerId) || career.squad[0];

  const handleInjectEuro = (amount: number) => {
    soundFx.playCash();
    const nextBudget = Math.min(999999999999, career.budgetEuro + amount);
    onUpdateCareer({
      ...career,
      budgetEuro: nextBudget,
      recentFinances: [
        {
          id: `owner_inj_${Date.now()}`,
          label: 'Owner Treasury Injection',
          amount,
          matchday: career.currentMatchday,
        },
        ...career.recentFinances.slice(0, 14),
      ],
    });
    notify(`Injected +€${amount.toLocaleString('en-US')} into Club Treasury`);
  };

  const handleToggleInfiniteEuro = () => {
    soundFx.playCash();
    const nextInf = !career.infiniteEuro;
    onUpdateCareer({
      ...career,
      infiniteEuro: nextInf,
      ownerFreeTransfers: nextInf ? true : career.ownerFreeTransfers,
      budgetEuro: nextInf ? 999999999999 : Math.max(career.budgetEuro, 500000000),
    });
    notify(nextInf ? 'Unlimited Euro Mode (€ ∞) Activated!' : 'Standard Euro Counter Restored');
  };

  const handleMaxFacilities = () => {
    soundFx.playCash();
    onUpdateCareer({
      ...career,
      stadiumLevel: 10,
      trainingLevel: 10,
      academyLevel: 10,
      medicalLevel: 10,
      sponsorLevel: 10,
      items: {
        energyDrinks: 99,
        goldenBoots: 99,
        contractBoosts: 99,
        scoutPasses: 99,
      },
    });
    notify('All Stadium & Club Infrastructure upgraded to Level 10 + 99x Items granted!');
  };

  const handleHealAndMaxSquad = () => {
    onUpdateCareer({
      ...career,
      squad: career.squad.map((p) => ({
        ...p,
        stamina: 100,
        morale: 100,
        contractYears: 5,
      })),
    });
    notify('All squad players healed to 100% Stamina, 100% Morale, and 5-year contracts!');
  };

  const handleUnlockAllLegends = () => {
    soundFx.playGoal();
    const existingIds = new Set(career.squad.map((p) => p.id));
    const missingLegends = WORLD_LEGENDS.filter((leg) => !existingIds.has(leg.id)).map((leg) => ({
      ...leg,
      clubId: career.clubId,
      stamina: 100,
      morale: 100,
      contractYears: 5,
    }));

    if (missingLegends.length === 0) {
      notify('All World Legends are already in your squad!');
      return;
    }

    const addedIds = new Set(missingLegends.map((m) => m.id));
    onUpdateCareer({
      ...career,
      squad: [...missingLegends, ...career.squad],
      benchIds: [...missingLegends.map((m) => m.id), ...career.benchIds],
      marketPool: career.marketPool.filter((m) => !addedIds.has(m.id)),
    });
    notify(`Unlocked ${missingLegends.length} World Legends (94–99 OVR) into your squad for €0!`);
  };

  const handleCreateCustomPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    soundFx.playGoal();

    const customPlayer: Player = {
      id: `owner_custom_${Date.now()}`,
      name: trimmed.slice(0, 40),
      nationality: newPlayerNat.trim() || 'Indonesia',
      age: 19,
      position: newPlayerPos,
      ovr: newPlayerOvr,
      pace: newPlayerOvr,
      shooting: newPlayerPos === 'GK' ? 45 : newPlayerOvr,
      passing: newPlayerOvr,
      defending: newPlayerPos === 'FWD' ? 65 : newPlayerOvr,
      stamina: 100,
      morale: 100,
      marketValue: 250000000,
      wage: 1,
      contractYears: 5,
      goals: 0,
      assists: 0,
      isLegend: true,
      clubId: career.clubId,
    };

    onUpdateCareer({
      ...career,
      squad: [customPlayer, ...career.squad],
      benchIds: [customPlayer.id, ...career.benchIds],
    });
    setSelectedEditPlayerId(customPlayer.id);
    notify(`Created ${customPlayer.name} (${customPlayer.ovr} OVR ${customPlayer.position})!`);
  };

  const handleEditPlayerOvr = (playerId: string, nextOvr: number) => {
    const clamped = Math.min(99, Math.max(50, nextOvr));
    onUpdateCareer({
      ...career,
      squad: career.squad.map((p) =>
        p.id === playerId
          ? {
              ...p,
              ovr: clamped,
              pace: Math.max(p.pace, clamped - 2),
              shooting: p.position === 'GK' ? p.shooting : Math.max(p.shooting, clamped - 2),
              passing: Math.max(p.passing, clamped - 2),
              defending: p.position === 'FWD' ? p.defending : Math.max(p.defending, clamped - 2),
            }
          : p
      ),
    });
  };

  const handleBoostEntireSquad99 = () => {
    soundFx.playGoal();
    onUpdateCareer({
      ...career,
      squad: career.squad.map((p) => ({
        ...p,
        ovr: 99,
        pace: 99,
        shooting: p.position === 'GK' ? 50 : 99,
        passing: 99,
        defending: p.position === 'FWD' ? 75 : 99,
        stamina: 100,
        morale: 100,
      })),
    });
    notify('Every player in your squad boosted to 99 OVR!');
  };

  return (
    <div className="space-y-6">
      {/* Owner Vault Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1A1610] via-[#171C24] to-[#121C25] border border-amber-500/35 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              Verified Game Creator Access · {ownerEmail}
            </div>
            <h1 className="font-display text-3xl font-bold text-white mt-0.5">
              Owner Admin Console
            </h1>
            <p className="text-sm text-slate-300">
              Full control over club Euro treasury, infrastructure, World Legends, player attributes, and match results.
            </p>
          </div>
        </div>

        <div className="text-left lg:text-right shrink-0">
          <p className="text-xs text-slate-400">Current Treasury</p>
          <p className="font-mono-num text-2xl font-bold text-amber-400">
            {formatEuroFull(career.budgetEuro, career.infiniteEuro)}
          </p>
        </div>
      </div>

      {toast && (
        <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 px-4 py-3 rounded-lg text-xs font-semibold">
          {toast}
        </div>
      )}

      {/* Grid: Treasury Vault + Quick God-Mode Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Euro Treasury Vault */}
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Coins className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-xl font-bold text-white">Unlimited Euro Vault</h2>
            </div>
            <button
              type="button"
              onClick={handleToggleInfiniteEuro}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                career.infiniteEuro
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#17232E] border border-white/15 text-slate-200 hover:bg-[#213140]'
              }`}
            >
              {career.infiniteEuro ? 'Infinite Euro: ON' : 'Enable Infinite €∞'}
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Inject unlimited Euro funds directly into your club account or keep Infinite Euro enabled so every transfer and upgrade costs €0.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: '+€50M', val: 50_000_000 },
              { label: '+€250M', val: 250_000_000 },
              { label: '+€1B', val: 1_000_000_000 },
              { label: '+€10B', val: 10_000_000_000 },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleInjectEuro(btn.val)}
                className="py-2.5 px-3 rounded-lg bg-[#0B1218] hover:bg-amber-500/15 border border-amber-500/25 font-mono-num text-xs font-bold text-amber-300 transition-colors"
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              min={1000}
              max={999999999999}
              value={customEuro}
              onChange={(e) => setCustomEuro(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-[#0B1218] border border-white/10 font-mono-num text-sm text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => handleInjectEuro(Math.max(0, Number(customEuro) || 0))}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap"
            >
              Inject Custom €
            </button>
          </div>
        </div>

        {/* Instant Club & Match Overrides */}
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Zap className="w-5 h-5 text-emerald-400" />
            <h2 className="font-display text-xl font-bold text-white">Club &amp; Match God Mode</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleMaxFacilities}
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#0B1218] hover:bg-emerald-500/15 border border-white/10 text-xs font-semibold text-white transition-colors"
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              Max All Facilities (Lv.10)
            </button>

            <button
              type="button"
              onClick={handleUnlockAllLegends}
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#0B1218] hover:bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              Unlock All Legends (€0)
            </button>

            <button
              type="button"
              onClick={handleHealAndMaxSquad}
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#0B1218] hover:bg-sky-500/15 border border-white/10 text-xs font-semibold text-white transition-colors"
            >
              <BatteryCharging className="w-4 h-4 text-sky-400" />
              100% Stamina &amp; Morale
            </button>

            <button
              type="button"
              onClick={handleBoostEntireSquad99}
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#0B1218] hover:bg-amber-500/15 border border-white/10 text-xs font-semibold text-white transition-colors"
            >
              <Crown className="w-4 h-4 text-amber-400" />
              Boost All Squad to 99 OVR
            </button>
          </div>

          <div className="pt-2 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateCareer({
                    ...career,
                    ownerFreeTransfers: !career.ownerFreeTransfers,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  career.ownerFreeTransfers
                    ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#0B1218] border-white/10 text-slate-400'
                }`}
              >
                Free Transfers: {career.ownerFreeTransfers ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateCareer({
                    ...career,
                    ownerVictoryBoost: !career.ownerVictoryBoost,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  career.ownerVictoryBoost
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-[#0B1218] border-white/10 text-slate-400'
                }`}
              >
                Victory Boost: {career.ownerVictoryBoost ? 'ON' : 'OFF'}
              </button>
            </div>

            {career.currentMatchday <= career.totalMatchdays && (
              <button
                type="button"
                onClick={onInstantWinMatchday}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <Trophy className="w-3.5 h-3.5" />
                Auto-Win Next Match (5-0)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Custom Superstar Generator + Player Rating Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Custom Superstar */}
        <form
          onSubmit={handleCreateCustomPlayer}
          className="bg-[#121C25] border border-white/8 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Plus className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-xl font-bold text-white">Create Custom Superstar</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Player Name</label>
              <input
                type="text"
                maxLength={40}
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1218] border border-white/10 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Nationality</label>
              <input
                type="text"
                maxLength={32}
                value={newPlayerNat}
                onChange={(e) => setNewPlayerNat(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1218] border border-white/10 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="space-y-1">
              <label className="text-xs text-slate-400">Position</label>
              <select
                value={newPlayerPos}
                onChange={(e) => setNewPlayerPos(e.target.value as Position)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1218] border border-white/10 text-sm text-white focus:outline-none focus:border-amber-400"
              >
                <option value="FWD">FWD (Forward)</option>
                <option value="MID">MID (Midfielder)</option>
                <option value="DEF">DEF (Defender)</option>
                <option value="GK">GK (Goalkeeper)</option>
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Overall Rating</span>
                <span className="font-mono-num font-bold text-amber-400">{newPlayerOvr} OVR</span>
              </div>
              <input
                type="range"
                min={70}
                max={99}
                value={newPlayerOvr}
                onChange={(e) => setNewPlayerOvr(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
          >
            Spawn Player into Squad (€0)
          </button>
        </form>

        {/* Squad Player Attribute Editor */}
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <h2 className="font-display text-xl font-bold text-white">Squad Rating Editor</h2>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400">Select Squad Player</label>
            <select
              value={selectedPlayer?.id || ''}
              onChange={(e) => setSelectedEditPlayerId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0B1218] border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {career.squad.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.position} · {p.ovr} OVR)
                </option>
              ))}
            </select>
          </div>

          {selectedPlayer && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">Adjust OVR Rating</span>
                <span className="font-mono-num text-xl font-bold text-emerald-400">
                  {selectedPlayer.ovr} OVR
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={99}
                value={selectedPlayer.ovr}
                onChange={(e) => handleEditPlayerOvr(selectedPlayer.id, Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono-num pt-1">
                <div className="p-2 rounded bg-[#0B1218] border border-white/6">
                  <p className="text-slate-400 text-[10px]">PAC</p>
                  <p className="font-bold text-white">{selectedPlayer.pace}</p>
                </div>
                <div className="p-2 rounded bg-[#0B1218] border border-white/6">
                  <p className="text-slate-400 text-[10px]">SHO</p>
                  <p className="font-bold text-white">{selectedPlayer.shooting}</p>
                </div>
                <div className="p-2 rounded bg-[#0B1218] border border-white/6">
                  <p className="text-slate-400 text-[10px]">PAS</p>
                  <p className="font-bold text-white">{selectedPlayer.passing}</p>
                </div>
                <div className="p-2 rounded bg-[#0B1218] border border-white/6">
                  <p className="text-slate-400 text-[10px]">DEF</p>
                  <p className="font-bold text-white">{selectedPlayer.defending}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
