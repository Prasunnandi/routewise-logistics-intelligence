import React from 'react';
import { Users, Star, Award, ShieldCheck, TrendingUp } from 'lucide-react';

export default function DriverPerformanceView() {
  const drivers = [
    { name: "Marcus Vance", id: "DRV-101", rating: 4.8, trips: 142, onTimePct: 94.2, avgSpeedKmh: 72.4, status: "ON_DUTY" },
    { name: "Sarah Jenkins", id: "DRV-102", rating: 4.9, trips: 198, onTimePct: 98.6, avgSpeedKmh: 68.1, status: "ON_DUTY" },
    { name: "Carlos Ortiz", id: "DRV-103", rating: 4.6, trips: 89, onTimePct: 88.0, avgSpeedKmh: 64.5, status: "REST_PERIOD" },
    { name: "David Chen", id: "DRV-104", rating: 4.7, trips: 115, onTimePct: 91.4, avgSpeedKmh: 69.2, status: "ON_DUTY" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Users className="h-5 w-5 text-indigo-400" /> Driver Performance & Safety Roster
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Historical linehaul delivery adherence, safety compliance, and fuel efficiency metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {drivers.map(drv => (
          <div key={drv.id} className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {drv.id}
                </span>
                <div className="flex items-center gap-1 text-xs text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  <Star className="h-3 w-3 fill-amber-400" />
                  <span>{drv.rating}</span>
                </div>
              </div>
              <h3 className="text-base font-bold text-white mt-2">{drv.name}</h3>
              <p className="text-[11px] text-slate-400">{drv.trips} Total Linehauls Completed</p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>On-Time SLA:</span>
                <strong className="text-emerald-400 font-mono">{drv.onTimePct}%</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Avg Linehaul Speed:</span>
                <strong className="text-slate-200 font-mono">{drv.avgSpeedKmh} km/h</strong>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 pt-1">
                <ShieldCheck className="h-3.5 w-3.5" /> DOT Safety Certified
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
