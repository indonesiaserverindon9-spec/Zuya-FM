import React, { useEffect, useRef, useState } from 'react';
import { Crown, FastForward, Pause, Play, Trophy, X } from 'lucide-react';
import { CareerState, Fixture, MatchEvent, Mentality } from '../types/game';
import { computeTeamRatings } from '../utils/engine';
import { soundFx } from '../utils/sound';

interface LiveMatchModalProps {
  career: CareerState;
  fixture: Fixture;
  isOwner: boolean;
  onComplete: (
    finishedFixture: Fixture,
    goalScorerIds: string[],
    assistPlayerIds: string[]
  ) => void;
  onClose: () => void;
}

export const LiveMatchModal: React.FC<LiveMatchModalProps> = ({
  career,
  fixture,
  isOwner,
  onComplete,
  onClose,
}) => {
  const userIsHome = fixture.homeClubId === career.clubId;
  const oppId = userIsHome ? fixture.awayClubId : fixture.homeClubId;
  const oppRating = career.standings.find((s) => s.clubId === oppId)?.rating || 80;
  const teamRatings = computeTeamRatings(career.squad, career.starterIds, career.formation);
  const starters = career.starterIds
    .map((id) => career.squad.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const [minute, setMinute] = useState(0);
  const [homeGoals, setHomeGoals] = useState(0);
  const [awayGoals, setAwayGoals] = useState(0);
  const [homeShots, setHomeShots] = useState(0);
  const [awayShots, setAwayShots] = useState(0);
  const [possessionHome, setPossessionHome] = useState(50);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [mentality, setMentality] = useState<Mentality>(career.mentality);
  const [speed, setSpeed] = useState<1 | 4>(1);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);

  const scorersRef = useRef<string[]>([]);
  const assistersRef = useRef<string[]>([]);

  useEffect(() => {
    soundFx.playWhistle();
  }, []);

  useEffect(() => {
    if (paused || finished) return;
    const intervalMs = speed === 4 ? 75 : 220;

    const timer = setInterval(() => {
      setMinute((prevMin) => {
        const nextMin = prevMin + 1;
        if (nextMin > 90) {
          setFinished(true);
          soundFx.playWhistle();
          return 90;
        }

        const mentalityBoost =
          mentality === 'gegenpress'
            ? 0.28
            : mentality === 'attacking'
            ? 0.16
            : mentality === 'defensive'
            ? -0.14
            : 0;

        const homeRating = userIsHome ? teamRatings.overall : oppRating;
        const awayRating = userIsHome ? oppRating : teamRatings.overall;

        const boostActive = isOwner && career.ownerVictoryBoost;
        const homePower = homeRating + 2 + (userIsHome ? mentalityBoost * 15 + (boostActive ? 35 : 0) : 0);
        const awayPower = awayRating + (!userIsHome ? mentalityBoost * 15 + (boostActive ? 35 : 0) : 0);

        const homeShare = Math.min(78, Math.max(22, Math.round(50 + (homePower - awayPower) * 1.1)));
        setPossessionHome(homeShare);

        // Evaluate goal or shot tick
        const homeGoalProb = (0.014 + Math.max(-0.008, (homePower - awayPower) * 0.0012)) * (boostActive && userIsHome ? 2.4 : 1);
        const awayGoalProb = (0.012 + Math.max(-0.008, (awayPower - homePower) * 0.0012)) * (boostActive && !userIsHome ? 2.4 : 1);

        const roll = Math.random();
        if (roll < homeGoalProb) {
          setHomeGoals((g) => g + 1);
          setHomeShots((s) => s + 1);
          soundFx.playGoal();
          if (userIsHome) {
            const attackers = starters.filter((p) => p.position === 'FWD' || p.position === 'MID');
            const pool = attackers.length ? attackers : starters;
            const scorer = pool[Math.floor(Math.random() * pool.length)];
            if (scorer) {
              scorersRef.current.push(scorer.id);
              const assister = starters[Math.floor(Math.random() * starters.length)];
              if (assister && assister.id !== scorer.id) assistersRef.current.push(assister.id);
              setEvents((ev) => [
                {
                  minute: nextMin,
                  type: 'goal',
                  team: 'home',
                  playerName: scorer.name,
                  detail: 'Goal! Powerful finish past the keeper.',
                },
                ...ev,
              ]);
            }
          } else {
            setEvents((ev) => [
              {
                minute: nextMin,
                type: 'goal',
                team: 'home',
                playerName: `${fixture.homeShort} Striker`,
                detail: 'Home side finds the net.',
              },
              ...ev,
            ]);
          }
        } else if (roll < homeGoalProb + awayGoalProb) {
          setAwayGoals((g) => g + 1);
          setAwayShots((s) => s + 1);
          soundFx.playGoal();
          if (!userIsHome) {
            const attackers = starters.filter((p) => p.position === 'FWD' || p.position === 'MID');
            const pool = attackers.length ? attackers : starters;
            const scorer = pool[Math.floor(Math.random() * pool.length)];
            if (scorer) {
              scorersRef.current.push(scorer.id);
              const assister = starters[Math.floor(Math.random() * starters.length)];
              if (assister && assister.id !== scorer.id) assistersRef.current.push(assister.id);
              setEvents((ev) => [
                {
                  minute: nextMin,
                  type: 'goal',
                  team: 'away',
                  playerName: scorer.name,
                  detail: 'Goal! Clinical away counter-attack.',
                },
                ...ev,
              ]);
            }
          } else {
            setEvents((ev) => [
              {
                minute: nextMin,
                type: 'goal',
                team: 'away',
                playerName: `${fixture.awayShort} Forward`,
                detail: 'Visitors break through on transition.',
              },
              ...ev,
            ]);
          }
        } else if (Math.random() < 0.08) {
          if (Math.random() * 100 < homeShare) setHomeShots((s) => s + 1);
          else setAwayShots((s) => s + 1);
        }

        return nextMin;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [paused, finished, speed, mentality, userIsHome, teamRatings.overall, oppRating, isOwner, career.ownerVictoryBoost, fixture.homeShort, fixture.awayShort, starters]);

  const handleFinishInstant = () => {
    setMinute(90);
    setFinished(true);
    soundFx.playWhistle();
  };

  const handleOwnerAddGoal = (forUser: boolean) => {
    if (!isOwner) return;
    soundFx.playGoal();
    const targetHome = (forUser && userIsHome) || (!forUser && !userIsHome);
    if (targetHome) setHomeGoals((g) => g + 1);
    else setAwayGoals((g) => g + 1);

    if (forUser && starters.length > 0) {
      const scorer = starters.find((p) => p.position === 'FWD') || starters[0];
      scorersRef.current.push(scorer.id);
      setEvents((ev) => [
        {
          minute: Math.max(1, minute),
          type: 'goal',
          team: userIsHome ? 'home' : 'away',
          playerName: scorer.name,
          detail: 'Owner Console Goal Override',
        },
        ...ev,
      ]);
    }
  };

  const handleConfirmResult = () => {
    onComplete(
      {
        ...fixture,
        homeGoals,
        awayGoals,
        played: true,
        events: [...events].reverse(),
      },
      scorersRef.current,
      assistersRef.current
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-[#121C25] border border-white/15 rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0E161E]">
          <div className="text-xs font-medium text-emerald-400">
            {career.leagueName} · Matchday {fixture.matchday}
          </div>
          <div className="font-mono-num text-sm font-bold text-white">
            {finished ? 'FULL TIME' : `${minute}'`}
          </div>
          {!finished ? (
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              aria-label="Close match"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <span className="text-xs text-slate-400">Final Whistle</span>
          )}
        </div>

        {/* Scoreboard */}
        <div className="px-6 py-6 bg-gradient-to-b from-[#15222E] to-[#121C25] border-b border-white/8">
          <div className="grid grid-cols-3 items-center gap-4 text-center">
            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {fixture.homeName}
              </p>
              <p className="text-xs text-slate-400">
                {userIsHome ? 'Your Club (Home)' : 'Home'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-4">
              <span className="font-mono-num text-4xl sm:text-5xl font-bold text-white">
                {homeGoals}
              </span>
              <span className="text-2xl text-slate-500">-</span>
              <span className="font-mono-num text-4xl sm:text-5xl font-bold text-white">
                {awayGoals}
              </span>
            </div>

            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {fixture.awayName}
              </p>
              <p className="text-xs text-slate-400">
                {!userIsHome ? 'Your Club (Away)' : 'Away'}
              </p>
            </div>
          </div>

          {/* Match Stats Bars */}
          <div className="mt-6 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono-num text-slate-300">
                <span>{possessionHome}%</span>
                <span className="text-slate-400">Possession</span>
                <span>{100 - possessionHome}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#0B1218] overflow-hidden flex">
                <div
                  className="bg-emerald-500 transition-all duration-200"
                  style={{ width: `${possessionHome}%` }}
                />
                <div
                  className="bg-sky-500 transition-all duration-200"
                  style={{ width: `${100 - possessionHome}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono-num text-slate-300">
                <span>{homeShots}</span>
                <span className="text-slate-400">Shots</span>
                <span>{awayShots}</span>
              </div>
              <div className="h-2 rounded-full bg-[#0B1218] overflow-hidden flex">
                <div
                  className="bg-emerald-500 transition-all duration-200"
                  style={{
                    width: `${
                      homeShots + awayShots === 0
                        ? 50
                        : (homeShots / (homeShots + awayShots)) * 100
                    }%`,
                  }}
                />
                <div
                  className="bg-sky-500 transition-all duration-200"
                  style={{
                    width: `${
                      homeShots + awayShots === 0
                        ? 50
                        : (awayShots / (homeShots + awayShots)) * 100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Controls & Commentary */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {!finished && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-white"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {paused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 4 : 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 font-mono-num text-xs font-semibold text-emerald-400"
                >
                  {speed}x Speed
                </button>
                <button
                  type="button"
                  onClick={handleFinishInstant}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-white/10 text-xs font-semibold text-slate-200"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  Skip to 90&apos;
                </button>
              </div>

              <div className="flex items-center gap-1 bg-[#0B1218] border border-white/8 rounded-lg p-1">
                {(['defensive', 'balanced', 'attacking', 'gegenpress'] as Mentality[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMentality(m)}
                    className={`px-2.5 py-1 rounded text-xs capitalize transition-colors ${
                      mentality === m
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Exclusive Owner Live Match Controls */}
          {isOwner && !finished && (
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Crown className="w-4 h-4" />
                Owner Live Match Control
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOwnerAddGoal(true)}
                  className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                >
                  +1 Goal My Club
                </button>
                <button
                  type="button"
                  onClick={() => handleOwnerAddGoal(false)}
                  className="px-3 py-1 rounded bg-[#17232E] hover:bg-[#1E2E3B] border border-white/15 text-slate-200 text-xs font-semibold"
                >
                  +1 Goal Opponent
                </button>
              </div>
            </div>
          )}

          {/* Match Events */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-400">Match Commentary</h3>
            {events.length === 0 ? (
              <div className="text-sm text-slate-500 py-6 text-center border border-dashed border-white/10 rounded-lg">
                Players are battling for midfield control...
              </div>
            ) : (
              <div className="space-y-2">
                {events.map((ev, idx) => (
                  <div
                    key={`${ev.minute}_${idx}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#0B1218] border border-white/6 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-xs font-bold text-emerald-400 w-8">
                        {ev.minute}&apos;
                      </span>
                      <div>
                        <p className="font-semibold text-white">{ev.playerName}</p>
                        <p className="text-xs text-slate-400">{ev.detail}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono-num text-slate-400">
                      {ev.team === 'home' ? fixture.homeShort : fixture.awayShort}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Action */}
        {finished && (
          <div className="px-6 py-4 border-t border-white/10 bg-[#0E161E] flex justify-end">
            <button
              type="button"
              onClick={handleConfirmResult}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              <Trophy className="w-4 h-4" />
              Save Matchday Result
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
