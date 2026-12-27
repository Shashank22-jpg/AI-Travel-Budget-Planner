// Reference fares checked on the linked public route pages. No availability is inferred.
export const checked = '27 Dec 2026';
export type Train = [number: string, name: string, stations: string, fares: Record<string, number>];
export const trains: Record<string, Train[]> = {
  'hyderabad-to-bengaluru': [
    ['20703', 'YPR VANDEBHARAT', 'KCG–YPR', { CC: 1620, EC: 2940 }],
    ['12785', 'KCG AP SF EXP', 'KCG–SBC', { '1A': 2390, '2A': 1440, '3A': 1035, SL: 400 }],
  ],
  'hyderabad-to-tirupati': [
    ['20701', 'TPTY VANDEBHARAT', 'SC–TPTY', { CC: 1710, EC: 3105 }],
    ['12766', 'AMI TPTY EXP', 'KCG–TPTY', { '2A': 1565, '3A': 1120, SL: 435 }],
  ],
  'hyderabad-to-mumbai': [
    ['11020', 'KONARK EXPRESS', 'SC–DR', { '2A': 1620, '3A': 1140, SL: 435 }],
    ['12702', 'HUSSAINSAGAR SF', 'HYB–CSMT', { '2A': 1680, '3A': 1200, SL: 465 }],
  ],
  'mumbai-to-goa': [
    ['12051', 'MAO JANSHATABDI', 'CSMT–MAO', { CC: 1020, EV: 2530 }],
    [
      '10103',
      'MANDOVI EXPRESS',
      'CSMT–MAO',
      { '1A': 2670, '2A': 1605, '3A': 1130, '3E': 1045, SL: 430 },
    ],
  ],
  'delhi-to-jaipur': [
    ['15014', 'RANIKHET EXP', 'DLI–JP', { '1A': 1330, '2A': 805, '3A': 575, SL: 220 }],
    ['12015', 'AJMER SHATABDI', 'NDLS–JP', { CC: 900, EC: 1390 }],
  ],
  'delhi-to-agra': [
    ['12138', 'PUNJAB MAIL', 'NDLS–AGC', { '1A': 1270, '2A': 770, '3A': 565, SL: 180 }],
    ['12002', 'SHATABDI EXPRES', 'NDLS–AGC', { CC: 605, EC: 960 }],
  ],
  'bengaluru-to-chennai': [
    ['12608', 'LALBAGH SF EXP', 'SBC–MAS', { CC: 575, '2S': 170 }],
    ['20663', 'MAS VANDE BHARAT', 'SBC–MAS', { CC: 1010, EC: 1895 }],
  ],
  'hyderabad-to-vijayawada': [
    ['11019', 'KONARK EXPRESS', 'SC–BZA', { '3A': 625, SL: 240 }],
    ['12796', 'BZA INTERCITY', 'SC–BZA', { '2S': 150 }],
  ],
  'hyderabad-to-delhi': [
    ['12723', 'TELANGANA SF EXP', 'SC–NDLS', { SL: 750 }],
    ['22691', 'RAJDHANI EXP', 'SC–NZM', { '1A': 5905, '2A': 4770, '3A': 3520 }],
  ],
  'bengaluru-to-hyderabad': [
    ['20704', 'KCG VANDE BHARAT', 'YPR–KCG', { CC: 1565, EC: 2890 }],
    ['12786', 'KACHEGUDA EXP', 'SBC–KCG', { '1A': 2390, '2A': 1440, '3A': 1035, SL: 400 }],
  ],
  'mumbai-to-pune': [
    ['22105', 'INDRAYANI EXP', 'CSMT–PUNE', { CC: 395, '2S': 115 }],
    ['12127', 'INTERCITY EXP', 'CSMT–PUNE', { CC: 395, '2S': 115 }],
  ],
  'delhi-to-mumbai': [
    ['12904', 'GOLDEN TEMPLE M', 'NZM–BDTS', { '2A': 2365, '3A': 1670 }],
    ['12138', 'PUNJAB MAIL', 'NDLS–CSMT', { '1A': 4295, '2A': 2555, '3A': 1800, SL: 710 }],
  ],
  'bengaluru-to-goa': [
    ['26655', 'MAO VANDEBHARAT', 'YPR–MAO', { CC: 2200, EC: 3865 }],
    ['17309', 'YPR VSG EXP', 'YPR–MAO', { '2A': 1470, '3A': 1040, SL: 395 }],
  ],
  'goa-to-mumbai': [
    [
      '10104',
      'MANDOVI EXPRESS',
      'MAO–CSMT',
      { '1A': 2670, '2A': 1605, '3A': 1130, '3E': 1045, SL: 430 },
    ],
    ['12052', 'CSMT JANSHTABDI', 'MAO–CSMT', { CC: 1020, '2S': 310, EV: 2530 }],
  ],
  'tirupati-to-hyderabad': [
    ['20702', 'SC VANDE BHARAT', 'TPTY–SC', { CC: 1650, EC: 3055 }],
    ['12769', 'SEVEN HILLS SF', 'TPTY–SC', { '2A': 1580, '3A': 1130, SL: 440 }],
  ],
  'jaipur-to-delhi': [
    ['12915', 'ASHRAM EXPRESS', 'JP–DLI', { '1A': 1405, '2A': 855, '3A': 620, '3E': 575, SL: 250 }],
    ['12985', 'DOUBLE DECKER', 'JP–DEE', { CC: 515, EC: 1215 }],
  ],
  'mumbai-to-hyderabad': [
    ['11019', 'KONARK EXPRESS', 'CSMT–SC', { '2A': 1630, '3A': 1150, SL: 435 }],
    ['12701', 'HUSSAINSAGAR EXP', 'CSMT–HYB', { '2A': 1680, '3A': 1200, SL: 465 }],
  ],
  'hyderabad-to-chennai': [
    ['17652', 'KCG CGL EXPRESS', 'KCG–TBM', { '2A': 1645, '3A': 1160, SL: 440 }],
    ['12760', 'CHARMINAR SF EXP', 'SC–TBM', { '1A': 2840, '2A': 1705, '3A': 1215, SL: 475 }],
  ],
  'hyderabad-to-visakhapatnam': [
    ['20834', 'VANDE BHARAT EX', 'SC–VSKP', { CC: 1695, EC: 3150 }],
    ['12704', 'FALAKNUMA SF EX', 'SC–VSKP', { '1A': 2490, '2A': 1505, '3E': 995, SL: 420 }],
  ],
  'bengaluru-to-ernakulam': [
    ['26651', 'ERS VANDEBHARAT', 'SBC–ERS', { CC: 1670, EC: 3030 }],
    ['16377', 'ERNAKULAM EXP', 'SBC–ERS', { CC: 765, '2S': 220 }],
  ],
};

