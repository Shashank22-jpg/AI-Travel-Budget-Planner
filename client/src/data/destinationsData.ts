import { Destination, MonthData, TransportOption, AccommodationOption, Activity } from '../types';

const generateMonths = (
  peakMonths: string[], 
  offMonths: string[], 
  bestMonths: string[],
  baseWeather: number,
  baseCost: number
): MonthData[] => {
  const months = [
    { name: 'January', short: 'JAN' },
    { name: 'February', short: 'FEB' },
    { name: 'March', short: 'MAR' },
    { name: 'April', short: 'APR' },
    { name: 'May', short: 'MAY' },
    { name: 'June', short: 'JUN' },
    { name: 'July', short: 'JUL' },
    { name: 'August', short: 'AUG' },
    { name: 'September', short: 'SEP' },
    { name: 'October', short: 'OCT' },
    { name: 'November', short: 'NOV' },
    { name: 'December', short: 'DEC' }
  ];

  return months.map(m => {
    const isPeak = peakMonths.includes(m.name);
    const isOff = offMonths.includes(m.name);
    const isBest = bestMonths.includes(m.name);

    let weatherScore = isBest ? Math.min(10, baseWeather + 2) : (isOff ? Math.max(4, baseWeather - 3) : baseWeather);
    let crowdScore = isPeak ? 4 : (isOff ? 9 : 7);
    let costScore = isPeak ? 3 : (isOff ? 9 : 7);
    let activityScore = isBest ? 9 : (isOff ? 5 : 7);

    const overallScore = Number(((weatherScore * 0.35) + (crowdScore * 0.25) + (costScore * 0.2) + (activityScore * 0.2)).toFixed(1));

    let crowdLevel: 'Low' | 'Medium' | 'High' | 'Peak' = isPeak ? 'Peak' : (isOff ? 'Low' : 'Medium');
    let costLevel: 'Low' | 'Medium' | 'High' | 'Very High' = isPeak ? 'Very High' : (isOff ? 'Low' : 'Medium');

    return {
      month: m.name,
      short: m.short,
      weatherScore,
      crowdScore,
      costScore,
      activityScore,
      overallScore,
      weatherSummary: isBest ? 'Pleasant & ideal outdoor weather' : (isOff ? 'Rainy/Monsoon or extreme temp' : 'Moderate climate'),
      crowdLevel,
      costLevel,
      suitability: isBest ? 'Highly Recommended' : (isOff ? 'Budget Friendly / Low Crowds' : 'Moderate Travel Period')
    };
  });
};

