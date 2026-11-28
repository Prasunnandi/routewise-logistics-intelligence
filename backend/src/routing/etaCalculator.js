/**
 * Real-Time Traffic-Adjusted Delivery ETA Calculation Engine
 * Computes dynamic arrival timestamps across multi-stop delivery routes by integrating
 * Haversine geodetic distances, live traffic congestion multipliers, weather penalties,
 * and stop service dwell times.
 */

export const TRAFFIC_LEVELS = {
  CLEAR: 1.0,        // Free flow speed
  MODERATE: 1.25,    // Light congestion (+25% travel duration)
  HEAVY: 1.65,       // Severe congestion (+65% travel duration)
  STANDSTILL: 2.40   // Gridlock / incident (+140% travel duration)
};

export const WEATHER_CONDITIONS = {
  CLEAR: 1.0,
  RAIN: 1.15,
  HEAVY_RAIN: 1.30,
  SNOW: 1.50,
  ICE: 1.80
};

export class TrafficAdjustedEtaEngine {
  /**
   * @param {Object} [options]
   * @param {number} [options.defaultSpeedKmh=45.0]  - Urban base delivery speed in km/h
   * @param {number} [options.defaultDwellMinutes=8] - Service dwell time per delivery stop
   * @param {number} [options.earthRadiusKm=6371.0]  - Earth radius
   */
  constructor(options = {}) {
    this.defaultSpeedKmh = options.defaultSpeedKmh || 45.0;
    this.defaultDwellMinutes = options.defaultDwellMinutes || 8;
    this.earthRadiusKm = options.earthRadiusKm || 6371.0;
  }

  /**
   * Calculates Great-Circle distance between two coordinates via Haversine formula
   */
  haversineDistanceKm(lat1, lon1, lat2, lon2) {
    const toRad = deg => (deg * Math.PI) / 180.0;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((this.earthRadiusKm * c).toFixed(3));
  }

  /**
   * Calculates dynamic ETA for a single leg between two waypoints
   * @param {Object} origin - { lat, lon }
   * @param {Object} destination - { lat, lon, dwellMinutes, promisedCutoff }
   * @param {Object} [conditions] - { trafficLevel, weather, incidentDelayMinutes, speedKmh }
   * @param {Date|number|string} [startTime=Date.now()]
   */
  calculateLegEta(origin, destination, conditions = {}, startTime = new Date()) {
    const startMs = new Date(startTime).getTime();
    const distanceKm = this.haversineDistanceKm(origin.lat, origin.lon, destination.lat, destination.lon);

    const baseSpeed = conditions.speedKmh || this.defaultSpeedKmh;
    const trafficMult = TRAFFIC_LEVELS[conditions.trafficLevel] || TRAFFIC_LEVELS.CLEAR;
    const weatherMult = WEATHER_CONDITIONS[conditions.weather] || WEATHER_CONDITIONS.CLEAR;
    const incidentMinutes = conditions.incidentDelayMinutes || 0;
    const dwellMinutes = destination.dwellMinutes ?? this.defaultDwellMinutes;

    // Base travel duration in minutes
    const baseDurationMinutes = (distanceKm / baseSpeed) * 60;
    const adjustedTravelMinutes = (baseDurationMinutes * trafficMult * weatherMult) + incidentMinutes;
    const totalLegMinutes = adjustedTravelMinutes + dwellMinutes;

    const arrivalMs = startMs + adjustedTravelMinutes * 60 * 1000;
    const departureMs = arrivalMs + dwellMinutes * 60 * 1000;

    let slaStatus = 'ON_TIME';
    if (destination.promisedCutoff) {
      const cutoffMs = new Date(destination.promisedCutoff).getTime();
      const bufferMinutes = (cutoffMs - arrivalMs) / (60 * 1000);
      if (bufferMinutes < 0) {
        slaStatus = 'LATE_BREACH';
      } else if (bufferMinutes <= 15) {
        slaStatus = 'AT_RISK';
      }
    }

    return {
      distanceKm,
      baseDurationMinutes: Number(baseDurationMinutes.toFixed(1)),
      trafficMultiplier: trafficMult,
      weatherMultiplier: weatherMult,
      incidentDelayMinutes: incidentMinutes,
      dwellMinutes,
      adjustedTravelMinutes: Number(adjustedTravelMinutes.toFixed(1)),
      totalLegMinutes: Number(totalLegMinutes.toFixed(1)),
      estimatedArrival: new Date(arrivalMs).toISOString(),
      estimatedDeparture: new Date(departureMs).toISOString(),
      slaStatus
    };
  }

