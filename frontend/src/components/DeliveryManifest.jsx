import React, { useState } from 'react';
import {
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  Camera,
  Upload,
  FileCheck,
  Phone,
  Navigation,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Package,
  Sparkles,
  Signature,
  Download,
  Filter
} from 'lucide-react';

const INITIAL_STOPS = [
  {
    stopNumber: 1,
    id: 'ST-101',
    recipient: 'BioHealth Laboratories Corp',
    address: '450 Lexington Ave, Suite 1200',
    borough: 'Midtown Manhattan',
    timeWindow: '08:30 - 09:15 AM',
    eta: '08:42 AM',
    packages: 3,
    weightLbs: 24.5,
    instructions: 'Deliver to loading dock B. Cold chain insulated box.',
    status: 'COMPLETED',
    pod: {
      signee: 'Dr. Sarah Lin (Lab Director)',
      dropLocation: 'Reception Desk',
      deliveredAt: '08:45 AM',
      hasPhoto: true,
    },
  },
  {
    stopNumber: 2,
    id: 'ST-102',
    recipient: 'Apex FinTech HQ',
    address: '10 Hudson Yards, Fl 28',
    borough: 'Hudson Yards',
    timeWindow: '09:30 - 10:15 AM',
    eta: '09:40 AM',
    packages: 2,
    weightLbs: 18.0,
    instructions: 'Security check-in at turnstile with driver badge.',
    status: 'COMPLETED',
    pod: {
      signee: 'Marcus Vance (Security Lead)',
      dropLocation: 'Mailroom Counter',
      deliveredAt: '09:52 AM',
      hasPhoto: true,
    },
  },
  {
    stopNumber: 3,
    id: 'ST-103',
    recipient: 'The Greenwich Hotel',
    address: '377 Greenwich St',
    borough: 'Tribeca',
    timeWindow: '10:30 - 11:15 AM',
    eta: '10:45 AM',
    packages: 5,
    weightLbs: 45.2,
    instructions: 'Concierge desk dropoff. Signature mandatory.',
    status: 'IN_TRANSIT',
    pod: null,
  },
  {
    stopNumber: 4,
    id: 'ST-104',
    recipient: 'Elena Rostova (Residential)',
    address: '88 Franklin St, Apt 4B',
    borough: 'Tribeca',
    timeWindow: '11:30 - 12:15 PM',
    eta: '11:40 AM',
    packages: 1,
    weightLbs: 6.2,
    instructions: 'Buzzer 04. Leave with doorman if unavailable.',
    status: 'PENDING',
    pod: null,
  },
  {
    stopNumber: 5,
    id: 'ST-105',
    recipient: 'Cobble Hill Coffee Roasters',
    address: '164 Court St',
    borough: 'Brooklyn Heights',
    timeWindow: '01:00 - 01:45 PM',
    eta: '01:15 PM',
    packages: 4,
    weightLbs: 82.0,
    instructions: 'Heavy freight coffee sacks. Hand-truck required.',
    status: 'PENDING',
    pod: null,
  },
  {
    stopNumber: 6,
    id: 'ST-106',
    recipient: 'David Chen & Associates Law',
    address: '1 Pierrepont Plaza, Suite 900',
    borough: 'Downtown Brooklyn',
    timeWindow: '02:00 - 02:45 PM',
    eta: '02:20 PM',
    packages: 1,
    weightLbs: 4.8,
    instructions: 'Time-sensitive confidential legal binders.',
    status: 'PENDING',
    pod: null,
  },
];

