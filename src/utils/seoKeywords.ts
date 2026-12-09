/**
 * Comprehensive Pune & Mumbai Real Estate Market Keyword Engine
 * Powers dynamic <meta name="keywords"> and SEO contextual signals across
 * city landings, all 152 micro-market locality pSEO pages, builder pages, and project pages.
 */

export const PUNE_CORE_KEYWORDS = [
  'Pune real estate',
  'flats in Pune',
  'apartments in Pune',
  'new launch projects in Pune',
  'ready to move flats in Pune',
  'luxury flats in Pune',
  '100% brokerage free flats in Pune',
  'buy directly from builder Pune',
  'MahaRERA verified projects Pune',
  '2 BHK flats in Pune',
  '3 BHK flats in Pune',
  '4 BHK luxury apartments Pune',
  'flats in Baner Pune',
  'flats in Balewadi High Street',
  'flats in Hinjewadi Phase 1 2 3',
  'flats in Wakad Pune',
  'flats in Kharadi Pune',
  'flats in Viman Nagar Pune',
  'flats in Koregaon Park Pune',
  'flats in Kalyani Nagar Pune',
  'flats in Hadapsar Magarpatta',
  'flats in Wagholi Pune',
  'flats in Punawale Tathawade',
  'flats in Ravet Moshi PCMC',
  'flats in Pimple Saudagar Aundh',
  'flats in Shivaji Nagar Kothrud Bavdhan',
  'flats in NIBM Undri Sinhagad Road',
];

export const MUMBAI_CORE_KEYWORDS = [
  'Mumbai real estate',
  'flats in Mumbai',
  'apartments in Mumbai',
  'new launch projects in Mumbai',
  'ready to move flats in Mumbai',
  'luxury sea view flats Mumbai',
  '100% brokerage free flats in Mumbai',
  'buy directly from builder Mumbai',
  'MahaRERA verified projects Mumbai',
  '2 BHK flats in Mumbai',
  '3 BHK flats in Mumbai',
  '4 BHK luxury residences Mumbai',
  'flats in Worli Lower Parel Prabhadevi',
  'flats in Bandra Santacruz Juhu',
  'flats in Andheri Goregaon Malad',
  'flats in Kandivali Borivali Powai',
  'flats in Wadala Sewri Chembur',
  'flats in Mulund Ghatkopar Vikhroli',
  'flats in Thane West Ghodbunder Road',
  'flats in Navi Mumbai Kharghar Vashi Panvel',
];

export const TOP_DEVELOPER_KEYWORDS = [
  'Kolte Patil Pune',
  'Godrej Properties Pune Mumbai',
  'Lodha Group Pune Mumbai',
  'VTP Realty Kharadi Hinjewadi',
  'Kasturi Housing Baner Balewadi',
  'ABIL Group Castel Royale Pune',
  'Panchshil Realty Pune',
  'Rohan Builders Pune',
  'Paranjape Schemes Pune',
  'Kohinoor Group Pune',
  'Shapoorji Pallonji Joyville',
  'Mahindra Lifespaces Pune Mumbai',
  'Gera Developments Kharadi',
  'Kumar Properties Pune',
  'Kalpataru Pune Mumbai',
  'Sobha Limited Pune',
  'Runwal Realty Mumbai Pune',
  'Hiranandani Mumbai Pune',
];

