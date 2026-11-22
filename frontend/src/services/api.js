// RouteWise API Client

const API_BASE = '/api/v1';

async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.warn(`API call ${endpoint} fallback:`, e.message);
    return getFallbackData(endpoint);
  }
}

export const api = {
  getRoutes: () => request('/routes'),
  getOverviewStats: () => request('/analytics/overview'),
  rerouteTrip: (routeId) => request(`/routes/${routeId}/reroute`, { method: 'POST' })
};

function getFallbackData(endpoint) {
  if (endpoint.includes('/routes')) {
    return [
      {
        id: "RW-401",
        name: "I-94 E Linehaul: Chicago to Detroit",
        origin: { name: "Chicago Hub (IL)", lat: 41.8781, lng: -87.6298 },
        destination: { name: "Detroit Depot (MI)", lat: 42.3314, lng: -83.0458 },
        currentLocation: { name: "Kalamazoo Waypoint (MI)", lat: 42.2917, lng: -85.5872 },
        driver: "Marcus Vance",
        driverRating: 4.8,
        vehicleVin: "1FTFW1ED8MFC10921",
        totalDistanceKm: 458.0,
        progressPercent: 62,
        scheduledDurationHours: 4.5,
        estimatedDelayMinutes: 78,
        delayReason: "Severe I-94 Highway Accident & Winter Slush",
        status: "DELAYED_CRITICAL",
        rerouteAvailable: true,
        suggestedDetour: "Bypass via I-69 North to I-96 East (Saves 42 mins)",
        telemetry: { speedKmh: 34, fuelBurnLph: 14.8, tirePressurePsi: 105, engineTempC: 88 }
      },
      {
        id: "RW-402",
        name: "I-70 E Corridor: Indy to Columbus",
        origin: { name: "Indianapolis Hub (IN)", lat: 39.7684, lng: -86.1581 },
        destination: { name: "Columbus Depot (OH)", lat: 39.9612, lng: -82.9988 },
        currentLocation: { name: "Richmond Transit Point (IN)", lat: 39.8289, lng: -84.8902 },
        driver: "Sarah Jenkins",
        driverRating: 4.9,
        vehicleVin: "3AKJHHDR5LS981244",
        totalDistanceKm: 282.0,
        progressPercent: 48,
        scheduledDurationHours: 3.0,
        estimatedDelayMinutes: 6,
        delayReason: "None - Traffic Green",
        status: "ON_TIME",
        rerouteAvailable: false,
        suggestedDetour: null,
        telemetry: { speedKmh: 98, fuelBurnLph: 11.2, tirePressurePsi: 108, engineTempC: 84 }
      }
    ];
  }
  if (endpoint.includes('/analytics/overview')) {
    return {
      totalActiveRoutes: 2,
      onTimeDeliveryRatePercent: 78.4,
      avgFleetSpeedKmh: 68.5,
      criticalDelayAlertsCount: 1,
      preventedDelayHoursViaRerouting: 14.5
    };
  }
  return [];
}
