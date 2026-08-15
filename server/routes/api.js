import { Router } from 'express';
const router = Router();

const mockDestinations = [
  {
    id: 'manali',
    name: 'Manali',
    country: 'India',
    description: 'A high-altitude Himalayan resort town known for adventure sports and snowy landscapes.',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    bestSeasons: ['Spring', 'Autumn'],
    bestMonths: ['March', 'April', 'May', 'June', 'September', 'October', 'November'],
    peakSeason: 'May - June',
    shoulderSeason: 'March - April, Sep - Nov',
    offSeason: 'July - August, Dec - Feb',
    averageDailyCost: 4500,
    crowdRating: 8.5
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    description: 'Famous for sandy beaches, vibrant nightlife, Portuguese architecture, and seafood.',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    bestSeasons: ['Winter'],
    bestMonths: ['November', 'December', 'January', 'February'],
    peakSeason: 'December - January',
    shoulderSeason: 'October - November, Feb - March',
    offSeason: 'June - September',
    averageDailyCost: 4000,
    crowdRating: 9.0
  },
  {
    id: 'kerala',
    name: 'Kerala',
    country: 'India',
    description: 'Gods Own Country known for tranquil backwaters, tea plantations, and lush greenery.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    bestSeasons: ['Winter', 'Autumn'],
    bestMonths: ['September', 'October', 'November', 'December', 'January', 'February', 'March'],
    peakSeason: 'December - January',
    shoulderSeason: 'September - November',
    offSeason: 'June - August',
    averageDailyCost: 3800,
    crowdRating: 7.8
  }
];

let savedTrips = [
  {
    id: 'trip-101',
    destination: 'Goa',
    startingLocation: 'Hyderabad',
    startDate: '2026-10-10',
    endDate: '2026-10-15',
    days: 5,
    travelers: 2,
    travelStyle: 'Standard',
    totalCost: 32500,
    costPerPerson: 16250,
    costPerDay: 6500,
    maxBudget: 35000,
    status: 'Within Budget',
    createdAt: '2026-08-10'
  }
];

router.get('/geocoding/search', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.json([]);
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(String(q))}&addressdetails=1&limit=8`;
    const response = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'TravelBudgetAI/2.5',
        'Accept': 'application/json'
      }
    });
    if (!response.ok) return res.json([]);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.json([]);
  }
});

router.get('/destinations', (req, res) => {
  const { search } = req.query;
  if (search) {
    const q = String(search).toLowerCase();
    const filtered = mockDestinations.filter(d => 
      d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q)
    );
    return res.json(filtered);
  }
  res.json(mockDestinations);
});

router.get('/destinations/:id', (req, res) => {
  const dest = mockDestinations.find(d => d.id === req.params.id);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  res.json(dest);
});

router.get('/trips', (req, res) => {
  res.json(savedTrips);
});

router.get('/trips/:id', (req, res) => {
  const trip = savedTrips.find(t => t.id === req.params.id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json(trip);
});

router.post('/trips', (req, res) => {
  const newTrip = {
    id: 'trip-' + Date.now(),
    createdAt: new Date().toISOString().split('T')[0],
    ...req.body
  };
  savedTrips.unshift(newTrip);
  res.status(201).json(newTrip);
});

router.delete('/trips/:id', (req, res) => {
  savedTrips = savedTrips.filter(t => t.id !== req.params.id);
  res.json({ success: true, message: 'Trip deleted successfully' });
});

export default router;