export const MICRO_MARKET_CORRIDORS: Record<string, string[]> = {
  // West Pune
  'hinjewadi': ['Hinjewadi Phase 1', 'Hinjewadi Phase 2', 'Hinjewadi Phase 3', 'Rajiv Gandhi Infotech Park', 'Maan-Hinjewadi', 'Pune Metro Line 3'],
  'baner': ['Baner-Pashan Link Road', 'Pancard Club Road', 'Veerbhadra Nagar', 'Balewadi High Street', 'Mumbai-Bangalore Highway NH48'],
  'balewadi': ['Balewadi High Street', 'Balewadi Stadium Road', 'Mula Riverfront', 'Baner-Balewadi Corridor'],
  'wakad': ['Wakad-Hinjewadi Bridge', 'Bhumkar Chowk', 'Datta Mandir Road', 'Pink City Road', 'Mumbai-Pune Expressway'],
  'punawale': ['Punawale Kate Wasti', 'Punawale-Tathawade', 'Mumbai-Pune Expressway Bypass', 'Near Hinjewadi IT Park'],
  'tathawade': ['Tathawade BRT Road', 'Aundh-Ravet BRTS', 'Dange Chowk', 'Near Indira College'],
  'aundh': ['ITI Road Aundh', 'Bremen Chowk', 'DP Road Aundh', 'Parihar Chowk'],
  'pashan': ['Pashan-Sus Road', 'Baner-Pashan Link Road', 'NCL Pashan', 'Pashan Lake'],
  'bavdhan': ['Bavdhan Khurd', 'Chandni Chowk Pune', 'NDA Pashan Road', 'Paud Road Corridor'],
  'mahalunge': ['Mahalunge-Baner', 'Nande-Mahalunge Road', 'PMRDA Mahalunge Hi-Tech City', 'Near Balewadi Stadium'],
  'ravet': ['Ravet BRTS', 'Mukhai Chowk', 'SB Patil School Road', 'Mumbai-Pune Expressway Entry'],
  'pimple-saudagar': ['Kunal Icon Road', 'Shivar Chowk', 'Nashik Phata-Wakad BRTS', 'Kokate Wasti'],
  'pimple-nilakh': ['Vishal Nagar', 'Rakshak Chowk', 'New DP Road Pimple Nilakh', 'Near Aundh Military Camp'],
  'sus': ['Sus-Baner Road', 'Nande-Sus Corridor', 'Near Symbiosis & Balewadi'],
  'kothrud': ['Paud Road', 'Karve Road', 'DP Road Kothrud', 'Vanaz Metro Station', 'Ideal Colony'],
  'bhugaon': ['Paud Road Bhugaon', 'Bavdhan-Bhugaon Corridor', 'Chandni Chowk Junction'],
  // East Pune
  'kharadi': ['EON IT Park', 'World Trade Center Pune', 'Gera Commerzone', 'Upper Kharadi', 'Kharadi-Wagholi Annex'],
  'viman-nagar': ['Symbiosis Road', 'Phoenix Marketcity Pune', 'Pune International Airport', 'Datta Mandir Chowk'],
  'kalyani-nagar': ['Jogger Park Kalyani Nagar', 'Bishop School Road', 'Ramwadi Metro', 'Trump Towers Corridor'],
  'koregaon-park': ['North Main Road', 'South Main Road', 'Lane 1-7 Koregaon Park', 'Koregaon Park Annexe'],
  'magarpatta-city': ['Magarpatta Cybercity', 'Seasons Mall', 'Amanora Park Town', 'Hadapsar IT Corridor'],
  'hadapsar': ['Magarpatta Road', 'Amanora', 'SP Infocity', 'Solapur Highway', 'Sasane Nagar'],
  'wagholi': ['Upper Kharadi-Wagholi', 'Nagar Road', 'Bakori Road', 'Kesnand Road', 'Ivy Estate'],
  'mundhwa': ['Koregaon Park Annexe', 'BT Kawade Road', 'Mundhwa-Kharadi Bridge', 'Passport Office Road'],
  'keshavnagar': ['Keshav Nagar Mundhwa', 'Lonkar Nagar', 'Renuka Nagar', 'Near Magarpatta & Kharadi'],
  'dhanori': ['Dhanori-Lohegaon Road', 'Porwal Road', 'Jakat Naka', 'Near Pune Airport & Viman Nagar'],
  'lohegaon': ['New Airport Road', 'DY Patil Knowledge City', 'Porwal Road', 'Lohegaon-Wagholi'],
  'charholi': ['Charholi Budruk', 'Alandi Road', 'Pride World City Corridor', 'PCMC Ring Road'],
  // South & Central Pune
  'shivaji-nagar': ['Model Colony', 'Modibaug', 'Range Hills', 'Bhosale Nagar', 'FC Road', 'JM Road', 'Ganeshkhind Road'],
  'nibm': ['NIBM Annexe', 'NIBM-Undri Road', 'Cloud 9 Road', 'Salunkhe Vihar'],
  'undri': ['Undri-Pisoli Road', 'Corinthians Club Road', 'Bishop School Undri', 'NIBM Annexe'],
  'kondhwa': ['Kondhwa Khurd', 'Kondhwa Budruk', 'Lullanagar', 'Salunkhe Vihar'],
  'sinhagad-road': ['Nanded City', 'Vadgaon Budruk', 'Dhayari', 'Hingne Khurd', 'Rajaram Bridge'],
  'bund-garden': ['Bund Garden Road', 'Boat Club Road', 'Ruby Hall Clinic', 'Sangamwadi', 'Pune Railway Station'],
  // North Pune (PCMC)
  'moshi': ['Spine Road Moshi', 'PCNTDA Sector', 'Pune-Nashik Highway', 'Chikhali-Moshi'],
  'kiwale': ['Kiwale-Ravet', 'Mumbai-Pune Expressway', 'MCA Stadium Gahunje', 'Adarsh Nagar Kiwale'],
  // Mumbai & MMR
  'worli': ['Worli Sea Face', 'Annie Besant Road', 'Mumbai Coastal Road', 'Bandra-Worli Sea Link', 'Upper Worli'],
  'bandra-west': ['Pali Hill', 'Carter Road', 'Bandstand', 'Hill Road', 'Linking Road'],
  'bandra-east': ['BKC Bandra Kurla Complex', 'Kalanagar', 'MIG Colony', 'Western Express Highway'],
  'andheri-west': ['Lokhandwala Complex', 'Versova', 'Oshiwara', 'Four Bungalows', 'Seven Bungalows', 'DN Nagar Metro'],
  'powai': ['Hiranandani Gardens', 'Powai Lake', 'JVLR Jogeshwari-Vikhroli Link Road', 'Chandivali'],
  'goregaon-east': ['Aarey Colony', 'Oberoi Garden City', 'Western Express Highway', 'Film City Road'],
  'goregaon-west': ['Bangur Nagar', 'Link Road Goregaon', 'MG Road', 'Inorbit Mall Corridor'],
  'malad-west': ['Mindspace Malad', 'Marve Road', 'Link Road', 'Chincholi Bunder'],
  'kandivali-east': ['Thakur Village', 'Thakur Complex', 'Lokhandwala Township', 'WEH Kandivali'],
  'borivali-east': ['Sanjay Gandhi National Park', 'Magathane', 'Western Express Highway', 'Devipada Metro'],
  'lower-parel': ['Lower Parel', 'Upper Worli', 'Kamala Mills', 'Senapati Bapat Marg'],
  'parel': ['Parel Village', 'Lal Baug', 'Bhoiwada', 'Eastern Freeway Access'],
  'wadala': ['Wadala Truck Terminal', 'BPT Colony', 'Eastern Freeway', 'Monorail Corridor'],
  'chembur': ['Chembur Gymkhana', 'Diamond Garden', 'Sindhi Society', 'Sion-Trombay Road', 'Eastern Express Highway'],
  'mulund-west': ['LBS Marg Mulund', 'Johnson & Johnson Corridor', 'R Mall', 'Eastern Express Highway'],
  'thane-west': ['Ghodbunder Road', 'Pokhran Road 1 & 2', 'Majiwada', 'Kolshet Road', 'Hiranandani Estate', 'Viviana Mall'],
  'ghodbunder-road': ['Kasarvadavali', 'Owale', 'Waghbil', 'Anand Nagar', 'Thane Metro Line 4'],
  'kolshet-road': ['Kolshet Creek', 'Lodha Amara Corridor', 'Kalpataru Parkcity', 'Thane West'],
  'pokhran-road': ['Pokhran Road 1', 'Pokhran Road 2', 'Yeoor Hills View', 'Upvan Lake', 'Vasant Vihar'],
  'panvel': ['New Panvel', 'Navi Mumbai International Airport', 'Atal Setu MTHL', 'Khandeshwar', 'Palaspe Phata'],
  'navi-mumbai': ['Vashi', 'Nerul', 'Kharghar', 'Palm Beach Road', 'Seawoods', 'Ulwe', 'Airoli'],
};