export const railClasses: Record<string, string> = {
  SL: 'Sleeper',
  CC: 'AC chair car',
  EC: 'Executive chair car',
  '1A': 'First AC',
  '2A': 'AC two tier',
  '3A': 'AC three tier',
  '3E': 'AC three tier economy',
  '2S': 'Second sitting',
  EV: 'Vistadome',
};
// Public redBus route pages show the minimum across operators, independent of trip date.
export const busFrom: Record<string, number> = {
  'hyderabad-to-bangalore': 408,
  'mumbai-to-goa': 600,
  'hyderabad-to-goa': 1111,
  'delhi-to-jaipur': 93,
  'delhi-to-manali': 521,
  'hyderabad-to-tirupathi': 580,
  'bangalore-to-goa': 819,
  'delhi-to-agra': 284,
  'hyderabad-to-mumbai': 650,
  'bangalore-to-chennai': 265,
  'hyderabad-to-vijayawada': 307,
  'hyderabad-to-delhi': 3699,
  'bangalore-to-hyderabad': 341,
  'mumbai-to-pune': 248,
  'delhi-to-mumbai': 2795,
  'goa-to-mumbai': 600,
  'tirupathi-to-hyderabad': 427,
  'jaipur-to-delhi': 270,
  'mumbai-to-hyderabad': 710,
  'hyderabad-to-chennai': 551,
  'hyderabad-to-visakhapatnam': 499,
  'bangalore-to-ernakulam': 649,
};
export const busCities: Record<string, [id: number, name: string]> = {
  hyderabad: [124, 'Hyderabad'],
  bangalore: [122, 'Bengaluru'],
  mumbai: [462, 'Mumbai'],
  goa: [210, 'Goa'],
  delhi: [733, 'Delhi'],
  jaipur: [807, 'Jaipur'],
  manali: [757, 'Manali'],
  tirupathi: [71756, 'Tirupati'],
  agra: [1290, 'Agra'],
  chennai: [123, 'Chennai'],
  vijayawada: [134, 'Vijayawada'],
  pune: [130, 'Pune'],
  visakhapatnam: [248, 'Visakhapatnam'],
  ernakulam: [216, 'Ernakulam'],
};
export const trainLink = (pair: string) =>
  'https://www.confirmtkt.com/trains/' + pair + '-train-tickets';
export const busLink = (pair: string) => 'https://www.redbus.in/bus-tickets/' + pair;