export default function DeliveryManifest({ routeId = 'RT-MANHATTAN-04', driverName = 'Carlos Ruiz' }) {
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [filter, setFilter] = useState('ALL');
  const [activeModalStop, setActiveModalStop] = useState(null);
  const [signeeInput, setSigneeInput] = useState('');
  const [dropLocation, setDropLocation] = useState('Front Porch / Doorstep');
  const [photoUploaded, setPhotoUploaded] = useState(false);

  const completedCount = stops.filter((s) => s.status === 'COMPLETED').length;
  const progressPct = ((completedCount / stops.length) * 100).toFixed(0);

  const handleOpenPodModal = (stop) => {
    setActiveModalStop(stop);
    setSigneeInput(stop.recipient.split(' ')[0] + ' (Authorized)');
    setPhotoUploaded(false);
  };

  const handleConfirmDelivery = () => {
    if (!activeModalStop) return;

    setStops((prev) =>
      prev.map((s) => {
        if (s.id === activeModalStop.id) {
          return {
            ...s,
            status: 'COMPLETED',
            pod: {
              signee: signeeInput || 'Recipient Hand-off',
              dropLocation,
              deliveredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              hasPhoto: photoUploaded,
            },
          };
        }
        return s;
      })
    );

    setActiveModalStop(null);
  };

  const handleMarkInTransit = (stopId) => {
    setStops((prev) =>
      prev.map((s) => (s.id === stopId ? { ...s, status: 'IN_TRANSIT' } : s))
    );
  };

  const filteredStops = stops.filter((s) => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING') return s.status === 'PENDING' || s.status === 'IN_TRANSIT';
    if (filter === 'COMPLETED') return s.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* Manifest Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Truck className="h-4 w-4" />
            Route Dispatch & Last-Mile Manifest
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Turn-by-Turn Delivery Stop Manifest
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
              {routeId}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Assigned Driver: <strong className="text-slate-200">{driverName}</strong> (Electric Van #42) · 168.4 total lbs
          </p>
        </div>

        {/* Route Progress Bar */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-400">Route Completion</div>
            <div className="font-mono font-bold text-base text-emerald-400">
              {completedCount} / {stops.length} Stops ({progressPct}%)
            </div>
          </div>
          <div className="w-32 h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
          {['ALL', 'PENDING', 'COMPLETED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filter === f
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f} ({f === 'ALL' ? stops.length : f === 'PENDING' ? stops.length - completedCount : completedCount})
            </button>
          ))}
        </div>

        <button
          onClick={() => alert('Exporting Digital Driver Manifest (PDF/JSON)...')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-all"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Manifest</span>
        </button>
      </div>

      {/* Stop Sequence List */}
      <div className="space-y-3">
        {filteredStops.map((stop) => {
          const isDone = stop.status === 'COMPLETED';
          const isInTransit = stop.status === 'IN_TRANSIT';

          return (
            <div
              key={stop.id}
              className={`p-4 rounded-xl border transition-all ${
                isDone
                  ? 'bg-slate-950/40 border-slate-800/60 opacity-80'
                  : isInTransit
                  ? 'bg-slate-950 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Left Side: Stop Badge & Recipient Info */}
                <div className="flex items-start gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-md ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isInTransit
                        ? 'bg-cyan-500 text-slate-950 font-black animate-pulse'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : stop.stopNumber}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm">{stop.recipient}</h4>
                      <span
                        className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                          isDone
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : isInTransit
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {stop.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{stop.address}, {stop.borough}</span>
                    </div>

                    <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        Window: {stop.timeWindow} (ETA: {stop.eta})
                      </span>
                      <span className="flex items-center gap-1">
                        <Package className="h-3 w-3 text-indigo-400" />
                        {stop.packages} pkgs ({stop.weightLbs} lbs)
                      </span>
                    </div>

                    {stop.instructions && (
                      <div className="text-[11px] text-amber-300/90 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20 mt-2 inline-block">
                        Note: {stop.instructions}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Proof of Delivery / Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {isDone && stop.pod ? (
                    <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-900/40 text-right text-xs">
                      <div className="flex items-center gap-1 text-emerald-400 font-bold justify-end">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>POD Verified</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Signed: {stop.pod.signee}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {stop.pod.dropLocation} · {stop.pod.deliveredAt}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {!isInTransit && (
                        <button
                          onClick={() => handleMarkInTransit(stop.id)}
                          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>Start Leg</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenPodModal(stop)}
                        className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-cyan-600/30"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>Confirm POD</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Proof-of-Delivery Modal */}
      {activeModalStop && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-cyan-400" />
                <h3 className="font-bold text-white text-base">Capture Proof-of-Delivery (POD)</h3>
              </div>
              <button
                onClick={() => setActiveModalStop(null)}
                className="text-slate-400 hover:text-white text-xs p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400">Stop Destination:</span>
                <div className="font-bold text-white text-sm">{activeModalStop.recipient}</div>
                <div className="text-slate-300">{activeModalStop.address}</div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Recipient Signee Name
                </label>
                <input
                  type="text"
                  value={signeeInput}
                  onChange={(e) => setSigneeInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Drop-off Location
                </label>
                <select
                  value={dropLocation}
                  onChange={(e) => setDropLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Handed Directly to Recipient">Handed Directly to Recipient</option>
                  <option value="Reception / Mailroom Desk">Reception / Mailroom Desk</option>
                  <option value="Front Porch / Doorstep">Front Porch / Doorstep</option>
                  <option value="Loading Dock Bay Counter">Loading Dock Bay Counter</option>
                  <option value="Building Doorman / Concierge">Building Doorman / Concierge</option>
                </select>
              </div>

              {/* Photo Proof Upload Simulation */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Parcel Dropoff Photo
                </label>
                <div
                  onClick={() => setPhotoUploaded(!photoUploaded)}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    photoUploaded
                      ? 'border-emerald-500/60 bg-emerald-950/20 text-emerald-300'
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-400'
                  }`}
                >
                  <Camera className="h-6 w-6 mx-auto mb-1 text-cyan-400" />
                  <span className="font-medium">
                    {photoUploaded ? '✓ Photo captured and geotagged (GPS: 40.7128° N, 74.0060° W)' : 'Click to simulate camera capture or upload photo'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setActiveModalStop(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelivery}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Sign & Complete Delivery</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
