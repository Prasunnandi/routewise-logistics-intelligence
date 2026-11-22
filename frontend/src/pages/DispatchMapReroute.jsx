import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Zap, 
  AlertTriangle, 
  Compass, 
  Truck, 
  MapPin, 
  CheckCircle2, 
  RotateCw, 
  Clock, 
  Fuel, 
  Gauge, 
  Sparkles 
} from 'lucide-react';

export default function DispatchMapReroute({ onStatsUpdated }) {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [rerouting, setRerouting] = useState(false);
  const [rerouteNotification, setRerouteNotification] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await api.getRoutes();
      setRoutes(data || []);
      if (data?.length > 0) setSelectedRouteId(data[0].id);
    }
    load();
  }, []);

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  const handleReroute = async () => {
    if (!selectedRouteId) return;
    setRerouting(true);
    try {
      const res = await api.rerouteTrip(selectedRouteId);
      if (res.route) {
        setRoutes(routes.map(r => r.id === res.route.id ? res.route : r));
        setRerouteNotification(res.message);
      }
      if (onStatsUpdated) onStatsUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setRerouting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <Zap className="h-3 w-3" /> Standout Flagship Feature
              </span>
              <span className="text-xs text-slate-400">RouteWise Automated Telemetry & Dispatch Rerouting</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Delayed Shipment Flagging & Dynamic Route Re-Optimization
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-1">
              Continuously monitors driver highway telematics and geofenced transit progress to flag severe traffic delays and dispatch instantaneous alternative bypasses.
            </p>
          </div>
        </div>
      </div>

      {/* Reroute Alert Notification */}
      {rerouteNotification && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{rerouteNotification}</span>
          </div>
          <button onClick={() => setRerouteNotification(null)} className="text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Route Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {routes.map(r => {
          const isSelected = selectedRouteId === r.id;
          const isDelayed = r.status.includes('DELAYED');
          const isRerouted = r.status === 'REROUTED_OPTIMIZED';

          return (
            <div
              key={r.id}
              onClick={() => setSelectedRouteId(r.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all space-y-3 ${
                isSelected
                  ? 'bg-indigo-950/20 border-indigo-500/60 shadow-lg'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-400">{r.id}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  isDelayed ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse' :
                  isRerouted ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                  'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                }`}>
                  {r.status.replace(/_/g, ' ')}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">{r.name}</h3>
              <div className="text-xs text-slate-400 flex justify-between">
                <span>Driver: <strong className="text-slate-200">{r.driver}</strong></span>
                <span className={isDelayed ? 'text-rose-400 font-bold' : 'text-slate-300 font-mono'}>
                  +{r.estimatedDelayMinutes}m delay
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Route Comprehensive Dispatch Cockpit */}
      {selectedRoute && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Compass className="h-4 w-4 text-indigo-400" /> Active Linehaul Tracking Cockpit
              </div>
              <h3 className="text-lg font-bold text-white mt-1">{selectedRoute.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Driver: <strong className="text-slate-200">{selectedRoute.driver}</strong> • Vehicle VIN: <span className="font-mono">{selectedRoute.vehicleVin}</span>
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Total Distance & Progress</div>
              <div className="text-2xl font-black text-white font-mono mt-0.5">
                {selectedRoute.totalDistanceKm} km
              </div>
              <span className="text-[10px] text-indigo-400 uppercase tracking-wider font-semibold">
                {selectedRoute.progressPercent}% Transit Completed
              </span>
            </div>
          </div>

          {/* Visual Route Corridor Graph */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-6">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Transit Waypoints & Corridor Geofence
            </div>

            <div className="relative flex items-center justify-between">
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-emerald-500 to-indigo-500 z-0"
                style={{ width: `${selectedRoute.progressPercent}%` }}
              />

              {/* Origin */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 bg-slate-950">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-white mt-2">Origin</span>
                <span className="text-[10px] text-slate-400">{selectedRoute.origin.name}</span>
              </div>

              {/* Waypoint */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-10 w-10 rounded-full bg-indigo-500/30 border-2 border-indigo-400 flex items-center justify-center text-indigo-300 animate-pulse bg-slate-950">
                  <Truck className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-bold text-indigo-300 mt-2">Current GPS Fix</span>
                <span className="text-[10px] text-indigo-400 font-mono">{selectedRoute.currentLocation.name}</span>
              </div>

              {/* Destination */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-8 w-8 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-500 bg-slate-950">
                  <MapPin className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-300 mt-2">Destination</span>
                <span className="text-[10px] text-slate-400">{selectedRoute.destination.name}</span>
              </div>
            </div>

            {/* Live Telemetry Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800 text-xs">
              <div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1"><Gauge className="h-3 w-3" /> Ground Speed</div>
                <div className="font-bold text-white font-mono mt-0.5">{selectedRoute.telemetry.speedKmh} km/h</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel Burn Rate</div>
                <div className="font-bold text-slate-200 font-mono mt-0.5">{selectedRoute.telemetry.fuelBurnLph} L/h</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Tire Pressure</div>
                <div className="font-bold text-emerald-400 font-mono mt-0.5">{selectedRoute.telemetry.tirePressurePsi} PSI</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Engine Temp</div>
                <div className="font-bold text-slate-200 font-mono mt-0.5">{selectedRoute.telemetry.engineTempC}°C</div>
              </div>
            </div>
          </div>

          {/* Standout Feature Action Bar: Dynamic Rerouting */}
          {selectedRoute.rerouteAvailable ? (
            <div className="p-5 rounded-xl bg-gradient-to-r from-rose-950/40 via-slate-950 to-slate-950 border border-rose-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" /> Severe Delay Incident Detected (+{selectedRoute.estimatedDelayMinutes} mins)
                </div>
                <div className="text-sm font-bold text-white mt-1">
                  Cause: {selectedRoute.delayReason}
                </div>
                <div className="text-xs text-emerald-400 font-medium mt-0.5 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Re-Optimization: {selectedRoute.suggestedDetour}
                </div>
              </div>

              <button
                onClick={handleReroute}
                disabled={rerouting}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all disabled:opacity-50 shrink-0"
              >
                <RotateCw className={`h-4 w-4 ${rerouting ? 'animate-spin' : ''}`} />
                {rerouting ? 'Dispatching Bypass...' : 'Dispatch Automated Detour'}
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Linehaul is optimized on verified priority highway corridor.
              </span>
              <span className="font-mono text-emerald-400 font-semibold">Delay: {selectedRoute.estimatedDelayMinutes}m</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
