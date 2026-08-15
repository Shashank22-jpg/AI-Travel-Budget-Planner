import { Destination, TripWizardState, ExpenseBreakdown } from '../types';
import { calculateTripBudget } from './calculationEngine';

export interface DateRecommendation {
  badge: string;
  period: string;
  reasoning: string;
  savings: string;
}

export interface TimingScoreResult {
  overall: number;
  weather: number;
  cost: number;
  crowds: number;
  explanation: string;
}

export function getTimingScore(destination: Destination, month: string): TimingScoreResult {
  const target = destination.monthlyCalendar.find(
    m => m.month.toLowerCase() === month.toLowerCase() || m.short.toLowerCase() === month.toLowerCase()
  ) || destination.monthlyCalendar[0];

  return {
    overall: target.overallScore,
    weather: target.weatherScore,
    cost: target.costScore,
    crowds: target.crowdScore,
    explanation: `Visiting ${destination.name} in ${target.month} features ${target.weatherDesc} weather with ${target.crowdLevel.toLowerCase()} crowd density.`
  };
}

export function getBestTravelDates(
  destination: Destination,
  month: string,
  days: number,
  maxBudget: number
): { bestOverall: DateRecommendation; bestBudget: DateRecommendation } {
  const sortedByScore = [...destination.monthlyCalendar].sort((a, b) => b.overallScore - a.overallScore);
  const sortedByCost = [...destination.monthlyCalendar].sort((a, b) => b.costScore - a.costScore);

  const bestMonth = sortedByScore[0];
  const cheapestMonth = sortedByCost[0];

  return {
    bestOverall: {
      badge: 'Best Weather & Experience',
      period: `${bestMonth.month} (Mid-Month)`,
      reasoning: `${bestMonth.weatherDesc}. Ideal weather rating of ${bestMonth.weatherScore}/10.`,
      savings: 'Standard Rates'
    },
    bestBudget: {
      badge: 'Maximum Savings Window',
      period: `${cheapestMonth.month} (Off-Peak)`,
      reasoning: `Lower seasonal demand drops accommodation costs by up to 30%.`,
      savings: 'Save ~25%'
    }
  };
}

export function getTransportRecommendation(
  destination: Destination,
  selectedMode: string,
  travelers: number
) {
  const options = destination.transportOptions;
  const bestValue = options.find(o => o.isBestValue) || options[0];
  const cheapest = options.find(o => o.isCheapest) || options[0];

  return {
    bestOption: bestValue.mode,
    reasoning: `${bestValue.mode} offers the optimal balance between cost (${bestValue.costPerPerson}/person) and travel time (${bestValue.durationFormatted}).`,
    savingsMessage: `For ${travelers} travelers, choosing ${cheapest.mode} saves total commute budget.`
  };
}

export function getAiOptimizedBudget(wizardState: TripWizardState) {
  const current = calculateTripBudget(wizardState);
  const potentialSavings = Math.round(current.total * 0.18);
  const optimizedTotal = current.total - potentialSavings;

  return {
    optimizedTotal,
    totalSavings: potentialSavings,
    savingsPercentage: 18,
    suggestions: [
      {
        category: 'Accommodation',
        title: 'Switch to 3-Star Boutique Hotel',
        description: 'Selected destination features highly-rated boutique stays 1.2km from main strip at 25% lower nightly rates.',
        potentialSavings: Math.round(current.accommodation * 0.25),
        impact: 'High'
      },
      {
        category: 'Transportation',
        title: 'Book Express Train instead of Short Flight',
        description: 'Express rail cuts airport transfer hassle, includes free baggage, and reduces commute cost by 40%.',
        potentialSavings: Math.round(current.transportation * 0.3),
        impact: 'Medium'
      },
      {
        category: 'Food & Dining',
        title: 'Combine Street Food Markets with Mid-Range Cafes',
        description: 'Enjoy authentic regional street food lunch stalls and reserve restaurant dining for dinner.',
        potentialSavings: Math.round(current.food * 0.15),
        impact: 'Medium'
      }
    ]
  };
}

export function compareTravelPlans(wizardState: TripWizardState) {
  const current = calculateTripBudget(wizardState);
  return {
    budget: {
      title: 'Budget Plan',
      totalCost: Math.round(current.total * 0.65),
      description: 'Hostels, public transit, local street food markets',
      transport: 'Train / Bus',
      stay: 'Hostel / Dorm',
      dining: 'Budget Street Food'
    },
    standard: {
      title: 'Standard Plan',
      totalCost: current.total,
      description: '3-Star boutique hotels, express transport, mid-range dining',
      transport: wizardState.transportMode,
      stay: wizardState.accommodationType,
      dining: wizardState.foodPreference
    },
    luxury: {
      title: 'Luxury Plan',
      totalCost: Math.round(current.total * 1.7),
      description: '5-Star luxury resort, flights, private cab transfers, gourmet dining',
      transport: 'Flight',
      stay: '5-Star Luxury Resort',
      dining: 'Gourmet Fine Dining'
    }
  };
}

export function generateAiResponse(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('manali') || lower.includes('mountain')) {
    return 'For Manali, traveling in September or October offers beautiful autumn weather with 25% lower hotel rates compared to peak summer. We recommend taking a luxury Volvo bus from Delhi to save $120 over flights.';
  }
  if (lower.includes('goa') || lower.includes('beach')) {
    return 'Goa is best visited during November or February for sun and sea without December peak prices. Choosing a beach homestay in South Goa cuts accommodation costs by 35%.';
  }
  if (lower.includes('flight') || lower.includes('train')) {
    return 'For distances under 500km, express trains save airport travel time, luggage fees, and up to 60% on tickets compared to short-haul flights.';
  }
  return 'Based on current seasonal datasets, booking 4-6 weeks in advance and selecting 3-star boutique hotels yields the highest comfort-to-cost ratio for your itinerary!';
}