export const DEFAULT_MARKET_KEYWORDS: string[] = [
  ...PUNE_CORE_KEYWORDS.slice(0, 14),
  ...MUMBAI_CORE_KEYWORDS.slice(0, 10),
  ...TOP_DEVELOPER_KEYWORDS.slice(0, 8),
  'Maharashtra real estate',
  'zero brokerage property portal India',
  'PROPSMART REALTY MahaRERA A031262401295',
];

export function buildListingKeywords(params: {
  city?: string;
  locality?: string;
  localitySlug?: string;
  config?: string;
  status?: string;
  budgetLabel?: string;
  builderName?: string;
}): string[] {
  const { city = 'Pune', locality, localitySlug, config, status, budgetLabel, builderName } = params;
  const target = locality ? `${locality}, ${city}` : city;
  const place = locality || city;
  const kw = new Set<string>();

  if (builderName) {
    kw.add(`${builderName} projects in ${place}`);
    kw.add(`${builderName} ${city} price list`);
    kw.add(`${builderName} new launch ${city}`);
    kw.add(`${builderName} MahaRERA verified projects`);
  }

  if (config) {
    kw.add(`${config} flats in ${place}`);
    kw.add(`${config} apartments in ${target}`);
    kw.add(`buy ${config} in ${place} zero brokerage`);
    kw.add(`${config} floor plan ${place}`);
  }

  if (status) {
    kw.add(`${status.toLowerCase()} flats in ${place}`);
    kw.add(`${status.toLowerCase()} projects in ${target}`);
  }

  if (budgetLabel) {
    kw.add(`flats under ${budgetLabel} in ${place}`);
    kw.add(`apartments under ${budgetLabel} ${city}`);
  }

  kw.add(`flats in ${place}`);
  kw.add(`properties in ${target}`);
  kw.add(`apartments in ${place} ${city}`);
  kw.add(`1 BHK 2 BHK 3 BHK 4 BHK in ${place}`);
  kw.add(`new residential projects in ${place}`);
  kw.add(`ready to move flats in ${place}`);
  kw.add(`luxury flats in ${place}`);
  kw.add(`property price per sq ft in ${place}`);
  kw.add(`buy direct from builder ${place}`);
  kw.add(`0% brokerage flats in ${place}`);
  kw.add(`MahaRERA approved projects in ${place}`);

  // Inject micro-market sub-corridors & landmarks
  const slugKey = (localitySlug || (locality || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
  const corridors = MICRO_MARKET_CORRIDORS[slugKey];
  if (corridors) {
    corridors.forEach(c => {
      kw.add(`flats near ${c}`);
      kw.add(`${c} ${city} real estate`);
    });
  }

  const cityLower = city.toLowerCase();
  if (cityLower.includes('mumbai') || cityLower.includes('thane') || cityLower.includes('navi')) {
    MUMBAI_CORE_KEYWORDS.slice(0, 8).forEach(k => kw.add(k));
  } else {
    PUNE_CORE_KEYWORDS.slice(0, 8).forEach(k => kw.add(k));
  }

  return Array.from(kw);
}
