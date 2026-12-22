import React from 'react';
import { Radar } from 'lucide-react';

export function RadarMinimap({ bees, lookYaw = 0 }) {
  const activeBees = (bees || []).filter((b) => !b.dying);

  return (
    <div className="pointer-events-none fixed left-3 bottom-32 sm:left-5 sm:bottom-28 z-20 flex flex-col items-center">
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full hud-cyan-glass border-2 border-cyan-400/50 shadow-[0_0_20px_rgba(6,182,212,0.25)] overflow-hidden flex items-center justify-center">
        {/* Concentric Radar Rings */}
        <div className="absolute inset-2 rounded-full border border-cyan-500/25" />
        <div className="absolute inset-5 rounded-full border border-cyan-500/20" />
        <div className="absolute w-full h-px bg-cyan-500/25" />
        <div className="absolute h-full w-px bg-cyan-500/25" />

        {/* Player View Cone Indicator */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transform: `rotate(${(-lookYaw * 180) / Math.PI}deg)` }}
        >
          <div
            className="w-0 h-0 border-l-[14px] border-r-[14px] border-b-[26px] border-l-transparent border-r-transparent border-b-cyan-400/25 -translate-y-3"
          />
        </div>

        {/* Center Player Dot */}
        <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_6px_#67e8f9] z-10" />

        {/* Bee Blips */}
        {activeBees.map((bee) => {
          const maxRange = 16;
          const normX = Math.max(-1, Math.min(1, bee.position.x / maxRange));
          const normZ = Math.max(-1, Math.min(1, bee.position.z / maxRange));
          const leftPct = 50 + normX * 42;
          const topPct = 50 + normZ * 42;

          const dotColor =
            bee.type === 'BOSS'
              ? 'bg-purple-400 w-2.5 h-2.5 animate-ping'
              : bee.type === 'EXPLOSIVE'
              ? 'bg-red-500 w-2 h-2'
              : bee.type === 'GIANT'
              ? 'bg-orange-400 w-2 h-2'
              : 'bg-yellow-400 w-1.5 h-1.5';

          return (
            <span
              key={bee.id}
              className={`absolute rounded-full -translate-x-1/2 -translate-y-1/2 ${dotColor}`}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            />
          );
        })}
      </div>
      <span className="mt-1 text-[9px] font-display font-bold tracking-widest uppercase text-cyan-300/90 flex items-center gap-1">
        <Radar className="w-3 h-3" /> SWARM RADAR
      </span>
    </div>
  );
}
