import React, { useState } from 'react';
import { Building2, Crown, HeartPulse, Sparkles, TrendingUp, Users } from 'lucide-react';
import { CareerState } from '../types/game';
import { formatEuro, getFacilityUpgradeCost, getStadiumCapacity } from '../utils/engine';
import { LEAGUES } from '../data/leaguesAndClubs';
import { soundFx } from '../utils/sound';

interface StadiumViewProps {
  career: CareerState;
  isOwner: boolean;
  onUpdateCareer: (next: CareerState) => void;
}

type FacilityKey =
  | 'stadiumLevel'
  | 'trainingLevel'
  | 'academyLevel'
  | 'medicalLevel'
  | 'sponsorLevel';

export const StadiumView: React.FC<StadiumViewProps> = ({
  career,
  isOwner,
  onUpdateCareer,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const league = LEAGUES.find((l) => l.id === career.leagueId);
  const club = league?.clubs.find((c) => c.id === career.clubId);
  const capacity = getStadiumCapacity(club?.baseCapacity || 45000, career.stadiumLevel);
  const matchdayTicketIncome = capacity * (38 + career.stadiumLevel * 5);
  const sponsorIncome = 1200000 + career.sponsorLevel * 950000;

  const facilities: Array<{
    key: FacilityKey;
    title: string;
    desc: string;
    level: number;
    baseCost: number;
    effect: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'stadiumLevel',
      title: career.stadiumName,
      desc: 'Expand seating tiers, VIP skyboxes, and matchday hospitality.',
      level: career.stadiumLevel,
      baseCost: 12000000,
      effect: `${capacity.toLocaleString('en-US')} capacity · ${formatEuro(matchdayTicketIncome)}/home match`,
      icon: <Building2 className="w-5 h-5 text-emerald-400" />,
    },
    {
      key: 'trainingLevel',
      title: 'Training Complex',
      desc: 'Improves seasonal player OVR growth and tactical sharpness.',
      level: career.trainingLevel,
      baseCost: 7500000,
      effect: `+${career.trainingLevel * 2}% training efficiency`,
      icon: <TrendingUp className="w-5 h-5 text-sky-400" />,
    },
    {
      key: 'academyLevel',
      title: 'Youth Academy',
      desc: 'Produces higher OVR wonderkids when scouting academy graduates.',
      level: career.academyLevel,
      baseCost: 7000000,
      effect: `Potential up to ${Math.min(92, 74 + career.academyLevel * 2)} OVR`,
      icon: <Users className="w-5 h-5 text-amber-400" />,
    },
    {
      key: 'medicalLevel',
      title: 'Medical & Recovery Lab',
      desc: 'Accelerates post-match stamina recovery for all squad members.',
      level: career.medicalLevel,
      baseCost: 6500000,
      effect: `+${6 + career.medicalLevel * 2}% stamina recovery per matchday`,
      icon: <HeartPulse className="w-5 h-5 text-rose-400" />,
    },
    {
      key: 'sponsorLevel',
      title: 'Global Commercial Partners',
      desc: 'Unlocks higher shirt & stadium naming Euro payouts every round.',
      level: career.sponsorLevel,
      baseCost: 8500000,
      effect: `${formatEuro(sponsorIncome)} guaranteed per matchday`,
      icon: <Sparkles className="w-5 h-5 text-amber-400" />,
    },
  ];

  const handleUpgrade = (key: FacilityKey, title: string, level: number, baseCost: number) => {
    if (level >= 10) return;
    const cost = career.infiniteEuro ? 0 : getFacilityUpgradeCost(level, baseCost);
    if (!career.infiniteEuro && career.budgetEuro < cost) {
      setNotice(`Need ${formatEuro(cost)} to upgrade ${title}.`);
      setTimeout(() => setNotice(null), 2600);
      return;
    }
    soundFx.playCash();
    onUpdateCareer({
      ...career,
      budgetEuro: career.infiniteEuro ? career.budgetEuro : career.budgetEuro - cost,
      [key]: level + 1,
      recentFinances: [
        {
          id: `upg_${key}_${Date.now()}`,
          label: `Upgraded ${title} to Lv.${level + 1}`,
          amount: -cost,
          matchday: career.currentMatchday,
        },
        ...career.recentFinances.slice(0, 14),
      ],
    });
    setNotice(`${title} upgraded to Level ${level + 1}!`);
    setTimeout(() => setNotice(null), 2600);
  };

  const handleBuyItem = (itemKey: 'energyDrinks' | 'scoutPasses', label: string, price: number) => {
    const cost = career.infiniteEuro ? 0 : price;
    if (!career.infiniteEuro && career.budgetEuro < cost) {
      setNotice(`Insufficient Euro for ${label}.`);
      setTimeout(() => setNotice(null), 2500);
      return;
    }
    soundFx.playCash();
    onUpdateCareer({
      ...career,
      budgetEuro: career.infiniteEuro ? career.budgetEuro : career.budgetEuro - cost,
      items: {
        ...career.items,
        [itemKey]: career.items[itemKey] + 3,
      },
    });
    setNotice(`Purchased +3 ${label}`);
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Stadium Visual Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121C25] min-h-[240px] flex items-end">
        <img
          src="/src/assets/images/stadium_arena_modern_1796387978465.jpg"
          alt="Club Stadium Interior"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1218] via-[#0B1218]/65 to-transparent" />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Home Ground &amp; Infrastructure · Level {career.stadiumLevel}/10
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              {career.stadiumName}
            </h1>
            <p className="text-sm text-slate-300 mt-1 font-mono-num">
              Capacity {capacity.toLocaleString('en-US')} seats · Matchday Revenue {formatEuro(matchdayTicketIncome + sponsorIncome)}
            </p>
          </div>
          {isOwner && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Crown className="w-4 h-4" />
              {career.infiniteEuro ? 'All Upgrades €0 for Owner' : 'Owner Privileges Ready'}
            </div>
          )}
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-4 py-2.5 rounded-lg text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Facility Upgrade Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {facilities.map((fac) => {
          const isMax = fac.level >= 10;
          const cost = career.infiniteEuro ? 0 : getFacilityUpgradeCost(fac.level, fac.baseCost);
          const canAfford = career.infiniteEuro || career.budgetEuro >= cost;
          return (
            <div
              key={fac.key}
              className="bg-[#121C25] border border-white/8 rounded-xl p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-[#0B1218] border border-white/8">
                      {fac.icon}
                    </div>
                    <div>
                      <h2 className="font-semibold text-base text-white">{fac.title}</h2>
                      <p className="font-mono-num text-xs text-emerald-400">
                        Level {fac.level} / 10
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{fac.desc}</p>

                <div className="h-1.5 rounded-full bg-[#0B1218] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${fac.level * 10}%` }}
                  />
                </div>

                <p className="text-xs text-slate-200 font-mono-num">{fac.effect}</p>
              </div>

              <button
                type="button"
                disabled={isMax || !canAfford}
                onClick={() => handleUpgrade(fac.key, fac.title, fac.level, fac.baseCost)}
                className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                  isMax
                    ? 'bg-white/5 text-slate-400 cursor-default'
                    : canAfford
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isMax
                  ? 'Maximum Level Reached'
                  : cost === 0
                  ? 'Upgrade Free (Owner)'
                  : `Upgrade · ${formatEuro(cost)}`}
              </button>
            </div>
          );
        })}

        {/* Club Supply Store */}
        <div className="bg-[#121C25] border border-white/8 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">Club Supply Packs</h2>
            <p className="text-xs text-slate-400">
              Purchase instant stamina drinks and youth scout passes for your campaign.
            </p>
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#0B1218] border border-white/6">
                <div>
                  <p className="text-xs font-semibold text-white">3x Energy Drinks</p>
                  <p className="text-[11px] text-slate-400 font-mono-num">
                    Owned: {career.infiniteEuro ? '∞' : career.items.energyDrinks}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBuyItem('energyDrinks', 'Energy Drinks', 1500000)}
                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {career.infiniteEuro ? '€0' : '€1.5M'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#0B1218] border border-white/6">
                <div>
                  <p className="text-xs font-semibold text-white">3x Youth Scout Passes</p>
                  <p className="text-[11px] text-slate-400 font-mono-num">
                    Owned: {career.infiniteEuro ? '∞' : career.items.scoutPasses}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBuyItem('scoutPasses', 'Scout Passes', 3000000)}
                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {career.infiniteEuro ? '€0' : '€3.0M'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
