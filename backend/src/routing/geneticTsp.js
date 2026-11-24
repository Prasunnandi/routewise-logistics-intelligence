/**
 * Genetic Algorithm TSP Delivery Route Optimizer
 * Solves multi-stop vehicle delivery sequence using Order Crossover (OX1), 2-Opt inversion mutation, and elitism.
 */

export class GeneticTspSolver {
  /**
   * @param {Object} [options]
   * @param {number} [options.populationSize=100] - Number of chromosomes in generation
   * @param {number} [options.generations=250] - Number of genetic evolutionary generations
   * @param {number} [options.mutationRate=0.15] - Probability of route mutation
   * @param {number} [options.elitismCount=5] - Number of top routes directly passed to next generation
   */
  constructor(options = {}) {
    this.popSize = options.populationSize || 100;
    this.generations = options.generations || 250;
    this.mutationRate = options.mutationRate || 0.15;
    this.elitismCount = options.elitismCount || 5;
  }

  /**
   * Solve optimal multi-stop delivery sequence
   * @param {Array<Object>} stops - Delivery points [{ id, name, lat, lon }]
   * @param {Object} [depot] - Optional start and end warehouse point { id, name, lat, lon }
   * @returns {Object} Optimized route plan with tour sequence, distance metrics, and savings
   */
  solve(stops, depot = null) {
    if (!stops || stops.length < 2) {
      throw new Error('At least 2 delivery stops are required to run route optimization');
    }

    const allLocations = depot ? [depot, ...stops] : [...stops];
    const n = allLocations.length;
    const distMatrix = this._buildDistanceMatrix(allLocations);

    // Initial naive benchmark (sequential order)
    const initialTour = Array.from({ length: n }, (_, i) => i);
    const initialDistance = this._calculateTourDistance(initialTour, distMatrix);

    // Initialize random population (keeping depot at index 0 if present)
    let population = [];
    const stopIndices = Array.from({ length: n - 1 }, (_, i) => i + 1);

    for (let p = 0; p < this.popSize; p++) {
      const shuffled = this._shuffle([...stopIndices]);
      population.push([0, ...shuffled]);
    }

    let bestTour = [...initialTour];
    let bestDistance = initialDistance;
    const history = [];

    // Genetic Evolution Loop
    for (let gen = 0; gen < this.generations; gen++) {
      // Evaluate fitness
      const scoredPop = population.map(tour => {
        const dist = this._calculateTourDistance(tour, distMatrix);
        return { tour, distance: dist, fitness: 1 / (dist + 1e-6) };
      });

      scoredPop.sort((a, b) => b.fitness - a.fitness);

      if (scoredPop[0].distance < bestDistance) {
        bestDistance = scoredPop[0].distance;
        bestTour = [...scoredPop[0].tour];
      }

      if (gen % 25 === 0 || gen === this.generations - 1) {
        history.push({ generation: gen, bestDistanceKm: Number(bestDistance.toFixed(2)) });
      }

      // Next generation with elitism
      const newPop = scoredPop.slice(0, this.elitismCount).map(item => [...item.tour]);

      while (newPop.length < this.popSize) {
        const parentA = this._tournamentSelect(scoredPop);
        const parentB = this._tournamentSelect(scoredPop);
        let child = this._orderCrossover(parentA.tour, parentB.tour);

        if (Math.random() < this.mutationRate) {
          child = this._inversionMutate(child);
        }

        newPop.push(child);
      }

      population = newPop;
    }

    const optimizedStops = bestTour.map(idx => allLocations[idx]);
    const savingsKm = initialDistance - bestDistance;
    const savingsPct = initialDistance > 0 ? (savingsKm / initialDistance) * 100 : 0;

    return {
      totalStops: n,
      initialDistanceKm: Number(initialDistance.toFixed(2)),
      optimizedDistanceKm: Number(bestDistance.toFixed(2)),
      distanceSavingsKm: Number(savingsKm.toFixed(2)),
      improvementPct: Number(savingsPct.toFixed(2)),
      optimizedSequence: optimizedStops,
      convergenceHistory: history
    };
  }

  _buildDistanceMatrix(locs) {
    const n = locs.length;
    const matrix = Array.from({ length: n }, () => new Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          matrix[i][j] = this._haversine(locs[i].lat, locs[i].lon, locs[j].lat, locs[j].lon);
        }
      }
    }
    return matrix;
  }

  _haversine(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  _calculateTourDistance(tour, distMatrix) {
    let dist = 0;
    for (let i = 0; i < tour.length - 1; i++) {
      dist += distMatrix[tour[i]][tour[i + 1]];
    }
    // Return to start
    dist += distMatrix[tour[tour.length - 1]][tour[0]];
    return dist;
  }

  _tournamentSelect(population, k = 5) {
    let best = null;
    for (let i = 0; i < k; i++) {
      const candidate = population[Math.floor(Math.random() * population.length)];
      if (!best || candidate.fitness > best.fitness) {
        best = candidate;
      }
    }
    return best;
  }

  _orderCrossover(parentA, parentB) {
    // Keep index 0 (depot) fixed
    const a = parentA.slice(1);
    const b = parentB.slice(1);

    const start = Math.floor(Math.random() * a.length);
    const end = Math.floor(Math.random() * (a.length - start)) + start;

    const childMid = a.slice(start, end + 1);
    const inMid = new Set(childMid);

    const childRest = b.filter(item => !inMid.has(item));
    const childBody = [...childRest.slice(0, start), ...childMid, ...childRest.slice(start)];

    return [0, ...childBody];
  }

  _inversionMutate(tour) {
    if (tour.length <= 3) return tour;
    const mutated = [...tour];
    // Invert a sub-sequence (2-Opt)
    const idx1 = Math.floor(Math.random() * (tour.length - 1)) + 1;
    const idx2 = Math.floor(Math.random() * (tour.length - 1)) + 1;
    const start = Math.min(idx1, idx2);
    const end = Math.max(idx1, idx2);

    const sub = mutated.slice(start, end + 1).reverse();
    mutated.splice(start, sub.length, ...sub);
    return mutated;
  }

  _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

export default GeneticTspSolver;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GeneticTspSolver;
  module.exports.GeneticTspSolver = GeneticTspSolver;
}
