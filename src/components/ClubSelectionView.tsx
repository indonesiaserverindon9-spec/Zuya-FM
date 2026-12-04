import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Crown, LogIn, Shield, Users } from 'lucide-react';
import { LEAGUES } from '../data/leaguesAndClubs';
import { ClubTemplate, LeagueTemplate } from '../types/game';
import { formatEuro } from '../utils/engine';
import { PWAInstallButton } from './PWAInstallButton';

interface ClubSelectionViewProps {
  user: User | null;
  isOwner: boolean;
  hasSavedCareer: boolean;
  isLoadingCloud: boolean;
  onSelectClub: (league: LeagueTemplate, club: ClubTemplate) => void;
  onResumeCareer: () => void;
  onSignIn: () => void;
}

export const ClubSelectionView: React.FC<ClubSelectionViewProps> = ({
  user,
  isOwner,
  hasSavedCareer,
  isLoadingCloud,
  onSelectClub,
  onResumeCareer,
  onSignIn,
}) => {
  const [selectedLeagueId, setSelectedLeagueId] = useState<string>(LEAGUES[0].id);
  const activeLeague = LEAGUES.find((l) => l.id === selectedLeagueId) || LEAGUES[0];

  return (
    <div className="min-h-screen bg-[#0B1218] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Hero Arena Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121C25] min-h-[300px] flex items-end">
          <img
            src="/src/assets/images/hero_stadium_night_1796387978528.jpg"
            alt="Floodlit football stadium at night"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1218] via-[#0B1218]/70 to-[#0B1218]/30" />

          <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-start sm:items-center gap-5 max-w-2xl">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-amber-400/40 bg-[#0B1218] shrink-0">
                <img
                  src="/src/assets/images/crest_zuya_emblem_1796387979245.jpg"
                  alt="Zuya Football Manager Emblem"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-emerald-400 tracking-wide">
                  Club Management &amp; Tactical Simulator
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-none text-balance">
                  Zuya Football Manager
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Build your squad, command matchday formations, sign world legends, expand your stadium, and dominate six global leagues.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <PWAInstallButton variant="button" />

              {hasSavedCareer && (
                <button
                  type="button"
                  onClick={onResumeCareer}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Continue Career
                </button>
              )}

              {!user ? (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={isLoadingCloud}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/15 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4 text-amber-400" />
                  Sign In with Google
                </button>
              ) : (
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#17232E] border border-white/10 text-sm">
                  {isOwner ? (
                    <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="font-medium text-slate-100 truncate max-w-[200px]">
                    {user.displayName || user.email}
                  </span>
                  {isOwner && (
                    <span className="text-xs font-semibold text-amber-400">
                      · Owner Verified
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Owner Info Strip if signed in as Owner */}
        {isOwner && (
          <div className="rounded-xl bg-[#161F28] border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-sm">
                <span className="font-semibold text-amber-300">Owner Mode Active</span>
                <span className="text-slate-400 mx-2">·</span>
                <span className="text-slate-300">
                  Selecting any club starts with Unlimited Euro (€ ∞), €0 transfers, and full Admin Console privileges.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* League Selector Tabs */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Select Your Club
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {activeLeague.name} · {activeLeague.country} · Champion Prize {formatEuro(activeLeague.prizePool)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#121C25] border border-white/8 rounded-lg">
              {LEAGUES.map((league) => {
                const active = league.id === activeLeague.id;
                return (
                  <button
                    key={league.id}
                    type="button"
                    onClick={() => setSelectedLeagueId(league.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    }`}
                  >
                    {league.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Club Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activeLeague.clubs.map((club) => (
              <div
                key={club.id}
                className="bg-[#121C25] border border-white/8 hover:border-emerald-500/50 rounded-xl p-5 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-lg flex items-center justify-center font-display font-bold text-base tracking-wide border border-white/15 shrink-0"
                        style={{
                          backgroundColor: club.primaryColor,
                          color: club.primaryColor === '#F8FAFC' || club.primaryColor === '#E2E8F0' || club.primaryColor === '#FACC15' || club.primaryColor === '#EAB308' ? '#0F172A' : '#FFFFFF',
                        }}
                      >
                        {club.shortName}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-base text-white truncate">
                          {club.name}
                        </h3>
                        <p className="text-xs text-slate-400 truncate">
                          {club.stadiumName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-num text-lg font-bold text-emerald-400">
                        {club.rating}
                      </span>
                      <p className="text-[11px] text-slate-500">OVR</p>
                    </div>
                  </div>

                  {/* Line Ratings */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/8 text-center">
                    <div>
                      <p className="text-[11px] text-slate-400">Attack</p>
                      <p className="font-mono-num text-sm font-semibold text-slate-100">{club.attack}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Midfield</p>
                      <p className="font-mono-num text-sm font-semibold text-slate-100">{club.midfield}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Defense</p>
                      <p className="font-mono-num text-sm font-semibold text-slate-100">{club.defense}</p>
                    </div>
                  </div>

                  {/* Budget & Capacity */}
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/8">
                    <span>Budget</span>
                    <span className="font-mono-num font-semibold text-amber-400">
                      {isOwner ? '€ ∞ (Owner)' : formatEuro(club.startingBudget)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectClub(activeLeague, club)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Shield className="w-4 h-4" />
                  Manage Club
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