export const POPULAR_DESTINATIONS: Destination[] = [
  {
    id: 'manali',
    name: 'Manali',
    country: 'India',
    description: 'High-altitude Himalayan town famed for snow-capped peaks, Solang Valley adventure sports, and serene pine forests.',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    category: 'Mountains',
    bestSeasons: ['Spring', 'Autumn'],
    bestMonths: ['March', 'April', 'May', 'June', 'September', 'October', 'November'],
    recommendedPeriods: 'September 10 – November 20 (Best weather & value)',
    peakSeason: 'May–June',
    shoulderSeason: 'March–April, Sep–Nov',
    offSeason: 'July–August, Dec–Feb',
    averageDailyCost: 4500,
    averageHotelCost: 2800,
    averageFoodCost: 1200,
    weatherSummary: 'Cool mountain breeze in spring/autumn; heavy snow in winter; monsoons in July-August.',
    crowdSummary: 'Heavy crowds during May-June holiday period; peaceful & quiet in September-October.',
    monthlyCalendar: generateMonths(['May', 'June'], ['July', 'August', 'December'], ['March', 'April', 'September', 'October', 'November'], 8, 7),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 7500, durationMinutes: 140, durationFormatted: '2h 20m', comfortRating: 5, description: 'Flight to Bhuntar Airport + taxi ride' },
      { mode: 'Train', icon: 'train', costPerPerson: 2200, durationMinutes: 720, durationFormatted: '12h 00m', comfortRating: 4, isBestValue: true, description: 'Train to Chandigarh/Ambala + Volvo bus' },
      { mode: 'Bus', icon: 'bus', costPerPerson: 1400, durationMinutes: 840, durationFormatted: '14h 00m', comfortRating: 3, isCheapest: true, description: 'Overnight AC Volvo sleeper bus' },
      { mode: 'Car', icon: 'car', costPerPerson: 4200, durationMinutes: 660, durationFormatted: '11h 00m', comfortRating: 4, description: 'Self-drive SUV or private taxi package' }
    ],
    accommodationOptions: [
      { type: 'Hostel', nightlyRate: 700, rating: 4.3, description: 'Backpacker dorm with mountain view terrace', amenities: ['WiFi', 'Cafe', 'Bonfire'] },
      { type: 'Budget Hotel', nightlyRate: 1800, rating: 4.1, description: 'Clean room near Mall Road', amenities: ['Heating', 'Breakfast', 'TV'] },
      { type: '3-Star Hotel', nightlyRate: 3500, rating: 4.5, description: 'Comfortable resort near Hadimba Temple', amenities: ['Spa', 'Restaurant', 'Balcony', 'Parking'] },
      { type: '4-Star Hotel', nightlyRate: 6500, rating: 4.7, description: 'Luxury riverside resort in Old Manali', amenities: ['Heated Pool', 'Gym', 'Gourmet Dining', 'Valley View'] }
    ],
    activities: [
      { id: 'm1', name: 'Solang Valley Paragliding & Ropeway', cost: 2800, duration: '4 Hours', category: 'Adventure' },
      { id: 'm2', name: 'Rohtang Pass Snow Scooter & Pass Permit', cost: 3500, duration: 'Full Day', category: 'Adventure' },
      { id: 'm3', name: 'Hadimba Temple & Old Manali Heritage Walking Tour', cost: 600, duration: '3 Hours', category: 'Sightseeing' },
      { id: 'm4', name: 'Jogini Waterfall Trekking Experience', cost: 500, duration: '4 Hours', category: 'Trekking' },
      { id: 'm5', name: 'Manalsu River Rafting Adventure', cost: 1200, duration: '2 Hours', category: 'Adventure' }
    ],
    attractions: ['Solang Valley', 'Rohtang Pass', 'Hadimba Temple', 'Old Manali', 'Jogini Waterfalls', 'Vashisht Hot Springs']
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    description: 'India’s ultimate beach paradise with golden sands, water sports, vibrant beach shacks, Portuguese churches, and night markets.',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    category: 'Beach',
    bestSeasons: ['Winter'],
    bestMonths: ['November', 'December', 'January', 'February', 'March'],
    recommendedPeriods: 'October 15 – December 10 (Saves 30% before New Year peak)',
    peakSeason: 'December 20 – January 5',
    shoulderSeason: 'October–November, Feb–March',
    offSeason: 'June–September (Monsoon Season)',
    averageDailyCost: 4000,
    averageHotelCost: 2600,
    averageFoodCost: 1400,
    weatherSummary: 'Sunny & breezy in winter; heavy lush monsoons from June to September.',
    crowdSummary: 'Extremely high crowds in late December; peaceful shoulder months.',
    monthlyCalendar: generateMonths(['December', 'January'], ['June', 'July', 'August'], ['November', 'February', 'March'], 9, 6),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 5500, durationMinutes: 80, durationFormatted: '1h 20m', comfortRating: 5, isFastest: true, description: 'Direct flight to Mopa / Dabolim Airport' },
      { mode: 'Train', icon: 'train', costPerPerson: 1800, durationMinutes: 660, durationFormatted: '11h 00m', comfortRating: 4, isBestValue: true, description: 'Vande Bharat / Express Train to Madgaon' },
      { mode: 'Bus', icon: 'bus', costPerPerson: 1200, durationMinutes: 720, durationFormatted: '12h 00m', comfortRating: 3, isCheapest: true, description: 'AC Volvo Sleeper Bus overnight' },
      { mode: 'Bike', icon: 'bike', costPerPerson: 600, durationMinutes: 0, durationFormatted: 'Local Rental', comfortRating: 4, description: 'Scooter / bike rental per day' }
    ],
    accommodationOptions: [
      { type: 'Hostel', nightlyRate: 800, rating: 4.4, description: 'Vibrant beach hostel near Anjuna with pool', amenities: ['WiFi', 'Pool', 'Bar', 'Events'] },
      { type: 'Budget Hotel', nightlyRate: 1900, rating: 4.0, description: 'Cozy stay 5 mins walk from Calangute Beach', amenities: ['AC', 'WiFi', 'Breakfast'] },
      { type: '3-Star Hotel', nightlyRate: 3800, rating: 4.3, description: 'Beachside hotel with swimming pool', amenities: ['Pool', 'Restaurant', 'Bar', 'Beach Access'] },
      { type: 'Resort', nightlyRate: 7500, rating: 4.8, description: '5-Star Luxury Beach Resort in South Goa', amenities: ['Private Beach', 'Infinity Pool', 'Spa', 'Fine Dining'] }
    ],
    activities: [
      { id: 'g1', name: 'Scuba Diving & Grand Island Boat Trip', cost: 3200, duration: 'Full Day', category: 'Adventure' },
      { id: 'g2', name: 'Dudsagar Waterfalls & Spice Plantation Tour', cost: 2200, duration: 'Full Day', category: 'Local Tours' },
      { id: 'g3', name: 'Sunset Catamaran Cruise on Mandovi River', cost: 1000, duration: '2 Hours', category: 'Sightseeing' },
      { id: 'g4', name: 'Parasailing, Jet Ski & Banana Boat Watersports Combo', cost: 2500, duration: '3 Hours', category: 'Adventure' },
      { id: 'g5', name: 'Old Goa Portuguese Architecture Guided Walk', cost: 700, duration: '3 Hours', category: 'Museums' }
    ],
    attractions: ['Baga & Calangute Beaches', 'Dudhsagar Falls', 'Fort Aguada', 'Basilica of Bom Jesus', 'Anjuna Flea Market', 'Palolem Beach']
  },
  {
    id: 'kerala',
    name: 'Kerala',
    country: 'India',
    description: 'Tranquil backwaters, tea estates in Munnar, pristine beaches in Varkala, and rich Ayurvedic wellness heritage.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    category: 'Nature',
    bestSeasons: ['Winter', 'Autumn'],
    bestMonths: ['September', 'October', 'November', 'December', 'January', 'February', 'March'],
    recommendedPeriods: 'September – November (Lush greenery post-monsoon)',
    peakSeason: 'December–January',
    shoulderSeason: 'September–November, Feb–March',
    offSeason: 'June–August (Monsoon season ideal for Ayurveda)',
    averageDailyCost: 3800,
    averageHotelCost: 2500,
    averageFoodCost: 1100,
    weatherSummary: 'Pleasant temperatures with cool nights in hill stations like Munnar.',
    crowdSummary: 'Moderate crowds except peak Christmas holiday week.',
    monthlyCalendar: generateMonths(['December', 'January'], ['June', 'July'], ['September', 'October', 'November', 'December'], 9, 8),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 5800, durationMinutes: 100, durationFormatted: '1h 40m', comfortRating: 5, isFastest: true, description: 'Direct flight to Cochin International Airport' },
      { mode: 'Train', icon: 'train', costPerPerson: 1600, durationMinutes: 780, durationFormatted: '13h 00m', comfortRating: 4, isBestValue: true, description: 'Express train to Ernakulam / Trivandrum' },
      { mode: 'Bus', icon: 'bus', costPerPerson: 1300, durationMinutes: 840, durationFormatted: '14h 00m', comfortRating: 3, isCheapest: true, description: 'KSRTC Swift Sleeper Bus' }
    ],
    accommodationOptions: [
      { type: 'Homestay', nightlyRate: 1500, rating: 4.6, description: 'Authentic Kerala family homestay with traditional food', amenities: ['Home Meals', 'WiFi', 'Garden'] },
      { type: '3-Star Hotel', nightlyRate: 3200, rating: 4.4, description: 'Heritage hotel near Fort Kochi', amenities: ['AC', 'Pool', 'Breakfast', 'Tour Desk'] },
      { type: 'Resort', nightlyRate: 8500, rating: 4.8, description: 'Luxury Houseboat / Backwater Resort in Alleppey', amenities: ['Private Houseboat', 'All Meals', 'Ayurveda Spa'] }
    ],
    activities: [
      { id: 'k1', name: 'Alleppey Backwater Deluxe Houseboat Cruise (Overnight)', cost: 6500, duration: 'Overnight', category: 'Local Tours' },
      { id: 'k2', name: 'Munnar Tea Gardens & Factory Tour', cost: 800, duration: '4 Hours', category: 'Sightseeing' },
      { id: 'k3', name: 'Periyar Wildlife Sanctuary Jungle Safari', cost: 1800, duration: 'Half Day', category: 'Adventure' },
      { id: 'k4', name: 'Kathakali Dance & Kalaripayattu Martial Arts Show', cost: 600, duration: '2 Hours', category: 'Entertainment' }
    ],
    attractions: ['Alleppey Backwaters', 'Munnar Tea Plantations', 'Varkala Beach Cliffs', 'Fort Kochi Chinese Fishing Nets', 'Thekkady Wildlife']
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    country: 'India',
    description: 'The City of Pearls famous for historic Charminar, magnificent Golconda Fort, Ramoji Film City, and world-renowned Biryani.',
    image: 'https://images.unsplash.com/photo-1605379399642-870262d3d051?auto=format&fit=crop&w=800&q=80',
    category: 'Heritage',
    bestSeasons: ['Winter'],
    bestMonths: ['October', 'November', 'December', 'January', 'February', 'March'],
    recommendedPeriods: 'October – February (Cool weather for city exploration)',
    peakSeason: 'November–January',
    shoulderSeason: 'September, March',
    offSeason: 'April–June (Hot Summer)',
    averageDailyCost: 3200,
    averageHotelCost: 2200,
    averageFoodCost: 1000,
    weatherSummary: 'Pleasant & crisp during winter; warm during summer months.',
    crowdSummary: 'Consistent business & tourist visitors year-round.',
    monthlyCalendar: generateMonths(['December', 'January'], ['May', 'June'], ['October', 'November', 'February', 'March'], 8, 8),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 4200, durationMinutes: 70, durationFormatted: '1h 10m', comfortRating: 5, description: 'Direct flight to Rajiv Gandhi International Airport' },
      { mode: 'Train', icon: 'train', costPerPerson: 1100, durationMinutes: 420, durationFormatted: '7h 00m', comfortRating: 4, isBestValue: true, description: 'Vande Bharat / Intercity Express' },
      { mode: 'Metro', icon: 'train', costPerPerson: 150, durationMinutes: 45, durationFormatted: 'City Transit', comfortRating: 4, isCheapest: true, description: 'Hyderabad Metro rail network' }
    ],
    accommodationOptions: [
      { type: 'Budget Hotel', nightlyRate: 1600, rating: 4.1, description: 'Clean business hotel in Banjara Hills / Hitec City', amenities: ['WiFi', 'AC', 'Breakfast'] },
      { type: '3-Star Hotel', nightlyRate: 3000, rating: 4.4, description: 'Modern hotel near Hussain Sagar Lake', amenities: ['Restaurant', 'Gym', 'WiFi'] },
      { type: '5-Star Hotel', nightlyRate: 9000, rating: 4.9, description: 'Taj Falaknuma / Grand Luxury Palace Hotel', amenities: ['Palace Tour', 'Fine Dining', 'Infinity Pool'] }
    ],
    activities: [
      { id: 'h1', name: 'Golconda Fort Sound & Light Show', cost: 400, duration: '3 Hours', category: 'Heritage' },
      { id: 'h2', name: 'Ramoji Film City Day Pass', cost: 1500, duration: 'Full Day', category: 'Theme Parks' },
      { id: 'h3', name: 'Charminar & Laad Bazaar Heritage Biryani Trail', cost: 800, duration: '4 Hours', category: 'Local Tours' }
    ],
    attractions: ['Charminar', 'Golconda Fort', 'Ramoji Film City', 'Hussain Sagar & Buddha Statue', 'Salar Jung Museum', 'Chowmahalla Palace']
  },
  {
    id: 'bangalore',
    name: 'Bangalore',
    country: 'India',
    description: 'India’s Silicon Valley featuring vibrant craft breweries, lush botanical gardens, royal palace architecture, and pleasant climate.',
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
    category: 'City',
    bestSeasons: ['Year-round'],
    bestMonths: ['September', 'October', 'November', 'December', 'January', 'February'],
    recommendedPeriods: 'September – February',
    peakSeason: 'December',
    shoulderSeason: 'June–August',
    offSeason: 'April (Warmest month)',
    averageDailyCost: 3500,
    averageHotelCost: 2400,
    averageFoodCost: 1200,
    weatherSummary: 'Moderate, pleasant climate throughout the year.',
    crowdSummary: 'Tech metropolis with steady business & leisure travelers.',
    monthlyCalendar: generateMonths(['December'], ['April'], ['September', 'October', 'November', 'January', 'February'], 9, 8),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 4500, durationMinutes: 75, durationFormatted: '1h 15m', comfortRating: 5, description: 'Kempegowda International Airport' },
      { mode: 'Train', icon: 'train', costPerPerson: 1200, durationMinutes: 480, durationFormatted: '8h 00m', comfortRating: 4, isBestValue: true, description: 'KSR Bengaluru Express' },
      { mode: 'Bus', icon: 'bus', costPerPerson: 900, durationMinutes: 540, durationFormatted: '9h 00m', comfortRating: 3, isCheapest: true, description: 'KSRTC FlyBus / Airavat AC Sleeper' }
    ],
    accommodationOptions: [
      { type: 'Budget Hotel', nightlyRate: 1700, rating: 4.2, description: 'Boutique stay near Indiranagar', amenities: ['WiFi', 'Cafe', 'AC'] },
      { type: '3-Star Hotel', nightlyRate: 3200, rating: 4.4, description: 'Hotel in MG Road central area', amenities: ['Restaurant', 'Fitness Center', 'Bar'] },
      { type: '4-Star Hotel', nightlyRate: 5800, rating: 4.6, description: 'Luxury hotel near UB City', amenities: ['Rooftop Pool', 'Spa', 'Fine Dining'] }
    ],
    activities: [
      { id: 'b1', name: 'Bangalore Palace Guided Heritage Tour', cost: 500, duration: '2 Hours', category: 'Sightseeing' },
      { id: 'b2', name: 'Nandi Hills Sunrise Excursion & Breakfast', cost: 1200, duration: 'Half Day', category: 'Trekking' },
      { id: 'b3', name: 'Craft Brewery Crawl in Indiranagar & Koramangala', cost: 1800, duration: '4 Hours', category: 'Entertainment' }
    ],
    attractions: ['Bangalore Palace', 'Lalbagh Botanical Garden', 'Cubbon Park', 'UB City', 'Nandi Hills', 'ISKCON Temple']
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    description: 'The Pink City of Rajasthan filled with royal palaces, hilltop forts, colorful bazaars, and opulent heritage hospitality.',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
    category: 'Heritage',
    bestSeasons: ['Winter'],
    bestMonths: ['October', 'November', 'December', 'January', 'February', 'March'],
    recommendedPeriods: 'October 10 – November 25 (Mild weather & vibrant bazaars)',
    peakSeason: 'December–January',
    shoulderSeason: 'October–November, Feb–March',
    offSeason: 'May–July (Extreme Summer Heat)',
    averageDailyCost: 3600,
    averageHotelCost: 2300,
    averageFoodCost: 1100,
    weatherSummary: 'Cool winter days & nights; hot summer temperatures above 40°C.',
    crowdSummary: 'High tourist turnover during winter festival months.',
    monthlyCalendar: generateMonths(['December', 'January'], ['May', 'June'], ['October', 'November', 'February', 'March'], 8, 7),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 5200, durationMinutes: 110, durationFormatted: '1h 50m', comfortRating: 5, description: 'Jaipur International Airport' },
      { mode: 'Train', icon: 'train', costPerPerson: 1400, durationMinutes: 300, durationFormatted: '5h 00m', comfortRating: 4, isBestValue: true, description: 'Vande Bharat Express from Delhi / Junction' }
    ],
    accommodationOptions: [
      { type: 'Heritage Haveli', nightlyRate: 2400, rating: 4.6, description: 'Traditional Rajasthani Haveli with courtyard', amenities: ['Cultural Shows', 'Rooftop Dining', 'WiFi'] },
      { type: '3-Star Hotel', nightlyRate: 3100, rating: 4.3, description: 'Comfortable hotel near Pink City gates', amenities: ['Pool', 'AC', 'Restaurant'] }
    ],
    activities: [
      { id: 'j1', name: 'Amer Fort Elephant / Jeep Safari & Light Show', cost: 1500, duration: 'Half Day', category: 'Heritage' },
      { id: 'j2', name: 'City Palace & Hawa Mahal Photo Tour', cost: 700, duration: '3 Hours', category: 'Sightseeing' },
      { id: 'j3', name: 'Chokhi Dhani Ethnic Rajasthani Village & Feast', cost: 1200, duration: 'Evening', category: 'Local Tours' }
    ],
    attractions: ['Amer Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Nahargarh Fort', 'Johari Bazaar']
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    description: 'A global futuristic metropolis renowned for Burj Khalifa, luxury shopping, desert safaris, and artificial islands.',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    category: 'International',
    bestSeasons: ['Winter'],
    bestMonths: ['November', 'December', 'January', 'February', 'March'],
    recommendedPeriods: 'November 1 – December 15 (Saves on hotel rates before Dubai Shopping Festival)',
    peakSeason: 'December 15 – January 31',
    shoulderSeason: 'October, April',
    offSeason: 'June–August (Extreme Heat up to 45°C)',
    averageDailyCost: 14000,
    averageHotelCost: 8500,
    averageFoodCost: 4000,
    weatherSummary: 'Warm, sunny winter weather; sweltering summer heat.',
    crowdSummary: 'Peak international tourism during winter months.',
    monthlyCalendar: generateMonths(['December', 'January'], ['July', 'August'], ['November', 'February', 'March'], 9, 5),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 18500, durationMinutes: 240, durationFormatted: '4h 00m', comfortRating: 5, description: 'Non-stop flight to Dubai International (DXB)' },
      { mode: 'Metro', icon: 'train', costPerPerson: 500, durationMinutes: 0, durationFormatted: 'Daily Nol Pass', comfortRating: 5, isBestValue: true, description: 'Dubai Metro driverless train' }
    ],
    accommodationOptions: [
      { type: '3-Star Hotel', nightlyRate: 6500, rating: 4.3, description: 'Modern hotel in Bur Dubai near Metro', amenities: ['Pool', 'WiFi', 'Gym'] },
      { type: '4-Star Hotel', nightlyRate: 11000, rating: 4.6, description: 'High-rise hotel in Dubai Marina', amenities: ['Rooftop Infinity Pool', 'Marina View', 'Spa'] },
      { type: '5-Star Hotel', nightlyRate: 24000, rating: 4.9, description: 'Luxury Palm Jumeirah Resort', amenities: ['Private Beach', 'Butler Service', 'Michelin Dining'] }
    ],
    activities: [
      { id: 'd1', name: 'Burj Khalifa 124th & 125th Floor At The Top Ticket', cost: 4200, duration: '2 Hours', category: 'Sightseeing' },
      { id: 'd2', name: 'Premium Desert Safari with Dune Bashing & BBQ Dinner', cost: 3500, duration: '6 Hours', category: 'Adventure' },
      { id: 'd3', name: 'Museum of the Future Entry Pass', cost: 3800, duration: '3 Hours', category: 'Museums' }
    ],
    attractions: ['Burj Khalifa', 'Dubai Mall & Fountain', 'Palm Jumeirah', 'Desert Safari', 'Burj Al Arab', 'Museum of the Future']
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    description: 'Garden city featuring Marina Bay Sands, Gardens by the Bay, Jewel Changi, Universal Studios, and multicultural dining.',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    category: 'International',
    bestSeasons: ['Year-round'],
    bestMonths: ['February', 'March', 'April', 'May', 'June', 'July', 'August', 'September'],
    recommendedPeriods: 'February – April (Lower rainfall & pleasant weather)',
    peakSeason: 'December, January, July',
    shoulderSeason: 'February–May',
    offSeason: 'November–December (Monsoon showers)',
    averageDailyCost: 15500,
    averageHotelCost: 9500,
    averageFoodCost: 3500,
    weatherSummary: 'Tropical climate with occasional afternoon rain showers.',
    crowdSummary: 'High tourist numbers during global school holidays.',
    monthlyCalendar: generateMonths(['December', 'July'], ['November'], ['February', 'March', 'April', 'May'], 8, 6),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 22000, durationMinutes: 270, durationFormatted: '4h 30m', comfortRating: 5, description: 'Direct flight to Changi Airport' },
      { mode: 'Metro', icon: 'train', costPerPerson: 600, durationMinutes: 0, durationFormatted: 'MRT Tourist Pass', comfortRating: 5, isBestValue: true, description: 'Singapore Mass Rapid Transit' }
    ],
    accommodationOptions: [
      { type: 'Hostel', nightlyRate: 2800, rating: 4.4, description: 'Pod hotel in Chinatown', amenities: ['WiFi', 'AC', 'Breakfast'] },
      { type: '3-Star Hotel', nightlyRate: 7800, rating: 4.2, description: 'City hotel near Clarke Quay', amenities: ['Pool', 'WiFi', 'Gym'] },
      { type: '5-Star Hotel', nightlyRate: 28000, rating: 4.9, description: 'Iconic Marina Bay Sands Hotel', amenities: ['Incomparable Infinity Pool', 'SkyPark Access'] }
    ],
    activities: [
      { id: 's1', name: 'Gardens by the Bay Flower Dome & Cloud Forest', cost: 2400, duration: '3 Hours', category: 'Sightseeing' },
      { id: 's2', name: 'Universal Studios Singapore One-Day Pass', cost: 5200, duration: 'Full Day', category: 'Theme Parks' },
      { id: 's3', name: 'Night Safari at Singapore Zoo', cost: 3200, duration: '4 Hours', category: 'Adventure' }
    ],
    attractions: ['Marina Bay Sands', 'Gardens by the Bay', 'Sentosa Island', 'Universal Studios', 'Jewel Changi Airport', 'Merlion Park']
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    description: 'Island of the Gods boasting sacred temples, Ubud rice terraces, surf beaches, volcanic peaks, and beach clubs.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    category: 'Beach',
    bestSeasons: ['Dry Season'],
    bestMonths: ['April', 'May', 'June', 'July', 'August', 'September', 'October'],
    recommendedPeriods: 'May – June, September (Ideal weather, moderate rates)',
    peakSeason: 'July–August, Christmas/New Year',
    shoulderSeason: 'April–May, September–October',
    offSeason: 'November–March (Wet monsoon season)',
    averageDailyCost: 5500,
    averageHotelCost: 3200,
    averageFoodCost: 1500,
    weatherSummary: 'Warm & sunny in dry season; heavy tropical rain in wet season.',
    crowdSummary: 'Busy beach resorts in July-August; relaxed vibes in May-June.',
    monthlyCalendar: generateMonths(['July', 'August'], ['January', 'February'], ['April', 'May', 'June', 'September'], 9, 7),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 21000, durationMinutes: 360, durationFormatted: '6h 00m', comfortRating: 5, description: 'Flight to Ngurah Rai (Denpasar) Airport' },
      { mode: 'Bike', icon: 'bike', costPerPerson: 500, durationMinutes: 0, durationFormatted: 'Scooter Rental', comfortRating: 4, isBestValue: true, description: 'Daily automatic scooter rental' }
    ],
    accommodationOptions: [
      { type: 'Hostel', nightlyRate: 900, rating: 4.5, description: 'Surf hostel in Canggu with pool', amenities: ['WiFi', 'Pool', 'Surf Lessons'] },
      { type: 'Private Villa', nightlyRate: 4800, rating: 4.7, description: 'Private Pool Villa in Ubud amidst jungle', amenities: ['Private Pool', 'Kitchen', 'Breakfast'] },
      { type: 'Resort', nightlyRate: 12000, rating: 4.8, description: '5-Star Beach Resort in Nusa Dua', amenities: ['Private Beach', 'Infinity Pool', 'Spa'] }
    ],
    activities: [
      { id: 'ba1', name: 'Nusa Penida Island Speedboat Day Tour', cost: 3500, duration: 'Full Day', category: 'Local Tours' },
      { id: 'ba2', name: 'Mount Batur Sunrise Volcano Trek & Hot Springs', cost: 2800, duration: 'Half Day', category: 'Trekking' },
      { id: 'ba3', name: 'Ubud Jungle Swing & Tegallalang Rice Terrace', cost: 1500, duration: '4 Hours', category: 'Sightseeing' }
    ],
    attractions: ['Ubud Rice Terraces', 'Tanah Lot Temple', 'Uluwatu Temple Sunset', 'Nusa Penida (Kelingking Beach)', 'Seminyak Beach']
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    description: 'The City of Light famed for the Eiffel Tower, Louvre Museum, romantic Seine cruises, cafes, and haute couture.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    category: 'International',
    bestSeasons: ['Spring', 'Autumn'],
    bestMonths: ['April', 'May', 'June', 'September', 'October'],
    recommendedPeriods: 'May, September (Mild temperatures, stunning parks)',
    peakSeason: 'July–August',
    shoulderSeason: 'April–May, Sep–Oct',
    offSeason: 'November–February (Cold winter)',
    averageDailyCost: 18000,
    averageHotelCost: 11000,
    averageFoodCost: 4500,
    weatherSummary: 'Cool spring/autumn weather; hot summers; chilly winters.',
    crowdSummary: 'Extremely high summer tourism; quieter in late autumn.',
    monthlyCalendar: generateMonths(['July', 'August'], ['January', 'February'], ['April', 'May', 'September', 'October'], 8, 5),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 38000, durationMinutes: 540, durationFormatted: '9h 00m', comfortRating: 5, description: 'Flight to Paris Charles de Gaulle (CDG)' },
      { mode: 'Metro', icon: 'train', costPerPerson: 700, durationMinutes: 0, durationFormatted: 'Navigo Pass', comfortRating: 5, isBestValue: true, description: 'Paris Metro & RER network' }
    ],
    accommodationOptions: [
      { type: 'Budget Hotel', nightlyRate: 7500, rating: 4.1, description: 'Boutique hotel in Montmartre district', amenities: ['WiFi', 'Breakfast', 'Elevator'] },
      { type: '3-Star Hotel', nightlyRate: 13500, rating: 4.4, description: 'Charming stay near Eiffel Tower', amenities: ['WiFi', 'AC', 'City View'] }
    ],
    activities: [
      { id: 'p1', name: 'Louvre Museum Timed Entry & Guided Highlights', cost: 3200, duration: '3 Hours', category: 'Museums' },
      { id: 'p2', name: 'Eiffel Tower Summit Access Pass', cost: 3800, duration: '2 Hours', category: 'Sightseeing' },
      { id: 'p3', name: 'Seine River Evening Dinner Cruise', cost: 6500, duration: '3 Hours', category: 'Local Tours' }
    ],
    attractions: ['Eiffel Tower', 'Louvre Museum', 'Arc de Triomphe', 'Notre-Dame Cathedral', 'Sacré-Cœur', 'Palace of Versailles']
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    description: 'A cosmopolitan capital blending Big Ben, Buckingham Palace, West End theatre, world-class museums, and historic pubs.',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    category: 'International',
    bestSeasons: ['Summer', 'Spring'],
    bestMonths: ['May', 'June', 'July', 'August', 'September'],
    recommendedPeriods: 'May – June, September (Long daylight hours)',
    peakSeason: 'July–August',
    shoulderSeason: 'April–May, September–October',
    offSeason: 'November–February (Short days, winter drizzle)',
    averageDailyCost: 19500,
    averageHotelCost: 12000,
    averageFoodCost: 4800,
    weatherSummary: 'Mild summer days; crisp spring; damp winter months.',
    crowdSummary: 'Busy summer tourist period.',
    monthlyCalendar: generateMonths(['July', 'August'], ['January', 'February'], ['May', 'June', 'September'], 8, 5),
    transportOptions: [
      { mode: 'Flight', icon: 'plane', costPerPerson: 42000, durationMinutes: 600, durationFormatted: '10h 00m', comfortRating: 5, description: 'Flight to London Heathrow (LHR)' },
      { mode: 'Metro', icon: 'train', costPerPerson: 850, durationMinutes: 0, durationFormatted: 'Oyster Pass', comfortRating: 5, isBestValue: true, description: 'London Underground (The Tube)' }
    ],
    accommodationOptions: [
      { type: '3-Star Hotel', nightlyRate: 11500, rating: 4.2, description: 'Hotel near Paddington / Kensington', amenities: ['WiFi', 'Breakfast', 'AC'] },
      { type: '4-Star Hotel', nightlyRate: 18500, rating: 4.6, description: 'Modern hotel in Covent Garden', amenities: ['Bar', 'Gym', 'WiFi'] }
    ],
    activities: [
      { id: 'l1', name: 'London Eye Fast-Track Entry', cost: 3500, duration: '1 Hour', category: 'Sightseeing' },
      { id: 'l2', name: 'Tower of London & Crown Jewels Tour', cost: 3200, duration: '3 Hours', category: 'Heritage' },
      { id: 'l3', name: 'Warner Bros Studio Tour - The Making of Harry Potter', cost: 6800, duration: 'Full Day', category: 'Theme Parks' }
    ],
    attractions: ['Big Ben & Parliament', 'London Eye', 'Tower of London', 'Buckingham Palace', 'British Museum', 'Hyde Park']
  }
];