  /**
   * Calculates comprehensive dynamic ETAs across an entire multi-stop route
   * @param {Object} currentVehicleState - { vehicleId, lat, lon, currentSpeedKmh, currentTime }
   * @param {Array<Object>} remainingStops - Ordered stops [{ id, name, lat, lon, promisedCutoff, dwellMinutes }]
   * @param {Object} [routeConditions] - Live conditions map { trafficLevel, weather, incidents }
   */
  calculateRouteEtas(currentVehicleState, remainingStops = [], routeConditions = {}) {
    if (!remainingStops || remainingStops.length === 0) {
      return { totalRouteDistanceKm: 0, totalDurationMinutes: 0, stops: [] };
    }

    let cursorPoint = { lat: currentVehicleState.lat, lon: currentVehicleState.lon };
    let cursorTimeMs = new Date(currentVehicleState.currentTime || Date.now()).getTime();

    let totalRouteDistanceKm = 0;
    let totalRouteMinutes = 0;

    const stopResults = remainingStops.map((stop, index) => {
      const stopConditions = {
        speedKmh: currentVehicleState.currentSpeedKmh,
        trafficLevel: routeConditions.trafficLevel || 'MODERATE',
        weather: routeConditions.weather || 'CLEAR',
        incidentDelayMinutes: routeConditions.incidentDelayMinutes || 0,
        ...routeConditions[`stop_${stop.id}`]
      };

      const leg = this.calculateLegEta(cursorPoint, stop, stopConditions, cursorTimeMs);

      totalRouteDistanceKm += leg.distanceKm;
      totalRouteMinutes += leg.totalLegMinutes;

      // Advance cursor
      cursorPoint = { lat: stop.lat, lon: stop.lon };
      cursorTimeMs = new Date(leg.estimatedDeparture).getTime();

      return {
        stopIndex: index + 1,
        stopId: stop.id,
        stopName: stop.name || `Stop #${index + 1}`,
        lat: stop.lat,
        lon: stop.lon,
        legDistanceKm: leg.distanceKm,
        travelTimeMinutes: leg.adjustedTravelMinutes,
        dwellTimeMinutes: leg.dwellMinutes,
        estimatedArrival: leg.estimatedArrival,
        estimatedDeparture: leg.estimatedDeparture,
        promisedCutoff: stop.promisedCutoff || null,
        slaStatus: leg.slaStatus
      };
    });

    const atRiskCount = stopResults.filter(s => s.slaStatus === 'AT_RISK').length;
    const breachedCount = stopResults.filter(s => s.slaStatus === 'LATE_BREACH').length;

    return {
      vehicleId: currentVehicleState.vehicleId || 'FLEET-TRK-01',
      totalRouteDistanceKm: Number(totalRouteDistanceKm.toFixed(2)),
      totalRouteMinutes: Number(totalRouteMinutes.toFixed(1)),
      finalStopArrival: stopResults.length > 0 ? stopResults[stopResults.length - 1].estimatedArrival : null,
      summary: {
        totalStops: stopResults.length,
        onTimeCount: stopResults.filter(s => s.slaStatus === 'ON_TIME').length,
        atRiskCount,
        breachedCount,
        routeHealth: breachedCount > 0 ? 'CRITICAL_DELAY' : (atRiskCount > 0 ? 'WARNING_MARGIN' : 'OPTIMAL')
      },
      stops: stopResults
    };
  }
}

// Dual ESM & CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TRAFFIC_LEVELS,
    WEATHER_CONDITIONS,
    TrafficAdjustedEtaEngine
  };
}

export default TrafficAdjustedEtaEngine;
