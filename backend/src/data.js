// RouteWise Logistics Operations Seed Data

export const initialRoutes = [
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
    telemetry: {
      speedKmh: 34,
      fuelBurnLph: 14.8,
      tirePressurePsi: 105,
      engineTempC: 88
    }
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
    telemetry: {
      speedKmh: 98,
      fuelBurnLph: 11.2,
      tirePressurePsi: 108,
      engineTempC: 84
    }
  },
  {
    id: "RW-405",
    name: "I-45 S Freight: Dallas to Houston",
    origin: { name: "Dallas Central Hub (TX)", lat: 32.7767, lng: -96.7970 },
    destination: { name: "Houston Port Terminal (TX)", lat: 29.7604, lng: -95.3698 },
    currentLocation: { name: "Corsicana Waypoint (TX)", lat: 32.0954, lng: -96.4689 },
    driver: "David Chen",
    driverRating: 4.7,
    vehicleVin: "3AKJGLDR7NS119842",
    totalDistanceKm: 385.0,
    progressPercent: 35,
    scheduledDurationHours: 4.0,
    estimatedDelayMinutes: 84,
    delayReason: "Flash Flood Detour on Low-Lying Underpass",
    status: "DELAYED_CRITICAL",
    rerouteAvailable: true,
    suggestedDetour: "Bypass via State Hwy 14 South to US-79 (Saves 51 mins)",
    telemetry: {
      speedKmh: 28,
      fuelBurnLph: 15.6,
      tirePressurePsi: 104,
      engineTempC: 91
    }
  }
];

export const initialPerformanceStats = {
  totalActiveRoutes: 3,
  onTimeDeliveryRatePercent: 78.4,
  avgFleetSpeedKmh: 68.5,
  criticalDelayAlertsCount: 2,
  preventedDelayHoursViaRerouting: 14.5
};
