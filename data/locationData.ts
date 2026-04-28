// locationData.ts
export type Option = { value: string; label: string };
// ----------------- Countries -----------------
export const countries: Option[] = [
  { value: "India", label: "India" },
  { value: "United States", label: "United States" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Canada", label: "Canada" },
  { value: "Australia", label: "Australia" },
  { value: "United Arab Emirates", label: "United Arab Emirates" },
  { value: "Saudi Arabia", label: "Saudi Arabia" },
  { value: "Qatar", label: "Qatar" },
  { value: "Kuwait", label: "Kuwait" },
  { value: "Oman", label: "Oman" },
  { value: "Bahrain", label: "Bahrain" },
  { value: "Singapore", label: "Singapore" },
  { value: "Malaysia", label: "Malaysia" },
  { value: "Thailand", label: "Thailand" },
  { value: "Indonesia", label: "Indonesia" },
  { value: "Germany", label: "Germany" },
  { value: "France", label: "France" },
  { value: "Italy", label: "Italy" },
  { value: "Spain", label: "Spain" },
  { value: "Japan", label: "Japan" },
  { value: "South Korea", label: "South Korea" },
  { value: "South Africa", label: "South Africa" },
  { value: "Nigeria", label: "Nigeria" },
  { value: "Kenya", label: "Kenya" },
  { value: "Sri Lanka", label: "Sri Lanka" },
  { value: "Bangladesh", label: "Bangladesh" },
  { value: "Nepal", label: "Nepal" },
  { value: "Other", label: "Other" },
];

// ----------------- States -----------------
export const states: Record<string, Option[]> = {
  // ================= INDIA (ALL STATES) =================
  India: [
    { value: "Andhra Pradesh", label: "Andhra Pradesh" },
    { value: "Arunachal Pradesh", label: "Arunachal Pradesh" },
    { value: "Assam", label: "Assam" },
    { value: "Bihar", label: "Bihar" },
    { value: "Chhattisgarh", label: "Chhattisgarh" },
    { value: "Goa", label: "Goa" },
    { value: "Gujarat", label: "Gujarat" },
    { value: "Haryana", label: "Haryana" },
    { value: "Himachal Pradesh", label: "Himachal Pradesh" },
    { value: "Jharkhand", label: "Jharkhand" },
    { value: "Karnataka", label: "Karnataka" },
    { value: "Kerala", label: "Kerala" },
    { value: "Madhya Pradesh", label: "Madhya Pradesh" },
    { value: "Maharashtra", label: "Maharashtra" },
    { value: "Manipur", label: "Manipur" },
    { value: "Meghalaya", label: "Meghalaya" },
    { value: "Mizoram", label: "Mizoram" },
    { value: "Nagaland", label: "Nagaland" },
    { value: "Odisha", label: "Odisha" },
    { value: "Punjab", label: "Punjab" },
    { value: "Rajasthan", label: "Rajasthan" },
    { value: "Sikkim", label: "Sikkim" },
    { value: "Tamil Nadu", label: "Tamil Nadu" },
    { value: "Telangana", label: "Telangana" },
    { value: "Tripura", label: "Tripura" },
    { value: "Uttar Pradesh", label: "Uttar Pradesh" },
    { value: "Uttarakhand", label: "Uttarakhand" },
    { value: "West Bengal", label: "West Bengal" },
    { value: "Andaman and Nicobar Islands", label: "Andaman and Nicobar Islands" },
    { value: "Chandigarh", label: "Chandigarh" },
    { value: "Dadra and Nagar Haveli and Daman and Diu", label: "Dadra and Nagar Haveli and Daman and Diu" },
    { value: "Delhi", label: "Delhi" },
    { value: "Jammu and Kashmir", label: "Jammu and Kashmir" },
    { value: "Ladakh", label: "Ladakh" },
    { value: "Lakshadweep", label: "Lakshadweep" },
    { value: "Puducherry", label: "Puducherry" },
    { value: "Other", label: "Other" }
  ],

  // ================= UNITED STATES =================
  "United States": [
    { value: "California", label: "California" },
    { value: "Texas", label: "Texas" },
    { value: "New York", label: "New York" },
    { value: "Florida", label: "Florida" },
    { value: "Illinois", label: "Illinois" },
    { value: "Other", label: "Other" }
  ],

  // ================= UNITED KINGDOM =================
  "United Kingdom": [
    { value: "England", label: "England" },
    { value: "Scotland", label: "Scotland" },
    { value: "Wales", label: "Wales" },
    { value: "Northern Ireland", label: "Northern Ireland" },
    { value: "Greater London", label: "Greater London" },
    { value: "Other", label: "Other" }
  ],

  // ================= CANADA =================
  Canada: [
    { value: "Ontario", label: "Ontario" },
    { value: "Quebec", label: "Quebec" },
    { value: "British Columbia", label: "British Columbia" },
    { value: "Alberta", label: "Alberta" },
    { value: "Manitoba", label: "Manitoba" },
    { value: "Other", label: "Other" }
  ],

  // ================= AUSTRALIA =================
  Australia: [
    { value: "New South Wales", label: "New South Wales" },
    { value: "Victoria", label: "Victoria" },
    { value: "Queensland", label: "Queensland" },
    { value: "Western Australia", label: "Western Australia" },
    { value: "South Australia", label: "South Australia" },
    { value: "Other", label: "Other" }
  ],

  // ================= UNITED ARAB EMIRATES =================
  "United Arab Emirates": [
    { value: "Dubai", label: "Dubai" },
    { value: "Abu Dhabi", label: "Abu Dhabi" },
    { value: "Sharjah", label: "Sharjah" },
    { value: "Ajman", label: "Ajman" },
    { value: "Ras Al Khaimah", label: "Ras Al Khaimah" },
    { value: "Other", label: "Other" }
  ],

  // ================= SAUDI ARABIA =================
  "Saudi Arabia": [
    { value: "Riyadh", label: "Riyadh" },
    { value: "Makkah", label: "Makkah" },
    { value: "Madinah", label: "Madinah" },
    { value: "Eastern Province", label: "Eastern Province" },
    { value: "Asir", label: "Asir" },
    { value: "Other", label: "Other" }
  ],

  // ================= QATAR =================
  Qatar: [
    { value: "Doha", label: "Doha" },
    { value: "Al Rayyan", label: "Al Rayyan" },
    { value: "Al Wakrah", label: "Al Wakrah" },
    { value: "Al Khor", label: "Al Khor" },
    { value: "Umm Salal", label: "Umm Salal" },
    { value: "Other", label: "Other" }
  ],

  // ================= KUWAIT =================
  Kuwait: [
    { value: "Al Asimah", label: "Al Asimah" },
    { value: "Hawalli", label: "Hawalli" },
    { value: "Farwaniya", label: "Farwaniya" },
    { value: "Ahmadi", label: "Ahmadi" },
    { value: "Jahra", label: "Jahra" },
    { value: "Other", label: "Other" }
  ],

  // ================= OMAN =================
  Oman: [
    { value: "Muscat", label: "Muscat" },
    { value: "Dhofar", label: "Dhofar" },
    { value: "Al Batinah North", label: "Al Batinah North" },
    { value: "Al Batinah South", label: "Al Batinah South" },
    { value: "Ad Dakhiliyah", label: "Ad Dakhiliyah" },
    { value: "Other", label: "Other" }
  ],

  // ================= BAHRAIN =================
  Bahrain: [
    { value: "Capital Governorate", label: "Capital Governorate" },
    { value: "Northern Governorate", label: "Northern Governorate" },
    { value: "Southern Governorate", label: "Southern Governorate" },
    { value: "Muharraq Governorate", label: "Muharraq Governorate" },
    { value: "Central Governorate", label: "Central Governorate" },
    { value: "Other", label: "Other" }
  ],

  // ================= SINGAPORE =================
  Singapore: [
    { value: "Central Region", label: "Central Region" },
    { value: "East Region", label: "East Region" },
    { value: "North Region", label: "North Region" },
    { value: "North-East Region", label: "North-East Region" },
    { value: "West Region", label: "West Region" },
    { value: "Other", label: "Other" }
  ],

  // ================= MALAYSIA =================
  Malaysia: [
    { value: "Selangor", label: "Selangor" },
    { value: "Kuala Lumpur", label: "Kuala Lumpur" },
    { value: "Johor", label: "Johor" },
    { value: "Penang", label: "Penang" },
    { value: "Perak", label: "Perak" },
    { value: "Other", label: "Other" }
  ],

  // ================= THAILAND =================
  Thailand: [
    { value: "Bangkok", label: "Bangkok" },
    { value: "Chiang Mai", label: "Chiang Mai" },
    { value: "Phuket", label: "Phuket" },
    { value: "Chonburi", label: "Chonburi" },
    { value: "Khon Kaen", label: "Khon Kaen" },
    { value: "Other", label: "Other" }
  ],

  // ================= INDONESIA =================
  Indonesia: [
    { value: "Jakarta", label: "Jakarta" },
    { value: "West Java", label: "West Java" },
    { value: "Central Java", label: "Central Java" },
    { value: "East Java", label: "East Java" },
    { value: "Bali", label: "Bali" },
    { value: "Other", label: "Other" }
  ],

  // ================= GERMANY =================
  Germany: [
    { value: "Bavaria", label: "Bavaria" },
    { value: "North Rhine-Westphalia", label: "North Rhine-Westphalia" },
    { value: "Baden-Württemberg", label: "Baden-Württemberg" },
    { value: "Hesse", label: "Hesse" },
    { value: "Berlin", label: "Berlin" },
    { value: "Other", label: "Other" }
  ],

  // ================= FRANCE =================
  France: [
    { value: "Île-de-France", label: "Île-de-France" },
    { value: "Auvergne-Rhône-Alpes", label: "Auvergne-Rhône-Alpes" },
    { value: "Provence-Alpes-Côte d’Azur", label: "Provence-Alpes-Côte d’Azur" },
    { value: "Occitanie", label: "Occitanie" },
    { value: "Nouvelle-Aquitaine", label: "Nouvelle-Aquitaine" },
    { value: "Other", label: "Other" }
  ],

  // ================= ITALY =================
  Italy: [
    { value: "Lombardy", label: "Lombardy" },
    { value: "Lazio", label: "Lazio" },
    { value: "Campania", label: "Campania" },
    { value: "Sicily", label: "Sicily" },
    { value: "Veneto", label: "Veneto" },
    { value: "Other", label: "Other" }
  ],

  // ================= SPAIN =================
  Spain: [
    { value: "Madrid", label: "Madrid" },
    { value: "Catalonia", label: "Catalonia" },
    { value: "Andalusia", label: "Andalusia" },
    { value: "Valencian Community", label: "Valencian Community" },
    { value: "Basque Country", label: "Basque Country" },
    { value: "Other", label: "Other" }
  ],

  // ================= JAPAN =================
  Japan: [
    { value: "Tokyo", label: "Tokyo" },
    { value: "Osaka", label: "Osaka" },
    { value: "Kanagawa", label: "Kanagawa" },
    { value: "Aichi", label: "Aichi" },
    { value: "Hokkaido", label: "Hokkaido" },
    { value: "Other", label: "Other" }
  ],

  // ================= SOUTH KOREA =================
  "South Korea": [
    { value: "Seoul", label: "Seoul" },
    { value: "Gyeonggi", label: "Gyeonggi" },
    { value: "Busan", label: "Busan" },
    { value: "Incheon", label: "Incheon" },
    { value: "Daegu", label: "Daegu" },
    { value: "Other", label: "Other" }
  ],

  // ================= SOUTH AFRICA =================
  "South Africa": [
    { value: "Gauteng", label: "Gauteng" },
    { value: "Western Cape", label: "Western Cape" },
    { value: "KwaZulu-Natal", label: "KwaZulu-Natal" },
    { value: "Eastern Cape", label: "Eastern Cape" },
    { value: "Free State", label: "Free State" },
    { value: "Other", label: "Other" }
  ],

  // ================= NIGERIA =================
  Nigeria: [
    { value: "Lagos", label: "Lagos" },
    { value: "Abuja", label: "Abuja" },
    { value: "Oyo", label: "Oyo" },
    { value: "Rivers", label: "Rivers" },
    { value: "Kaduna", label: "Kaduna" },
    { value: "Other", label: "Other" }
  ],

  // ================= KENYA =================
  Kenya: [
    { value: "Nairobi", label: "Nairobi" },
    { value: "Mombasa", label: "Mombasa" },
    { value: "Kiambu", label: "Kiambu" },
    { value: "Nakuru", label: "Nakuru" },
    { value: "Kisumu", label: "Kisumu" },
    { value: "Other", label: "Other" }
  ],

  // ================= SRI LANKA =================
  "Sri Lanka": [
    { value: "Western Province", label: "Western Province" },
    { value: "Central Province", label: "Central Province" },
    { value: "Southern Province", label: "Southern Province" },
    { value: "Northern Province", label: "Northern Province" },
    { value: "Eastern Province", label: "Eastern Province" },
    { value: "Other", label: "Other" }
  ],

  // ================= BANGLADESH =================
  Bangladesh: [
    { value: "Dhaka", label: "Dhaka" },
    { value: "Chattogram", label: "Chattogram" },
    { value: "Khulna", label: "Khulna" },
    { value: "Rajshahi", label: "Rajshahi" },
    { value: "Sylhet", label: "Sylhet" },
    { value: "Other", label: "Other" }
  ],

  // ================= NEPAL =================
  Nepal: [
    { value: "Bagmati Province", label: "Bagmati Province" },
    { value: "Gandaki Province", label: "Gandaki Province" },
    { value: "Lumbini Province", label: "Lumbini Province" },
    { value: "Koshi Province", label: "Koshi Province" },
    { value: "Madhesh Province", label: "Madhesh Province" },
    { value: "Other", label: "Other" }
  ]
};


// ----------------- Cities -----------------
export const cities: Record<string, string[]> = {
  // India
  "Andhra Pradesh": [
    "Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool",
    "Rajahmundry","Eluru","Tirupati","Kadapa","Anantapur",
    "Chittoor","Ongole","Machilipatnam","Tenali",
    "Other"
  ],

  "Arunachal Pradesh": [
    "Itanagar","Naharlagun","Pasighat","Tawang","Ziro",
    "Bomdila","Tezu","Roing",
    "Other"
  ],

  Assam: [
    "Guwahati","Dibrugarh","Silchar","Jorhat","Tezpur",
    "Tinsukia","Nagaon","Sivasagar","Bongaigaon",
    "Other"
  ],

  Bihar: [
    "Patna","Gaya","Bhagalpur","Muzaffarpur","Darbhanga",
    "Purnia","Begusarai","Ara","Katihar","Munger",
    "Other"
  ],

  Chhattisgarh: [
    "Raipur","Bhilai","Durg","Bilaspur","Korba",
    "Rajnandgaon","Jagdalpur","Ambikapur",
    "Other"
  ],

  Goa: [
    "Panaji","Margao","Vasco da Gama","Mapusa","Ponda",
    "Other"
  ],

  Gujarat: [
    "Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar",
    "Jamnagar","Junagadh","Gandhinagar","Anand","Nadiad",
    "Other"
  ],

  Haryana: [
    "Gurugram","Faridabad","Panipat","Ambala","Hisar",
    "Rohtak","Sonipat","Karnal","Sirsa",
    "Other"
  ],

  "Himachal Pradesh": [
    "Shimla","Solan","Dharamshala","Manali","Mandi",
    "Una","Hamirpur",
    "Other"
  ],

  Jharkhand: [
    "Ranchi","Jamshedpur","Dhanbad","Bokaro","Deoghar",
    "Hazaribagh",
    "Other"
  ],

  Karnataka: [
    "Bengaluru","Mysuru","Mangaluru","Hubballi","Dharwad",
    "Belagavi","Ballari","Shivamogga","Tumakuru","Udupi",
    "Other"
  ],

  Kerala: [
    "Thiruvananthapuram","Kochi","Kozhikode","Thrissur",
    "Alappuzha","Kollam","Palakkad","Kannur","Kottayam",
    "Malappuram",
    "Other"
  ],

  "Madhya Pradesh": [
    "Bhopal","Indore","Gwalior","Jabalpur","Ujjain",
    "Sagar","Satna","Ratlam","Rewa",
    "Other"
  ],

  Maharashtra: [
    "Mumbai","Pune","Nagpur","Nashik","Thane",
    "Aurangabad","Solapur","Kolhapur","Amravati","Jalgaon",
    "Other"
  ],

  Manipur: [
    "Imphal","Thoubal","Churachandpur","Bishnupur",
    "Other"
  ],

  Meghalaya: [
    "Shillong","Tura","Jowai","Nongstoin",
    "Other"
  ],

  Mizoram: [
    "Aizawl","Lunglei","Champhai","Serchhip",
    "Other"
  ],

  Nagaland: [
    "Kohima","Dimapur","Mokokchung","Tuensang",
    "Other"
  ],

  Odisha: [
    "Bhubaneswar","Cuttack","Rourkela","Sambalpur",
    "Puri","Balasore","Berhampur",
    "Other"
  ],

  Punjab: [
    "Amritsar","Ludhiana","Jalandhar","Patiala",
    "Bathinda","Mohali","Hoshiarpur",
    "Other"
  ],

  Rajasthan: [
    "Jaipur","Jodhpur","Udaipur","Kota","Bikaner",
    "Ajmer","Alwar","Sikar",
    "Other"
  ],

  Sikkim: [
    "Gangtok","Namchi","Gyalshing","Mangan",
    "Other"
  ],

  "Tamil Nadu": [
    "Chennai","Coimbatore","Madurai","Tiruchirappalli",
    "Salem","Erode","Vellore","Tirunelveli",
    "Thoothukudi","Dindigul",
    "Other"
  ],

  Telangana: [
    "Hyderabad","Warangal","Nizamabad","Karimnagar",
    "Khammam","Ramagundam","Mahbubnagar",
    "Other"
  ],

  Tripura: [
    "Agartala","Udaipur","Dharmanagar","Kailashahar",
    "Other"
  ],

  "Uttar Pradesh": [
    "Lucknow","Kanpur","Varanasi","Agra","Prayagraj",
    "Noida","Ghaziabad","Meerut","Bareilly",
    "Gorakhpur","Jhansi",
    "Other"
  ],

  Uttarakhand: [
    "Dehradun","Haridwar","Rishikesh","Nainital",
    "Haldwani","Roorkee","Rudrapur",
    "Other"
  ],

  "West Bengal": [
    "Kolkata","Howrah","Durgapur","Asansol",
    "Siliguri","Bardhaman","Kharagpur","Malda",
    "Other"
  ],

  // ================= UNION TERRITORIES =================

  "Andaman and Nicobar Islands": [
    "Port Blair",
    "Other"
  ],

  Chandigarh: [
    "Chandigarh",
    "Other"
  ],

  "Dadra and Nagar Haveli and Daman and Diu": [
    "Daman","Diu","Silvassa",
    "Other"
  ],

  Delhi: [
    "New Delhi","Central Delhi","South Delhi",
    "North Delhi","East Delhi","West Delhi",
    "Other"
  ],

  "Jammu and Kashmir": [
    "Srinagar","Jammu","Anantnag","Baramulla",
    "Other"
  ],

  Ladakh: [
    "Leh","Kargil",
    "Other"
  ],

  Lakshadweep: [
    "Kavaratti",
    "Other"
  ],

  Puducherry: [
    "Puducherry","Karaikal","Yanam","Mahe",
    "Other"
  ],

  // USA

  California: [
    "Los Angeles",
    "San Francisco",
    "San Diego",
    "San Jose",
    "Sacramento",
    "Oakland",
    "Fresno",
    "Bakersfield",
    "Santa Clara",
    "Sunnyvale",
    "Mountain View",
    "Palo Alto",
    "Irvine",
    "Anaheim",
    "Other"
  ],

  Texas: [
    "Houston",
    "Dallas",
    "Austin",
    "San Antonio",
    "Fort Worth",
    "Plano",
    "Irving",
    "Arlington",
    "Frisco",
    "McKinney",
    "El Paso",
    "Lubbock",
    "Corpus Christi",
    "Brownsville",
    "Other"
  ],

  "New York": [
    "New York City",
    "Buffalo",
    "Rochester",
    "Syracuse",
    "Albany",
    "Yonkers",
    "White Plains",
    "New Rochelle",
    "Schenectady",
    "Utica",
    "Binghamton",
    "Ithaca",
    "Kingston",
    "Other"
  ],

  Florida: [
    "Miami",
    "Orlando",
    "Tampa",
    "Jacksonville",
    "St. Petersburg",
    "Fort Lauderdale",
    "West Palm Beach",
    "Boca Raton",
    "Delray Beach",
    "Naples",
    "Fort Myers",
    "Sarasota",
    "Gainesville",
    "Tallahassee",
    "Other"
  ],

  Illinois: [
    "Chicago",
    "Naperville",
    "Aurora",
    "Schaumburg",
    "Evanston",
    "Elgin",
    "Joliet",
    "Oak Brook",
    "Downers Grove",
    "Skokie",
    "Des Plaines",
    "Peoria",
    "Rockford",
    "Springfield",
    "Other"
  ],

  // UK

  England: [
    "London",
    "Manchester",
    "Birmingham",
    "Leeds",
    "Liverpool",
    "Sheffield",
    "Bristol",
    "Nottingham",
    "Leicester",
    "Coventry",
    "Reading",
    "Milton Keynes",
    "Oxford",
    "Cambridge",
    "Brighton",
    "Other"
  ],

  Scotland: [
    "Edinburgh",
    "Glasgow",
    "Aberdeen",
    "Dundee",
    "Stirling",
    "Perth",
    "Inverness",
    "Paisley",
    "East Kilbride",
    "Livingston",
    "Other"
  ],

  Wales: [
    "Cardiff",
    "Swansea",
    "Newport",
    "Wrexham",
    "Bangor",
    "Bridgend",
    "Merthyr Tydfil",
    "Caerphilly",
    "Other"
  ],

  "Northern Ireland": [
    "Belfast",
    "Derry",
    "Lisburn",
    "Newry",
    "Armagh",
    "Bangor",
    "Craigavon",
    "Antrim",
    "Other"
  ],

  "Greater London": [
    "Westminster",
    "Camden",
    "Greenwich",
    "Croydon",
    "Hackney",
    "Islington",
    "Hammersmith",
    "Kensington",
    "Chelsea",
    "Ealing",
    "Barnet",
    "Harrow",
    "Other"
  ],

  // Canada

"Ontario": ["Toronto","Ottawa","Mississauga","Brampton","Hamilton","London","Kitchener","Waterloo","Guelph","Cambridge","Markham","Vaughan","Oakville","Burlington","Other"],

"Quebec": ["Montreal","Quebec City","Laval","Gatineau","Longueuil","Sherbrooke","Trois-Rivières","Saguenay","Drummondville","Saint-Jérôme","Other"],

"British Columbia": ["Vancouver","Surrey","Burnaby","Richmond","Coquitlam","Langley","Abbotsford","Victoria","Kelowna","Nanaimo","Kamloops","Prince George","Other"],

"Alberta": ["Calgary","Edmonton","Red Deer","Lethbridge","Medicine Hat","Airdrie","Grande Prairie","St. Albert","Fort McMurray","Spruce Grove","Other"],

"Manitoba": ["Winnipeg","Brandon","Steinbach","Thompson","Portage la Prairie","Winkler","Selkirk","Morden","Dauphin","The Pas","Other"],

// Australia

"New South Wales": ["Sydney","Newcastle","Wollongong","Parramatta","Penrith","Blacktown","Liverpool","Campbelltown","Bondi","Manly","Cronulla","Other"],

"Victoria": ["Melbourne","Geelong","Ballarat","Bendigo","Shepparton","Mildura","Warrnambool","Traralgon","Sale","Horsham","Other"],
// Australia
"Queensland": ["Brisbane","Gold Coast","Sunshine Coast","Townsville","Cairns","Toowoomba","Mackay","Rockhampton","Bundaberg","Hervey Bay","Other"],

"Western Australia": ["Perth","Fremantle","Joondalup","Rockingham","Mandurah","Bunbury","Albany","Geraldton","Kalgoorlie","Other"],

"South Australia": ["Adelaide","Mount Gambier","Whyalla","Port Augusta","Port Pirie","Victor Harbor","Gawler","Other"],

"Dubai": ["Dubai","Deira","Bur Dubai","Jebel Ali","Al Barsha","Dubai Marina","Palm Jumeirah","Business Bay","Other"],
// UAE
"Abu Dhabi": ["Abu Dhabi","Al Ain","Madinat Zayed","Ruwais","Mussafah","Yas Island","Khalifa City","Other"],

"Sharjah": ["Sharjah","Khor Fakkan","Kalba","Dibba Al-Hisn","Al Dhaid","Other"],

"Ajman": ["Ajman","Al Jurf","Masfout","Manama","Other"],

"Ras Al Khaimah": ["Ras Al Khaimah","Al Rams","Khatt","Digdaga","Julphar","Other"],

  // Saudi Arabia

  "Riyadh": ["Riyadh","Diriyah","Al Kharj","Al Majmaah","Other"],

"Makkah": ["Makkah","Jeddah","Taif","Rabigh","Al Lith","Other"],

"Madinah": ["Madinah","Yanbu","Badr","Al Ula","Other"],

"Eastern Province": ["Dammam","Khobar","Dhahran","Jubail","Qatif","Al Ahsa","Other"],

"Asir": ["Abha","Khamis Mushait","Bisha","Muhayil","Ahad Rufaidah","Other"],

// Qatar

"Doha": ["Doha","West Bay","Al Sadd","Al Wakrah City","Lusail","Other"],

"Al Rayyan": ["Al Rayyan","Education City","Al Wajbah","Other"],

"Al Wakrah": ["Al Wakrah","Mesaieed","Other"],

"Al Khor": ["Al Khor","Al Thakhira","Other"],

"Umm Salal": ["Umm Salal Mohammed","Umm Salal Ali","Other"],

// Kuwait
"Al Asimah": ["Kuwait City","Sharq","Dasman","Other"],

"Hawalli": ["Hawalli","Salmiya","Bayan","Mishref","Other"],

"Farwaniya": ["Farwaniya","Khaitan","Abbasiya","Riggae","Other"],

"Ahmadi": ["Ahmadi","Fahaheel","Mangaf","Mahboula","Other"],

"Jahra": ["Jahra","Qasr","Sulaibiya","Other"],

// Oman
"Muscat": ["Muscat","Muttrah","Ruwi","Seeb","Bawshar","Qurayyat","Other"],

"Dhofar": ["Salalah","Mirbat","Taqah","Thumrait","Other"],

"Al Batinah North": ["Sohar","Shinas","Liwa","Saham","Other"],

"Al Batinah South": ["Rustaq","Barka","Nakhal","Awabi","Other"],

"Ad Dakhiliyah": ["Nizwa","Bahla","Izki","Manah","Adam","Other"],

// Bahrain
"Capital Governorate": ["Manama","Juffair","Seef","Diplomatic Area","Other"],

"Northern Governorate": ["Budaiya","Diraz","Barbar","Aali","Other"],

"Southern Governorate": ["Isa Town","Riffa","Zallaq","Awali","Other"],

"Muharraq Governorate": ["Muharraq","Hidd","Arad","Busaiteen","Other"],

"Central Governorate": ["Sitra","Tubli","Aker","Other"],

// Singapore
"Central Region": ["Downtown Core","Marina Bay","Orchard","Bugis","Other"],
"East Region": ["Changi","Pasir Ris","Tampines","Bedok","Other"],
"North Region": ["Woodlands","Yishun","Sembawang","Other"],
"North-East Region": ["Hougang","Punggol","Sengkang","Other"],
"West Region": ["Jurong East","Clementi","Bukit Batok","Other"],

// Malaysia
"Selangor": ["Shah Alam","Petaling Jaya","Subang Jaya","Klang","Other"],
"Kuala Lumpur": ["Kuala Lumpur","Cheras","Setapak","Bangsar","Other"],
"Johor": ["Johor Bahru","Batu Pahat","Muar","Kluang","Other"],
"Penang": ["George Town","Butterworth","Bayan Lepas","Bukit Mertajam","Other"],
"Perak": ["Ipoh","Taiping","Teluk Intan","Kampar","Other"],

// Thailand
"Bangkok": ["Sukhumvit","Silom","Chatuchak","Ratchadaphisek","Other"],
"Chiang Mai": ["Nimmanhaemin","Old City","Santitham","Other"],
"Phuket": ["Patong","Karon","Kamala","Other"],
"Chonburi": ["Pattaya","Bang Lamung","Sattahip","Other"],
"Khon Kaen": ["Nai Mueang","Mueang Khon Kaen","Other"],
// Indonesia
"Jakarta": ["Central Jakarta","West Jakarta","South Jakarta","East Jakarta","North Jakarta","Other"],

"West Java": ["Bandung","Bekasi","Depok","Bogor","Other"],
"Central Java": ["Semarang","Surakarta","Magelang","Pekalongan","Other"],

"East Java": ["Surabaya","Malang","Kediri","Jember","Other"],
"Bali": ["Denpasar","Kuta","Ubud","Sanur","Other"],
// Germany
"Bavaria": ["Munich","Nuremberg","Augsburg","Regensburg","Other"],
"North Rhine-Westphalia": ["Cologne","Düsseldorf","Dortmund","Essen","Other"],
"Baden-Württemberg": ["Stuttgart","Mannheim","Karlsruhe","Freiburg","Other"],
"Hesse": ["Frankfurt","Wiesbaden","Darmstadt","Kassel","Other"],
"Berlin": ["Berlin","Other"],
// France
"Île-de-France": ["Paris","Boulogne-Billancourt","Saint-Denis","Argenteuil","Other"],

"Auvergne-Rhône-Alpes": ["Lyon","Saint-Étienne","Grenoble","Clermont-Ferrand","Other"],
"Provence-Alpes-Côte d’Azur": ["Marseille","Nice","Toulon","Aix-en-Provence","Other"],
"Occitanie": ["Toulouse","Montpellier","Nîmes","Perpignan","Other"],
"Nouvelle-Aquitaine": ["Bordeaux","Limoges","Poitiers","La Rochelle","Other"],
// Italy
"Lombardy": ["Milan","Bergamo","Brescia","Monza","Other"],
"Lazio": ["Rome","Latina","Frosinone","Viterbo","Other"],
"Campania": ["Naples","Salerno","Caserta","Avellino","Other"],
"Sicily": ["Palermo","Catania","Messina","Syracuse","Other"],
"Veneto": ["Venice","Verona","Padua","Vicenza","Other"],
// Spain
"Madrid": ["Madrid","Alcobendas","Getafe","Leganés","Other"],
"Catalonia": ["Barcelona","Girona","Tarragona","Lleida","Other"],
"Andalusia": ["Seville","Málaga","Córdoba","Granada","Other"],
"Valencian Community": ["Valencia","Alicante","Elche","Castellón de la Plana","Other"],
"Basque Country": ["Bilbao","San Sebastián","Vitoria-Gasteiz","Barakaldo","Other"],
// Japan
"Tokyo": ["Shinjuku","Shibuya","Ginza","Akihabara","Other"],
"Osaka": ["Umeda","Namba","Shin-Osaka","Tennoji","Other"],
"Kanagawa": ["Yokohama","Kawasaki","Sagamihara","Fujisawa","Other"],
"Aichi": ["Nagoya","Toyota","Okazaki","Gifu","Other"],
"Hokkaido": ["Sapporo","Asahikawa","Hakodate","Obihiro","Other"],
// South Korea
"Seoul": ["Gangnam","Jongno","Mapo","Yongsan","Other"],
"Gyeonggi": ["Suwon","Seongnam","Goyang","Yongin","Other"],
"Busan": ["Haeundae","Suyeong","Yeonje","Dongnae","Other"],
"Incheon": ["Namdong","Bupyeong","Yeonsu","Gyeyang","Other"],
"Daegu": ["Suseong","Dalseo","Nam","Jung","Other"],
  // South Africa
  Gauteng: ["Johannesburg","Pretoria","Soweto","Sandton","Other"],
  "Western Cape": ["Cape Town","Stellenbosch","Paarl","George","Other"],
  "KwaZulu-Natal": ["Durban","Pietermaritzburg","Richards Bay","Newcastle","Other"],
  "Eastern Cape": ["Port Elizabeth","East London","Mthatha","Uitenhage","Other"],
  "Free State": ["Bloemfontein","Welkom","Sasolburg","Other"],
  // Nigeria
  Lagos: ["Lagos","Ikeja","Epe","Badagry","Other"],
  Abuja: ["Abuja","Garki","Wuse","Asokoro","Other"],
  Oyo: ["Ibadan","Ogbomosho","Iseyin","Oyo Town","Other"],
  Rivers: ["Port Harcourt","Obio-Akpor","Bonny","Okrika","Other"],
  Kaduna: ["Kaduna","Zaria","Kafanchan","Saminaka","Other"],
  // Kenya
  Nairobi: ["Nairobi","Kilimani","Westlands","Langata","Other"],
  Mombasa: ["Mombasa","Nyali","Likoni","Kisauni","Other"],
  Kiambu: ["Thika","Ruiru","Githunguri","Limuru","Other"],
  Nakuru: ["Nakuru","Naivasha","Gilgil","Molo","Other"],
  Kisumu: ["Kisumu","Kisumu West","Kisumu East","Other"],
  // Sri Lanka
  "Western Province": ["Colombo","Dehiwala","Moratuwa","Mount Lavinia","Other"],
  "Central Province": ["Kandy","Nuwara Eliya","Matale","Other"],
  "Southern Province": ["Galle","Matara","Hambantota","Other"],
  "Northern Province": ["Jaffna","Vavuniya","Kilinochchi","Other"],
  "Eastern Province (Sri Lanka)": ["Trincomalee","Batticaloa","Ampara","Other"],
  // Bangladesh
  Dhaka: ["Dhaka","Gazipur","Narayanganj","Tangail","Other"],
  Chattogram: ["Chattogram","Cox's Bazar","Feni","Comilla","Other"],
  Khulna: ["Khulna","Jessore","Satkhira","Bagerhat","Other"],
  Rajshahi: ["Rajshahi","Pabna","Natore","Bogra","Other"],
  Sylhet: ["Sylhet","Moulvibazar","Habiganj","Sunamganj","Other"],
  // Nepal
  "Bagmati Province": ["Kathmandu","Lalitpur","Bhaktapur","Other"],
  "Gandaki Province": ["Pokhara","Damauli","Baglung","Other"],
  "Lumbini Province": ["Butwal","Bhairahawa","Tansen","Other"],
  "Koshi Province": ["Biratnagar","Dharan","Inaruwa","Other"],
  "Madhesh Province": ["Janakpur","Bardibas","Jaleshwar","Other"],


};
