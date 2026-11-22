import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { initialRoutes, initialPerformanceStats } from './data.js';

const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

let routes = [...initialRoutes];
let stats = { ...initialPerformanceStats };

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'UP', service: 'RouteWise Logistics API', version: '1.0.0' });
});

app.get('/api/v1/routes', (req, res) => {
  res.json(routes);
});

app.get('/api/v1/analytics/overview', (req, res) => {
  const delayedCount = routes.filter(r => r.status.includes('DELAYED')).length;
  res.json({
    ...stats,
    criticalDelayAlertsCount: delayedCount,
    totalActiveRoutes: routes.length
  });
});

// Standout Feature: Dynamic Route Re-Optimization & Delayed Shipment Auto-Rerouting
app.post('/api/v1/routes/:id/reroute', (req, res) => {
  const { id } = req.params;
  const route = routes.find(r => r.id === id);
  if (!route) return res.status(404).json({ error: 'Route not found' });

  // Apply automated detour
  route.status = 'REROUTED_OPTIMIZED';
  route.estimatedDelayMinutes = Math.max(5, route.estimatedDelayMinutes - 45);
  route.delayReason = `Rerouted: ${route.suggestedDetour || 'Alternative bypass dispatched'}`;
  route.rerouteAvailable = false;
  route.telemetry.speedKmh = 86;

  stats.preventedDelayHoursViaRerouting += 0.75;

  res.json({
    message: `Route ${id} successfully re-optimized and updated via real-time driver dispatch.`,
    route
  });
});

app.listen(PORT, () => {
  console.log(`RouteWise Logistics API listening on port ${PORT}`);
});
