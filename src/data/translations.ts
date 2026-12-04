import type { AppLocale } from "@/i18n/routing";

export const CATEGORY_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, { name: string; description: string }>>
> = {
  televiseurs: {
    en: {
      name: "Televisions",
      description: "QLED, OLED and 4K UHD Smart TVs from the world's top brands.",
    },
    ar: {
      name: "تلفزيونات",
      description: "تلفزيونات ذكية QLED وOLED و4K UHD من أشهر العلامات العالمية.",
    },
  },
  refrigerateurs: {
    en: {
      name: "Refrigerators",
      description: "Combi, Side-by-Side, and energy-saving No Frost multi-door fridges.",
    },
    ar: {
      name: "ثلاجات",
      description: "ثلاجات كومبي، سايد باي سايد ومتعددة الأبواب بتقنية No Frost الموفرة للطاقة.",
    },
  },
  "machines-a-laver": {
    en: {
      name: "Washing Machines",
      description: "Quiet Inverter front-load, top-load, and washer-dryer appliances.",
    },
    ar: {
      name: "غسالات الملابس",
      description: "غسالات أمامية، علوية وغسالات مجففة بمحرك إنفرتر هادئ.",
    },
  },
  climatiseurs: {
    en: {
      name: "Air Conditioners",
      description: "Tropicalized A+++ Inverter split units built for extreme heat.",
    },
    ar: {
      name: "مكيفات الهواء",
      description: "مكيفات سبليت إنفرتر تروبيكال A+++ هادئة واقتصادية للأجواء الحارة.",
    },
  },
  "air-fryer": {
    en: {
      name: "Air Fryers",
      description: "XXL digital oil-free fryers for fast, healthy everyday cooking.",
    },
    ar: {
      name: "قلايات هوائية",
      description: "قلايات رقمية بدون زيت بسعة كبيرة لطهي صحي وسريع.",
    },
  },
  cuisinieres: {
    en: {
      name: "Cookers & Ovens",
      description: "Gas, dual-fuel cookers and built-in brushed stainless steel ovens.",
    },
    ar: {
      name: "طباخات وأفران",
      description: "طباخات غازية ومختلطة وأفران مدمجة من الستانلس ستيل.",
    },
  },
  "lave-vaisselle": {
    en: {
      name: "Dishwashers",
      description: "Quiet 12 to 15 place-setting dishwashers with eco wash cycles.",
    },
    ar: {
      name: "غسالات الصحون",
      description: "غسالات صحون هادئة بسعة 12 إلى 15 طقماً مع برامج اقتصادية.",
    },
  },
  aspirateurs: {
    en: {
      name: "Vacuum Cleaners",
      description: "Cordless cyclonic stick vacuums, canister and smart robot models.",
    },
    ar: {
      name: "مكانس كهربائية",
      description: "مكانس لاسلكية سيكلونية، تقليدية ومكانس روبوت ذكية.",
    },
  },
  "robots-culinaires": {
    en: {
      name: "Food Processors",
      description: "Multifunction stand mixers, blenders, and kitchen prep machines.",
    },
    ar: {
      name: "محضرات الطعام",
      description: "عجانات احترافية متعددة الوظائف، خلاطات ومحضرات مطبخ.",
    },
  },
  "micro-ondes": {
    en: {
      name: "Microwaves",
      description: "Practical microwave and grill ovens for fast daily heating and cooking.",
    },
    ar: {
      name: "أفران الميكروويف",
      description: "أجهزة عملية للتسخين والشواء والطهي السريع يومياً.",
    },
  },
  "petits-electromenagers": {
    en: {
      name: "Small Appliances",
      description: "Essential everyday coffee makers, irons, blenders, and kitchen helpers.",
    },
    ar: {
      name: "الأجهزة المنزلية الصغيرة",
      description: "آلات القهوة، المكاوي والأجهزة الأساسية للاستعمال اليومي.",
    },
  },
  congelateurs: {
    en: {
      name: "Freezers",
      description: "Vertical No Frost and chest freezers for long-term food preservation.",
    },
    ar: {
      name: "مجمدات",
      description: "مجمدات عمودية No Frost وصناديق حفظ طويلة الأمد.",
    },
  },
  telephones: {
    en: {
      name: "Smartphones",
      description: "Latest official 5G smartphones with local warranty in Algeria.",
    },
    ar: {
      name: "الهواتف الذكية",
      description: "أحدث الهواتف الذكية الرسمية بضمان وتوصيل لجميع الولايات.",
    },
  },
};

export const BRAND_TAGLINE_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, string>>
> = {
  samsung: { en: "TV, Cooling & Laundry", ar: "التلفزيون، التبريد والغسيل" },
  lg: { en: "OLED & Smart Home", ar: "أوليد والمنزل الذكي" },
  bosch: { en: "German Engineering", ar: "الجودة الألمانية" },
  whirlpool: { en: "6th Sense Technology", ar: "تقنية الحاسة السادسة" },
  philips: { en: "Air Fryer & Home Care", ar: "قلايات هوائية والعناية بالمنزل" },
  hisense: { en: "ULED & Air Conditioning", ar: "تلفزيونات ULED وتكييف" },
  condor: { en: "Algerian Leader", ar: "الرائد الجزائري" },
  brandt: { en: "Cooking & Laundry", ar: "الطهي والغسيل" },
  moulinex: { en: "Small Kitchen Appliances", ar: "أجهزة المطبخ الصغيرة" },
  beko: { en: "Eco-Performance", ar: "أداء اقتصادي وموفر" },
  iris: { en: "Local Innovation", ar: "ابتكار جزائري" },
  tcl: { en: "Google TV & Mini-LED", ar: "Google TV وMini-LED" },
  ariston: { en: "Italian Thermal Comfort", ar: "الراحة الحرارية الإيطالية" },
  candy: { en: "Smart Connected Home", ar: "أجهزة ذكية متصلة" },
  electrolux: { en: "Scandinavian Precision", ar: "الدقة الاسكندنافية" },
  haier: { en: "Connected Appliances", ar: "أجهزة منزلية ذكية" },
  midea: { en: "Climate & Home Comfort", ar: "التكييف وراحة المنزل" },
  panasonic: { en: "Japanese Precision", ar: "الدقة اليابانية" },
  rowenta: { en: "Floor Care & Garment Steaming", ar: "الكنس والعناية بالملابس" },
  sharp: { en: "Aquos TV & Refrigeration", ar: "شاشات Aquos والتبريد" },
  toshiba: { en: "Japanese Reliability", ar: "الموثوقية اليابانية" },
};

export const BADGE_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, string>>
> = {
  "NOUVEAUTÉ": { en: "NEW", ar: "جديد" },
  "POPULAIRE": { en: "POPULAR", ar: "الأكثر طلباً" },
  "PROMO": { en: "DEAL", ar: "تخفيض" },
  "MEILLEUR PRIX": { en: "BEST PRICE", ar: "أفضل سعر" },
  "TOP VENTE": { en: "BEST SELLER", ar: "الأكثر مبيعاً" },
};

export const PRODUCT_SLUG_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, { name: string; highlights?: string[] }>>
> = {
  "refrigerateur-samsung-multi-portes-no-frost-580l": {
    en: {
      name: "Samsung 580L Multi-Door No Frost Digital Inverter Fridge (Inox)",
      highlights: ["580 Liters", "Twin Cooling Plus", "Digital Inverter Compressor"],
    },
    ar: {
      name: "ثلاجة Samsung متعددة الأبواب No Frost بسعة 580 لتر ستانلس ستيل",
      highlights: ["580 لتر", "تبريد مزدوج Twin Cooling", "ضاغط Digital Inverter"],
    },
  },
  "televiseur-lg-65-oled-4k-smart-tv": {
    en: {
      name: "LG 65\" OLED 4K Ultra HD Smart TV webOS Pro",
      highlights: ["65-Inch OLED", "α9 AI 4K Processor", "Dolby Vision & Atmos"],
    },
    ar: {
      name: "تلفزيون LG مقاس 65 بوصة OLED 4K ذكي بنظام webOS Pro",
      highlights: ["65 بوصة OLED", "معالج α9 AI 4K", "Dolby Vision و Atmos"],
    },
  },
  "climatiseur-hisense-inverter-18000-btu": {
    en: {
      name: "Hisense Tropical Split Inverter Air Conditioner 18000 BTU A+++",
      highlights: ["18,000 BTU", "Tropicalized Compressor", "Quiet Mode 22 dB"],
    },
    ar: {
      name: "مكيف هواء سبليت Hisense إنفرتر تروبيكال 18000 BTU فئة A+++",
      highlights: ["18,000 BTU", "ضاغط مخصص للحرارة العالية", "وضع هادئ 22 ديسيبل"],
    },
  },
  "aspirateur-balai-sans-fil-philips-powerpro": {
    en: {
      name: "Philips PowerPro Cyclonic 25.2V Cordless Stick Vacuum LED",
      highlights: ["60-Min Runtime", "180° LED Nozzle", "PowerCyclone Filtration"],
    },
    ar: {
      name: "مكنسة عمودية لاسلكية Philips PowerPro 25.2V بإضاءة LED",
      highlights: ["تشغيل حتى 60 دقيقة", "فرشاة LED بزاوية 180°", "فلترة PowerCyclone"],
    },
  },
  "machine-a-laver-bosch-serie-6-9kg": {
    en: {
      name: "Bosch Serie 6 Front-Load Washer 9kg 1400 RPM EcoSilence",
      highlights: ["9 kg Capacity", "EcoSilence Drive Motor", "VarioDrum Care"],
    },
    ar: {
      name: "غسالة ملابس Bosch السلسلة 6 سعة 9 كغ 1400 دورة EcoSilence",
      highlights: ["سعة 9 كغ", "محرك EcoSilence هادئ", "حوض VarioDrum"],
    },
  },
  "air-fryer-philips-xxl-7-2l-digital": {
    en: {
      name: "Philips Series 5000 XXL 7.2L Connected RapidAir Air Fryer",
      highlights: ["7.2L Capacity", "16 Programs", "Viewing Window"],
    },
    ar: {
      name: "قلاية هوائية Philips السلسلة 5000 XXL بسعة 7.2 لتر RapidAir",
      highlights: ["سعة 7.2 لتر", "16 برنامج طهي", "نافذة مراقبة"],
    },
  },
  "cuisiniere-brandt-5-feux-inox-90cm": {
    en: {
      name: "Brandt 90cm 5-Burner Gas & Electric Oven Cooker (Inox)",
      highlights: ["90 cm Width", "Cast Iron Pan Supports", "Convection Oven"],
    },
    ar: {
      name: "طباخة Brandt بعرض 90 سم 5 شعلات وفرن كهربائي ستانلس ستيل",
      highlights: ["عرض 90 سم", "حوامل زهر متينة", "فرن بمروحة حرارية"],
    },
  },
  "lave-vaisselle-whirlpool-14-couverts-inox": {
    en: {
      name: "Whirlpool 14 Place-Settings Dishwasher 6th Sense PowerClean Inox",
      highlights: ["14 Place Settings", "6th Sense Technology", "41 dB Ultra Quiet"],
    },
    ar: {
      name: "غسالة صحون Whirlpool سعة 14 طقماً 6th Sense PowerClean",
      highlights: ["14 طقماً", "تقنية 6th Sense", "هادئة جداً 41 ديسيبل"],
    },
  },
  "robot-patissier-moulinex-masterchef-pro-rouge": {
    en: {
      name: "Moulinex Masterchef Planetary Stand Mixer 1100W 4.6L Steel Bowl",
      highlights: ["1100 W Motor", "4.6 L Steel Bowl", "Metal Pastry Kit"],
    },
    ar: {
      name: "عجانة احترافية Moulinex Masterchef بقوة 1100 واط ووعاء 4.6 لتر",
      highlights: ["محرك 1100 واط", "وعاء ستانلس 4.6 لتر", "طقم حلويات معدني"],
    },
  },
  "micro-ondes-samsung-smart-oven-32l": {
    en: {
      name: "Samsung Smart Oven 32L Combi Grill Microwave (Ceramic)",
      highlights: ["32 Liters", "Ceramic Enamel Cavity", "Grill & Convection"],
    },
    ar: {
      name: "فرن ميكروويف وشواية Samsung Smart Oven بسعة 32 لتر سيراميك",
      highlights: ["32 لتر", "طلاء داخلي سيراميك", "وظيفة شواء وتحمير"],
    },
  },
  "machine-expresso-philips-serie-3200": {
    en: {
      name: "Philips Series 3200 Automatic Espresso Machine Ceramic Grinder",
      highlights: ["100% Ceramic Grinder", "Milk Frother Steam Wand", "Touch Display"],
    },
    ar: {
      name: "آلة تحضير القهوة الأوتوماتيكية Philips السلسلة 3200 بطاحونة سيراميك",
      highlights: ["طاحونة سيراميك 100%", "تبخير الحليب", "شاشة لمس"],
    },
  },
  "congelateur-vertical-condor-no-frost-300l": {
    en: {
      name: "Condor 300L Vertical No Frost Freezer 7 Drawers (Inox)",
      highlights: ["300 Liters", "Full No Frost", "Super Freeze Mode"],
    },
    ar: {
      name: "مجمد عمودي Condor No Frost بسعة 300 لتر 7 أدراج ستانلس ستيل",
      highlights: ["300 لتر", "تبريد شامل No Frost", "تجميد فائق السرعة"],
    },
  },
  "smartphone-samsung-galaxy-s24-ultra-256go": {
    en: {
      name: "Samsung Galaxy S24 Ultra 5G 256GB Titanium Smartphone",
      highlights: ["256 GB / 12 GB RAM", "Dynamic AMOLED 2X Display", "Integrated S Pen"],
    },
    ar: {
      name: "هاتف Samsung Galaxy S24 Ultra 5G سعة 256 جيغا تيتانيوم",
      highlights: ["256 جيغا / 12 جيغا رام", "شاشة Dynamic AMOLED 2X", "قلم S Pen مدمج"],
    },
  },
  "refrigerateur-condor-combine-no-frost-460l": {
    en: {
      name: "Condor Combi No Frost Refrigerator 460L Inox Finish",
      highlights: ["460 Liters", "Total No Frost", "A+ Energy Class"],
    },
    ar: {
      name: "ثلاجة Condor كومبي No Frost بسعة 460 لتر لون فضي",
      highlights: ["460 لتر", "Total No Frost", "فئة الطاقة A+"],
    },
  },
  "televiseur-tcl-55-qled-4k-google-tv": {
    en: {
      name: "TCL 55\" QLED Pro 4K Google TV HDR10+ Dolby Atmos",
      highlights: ["55-Inch QLED", "Google TV", "120Hz Game Accelerator"],
    },
    ar: {
      name: "تلفزيون TCL مقاس 55 بوصة QLED Pro 4K بنظام Google TV",
      highlights: ["55 بوصة QLED", "نظام Google TV", "معدل تحديث 120Hz للألعاب"],
    },
  },
  "machine-a-laver-beko-prosmart-8kg": {
    en: {
      name: "Beko ProSmart Inverter 8kg SteamCure Washing Machine",
      highlights: ["8 kg", "SteamCure Hygiene Function", "ProSmart Inverter Motor"],
    },
    ar: {
      name: "غسالة ملابس Beko ProSmart Inverter بسعة 8 كغ بتقنية البخار SteamCure",
      highlights: ["8 كغ", "تقنية التعقيم بالبخار", "محرك ProSmart إنفرتر"],
    },
  },
};

export const WILAYA_TRANSLATIONS: Record<
  string,
  { en: string; ar: string }
> = {
  "01 - Adrar": { en: "01 - Adrar", ar: "01 - أدرار" },
  "02 - Chlef": { en: "02 - Chlef", ar: "02 - الشلف" },
  "03 - Laghouat": { en: "03 - Laghouat", ar: "03 - الأغواط" },
  "04 - Oum El Bouaghi": { en: "04 - Oum El Bouaghi", ar: "04 - أم البواقي" },
  "05 - Batna": { en: "05 - Batna", ar: "05 - باتنة" },
  "06 - Béjaïa": { en: "06 - Bejaia", ar: "06 - بجاية" },
  "07 - Biskra": { en: "07 - Biskra", ar: "07 - بسكرة" },
  "08 - Béchar": { en: "08 - Bechar", ar: "08 - بشار" },
  "09 - Blida": { en: "09 - Blida", ar: "09 - البليدة" },
  "10 - Bouira": { en: "10 - Bouira", ar: "10 - البويرة" },
  "11 - Tamanrasset": { en: "11 - Tamanrasset", ar: "11 - تمنراست" },
  "12 - Tébessa": { en: "12 - Tebessa", ar: "12 - تبسة" },
  "13 - Tlemcen": { en: "13 - Tlemcen", ar: "13 - تلمسان" },
  "14 - Tiaret": { en: "14 - Tiaret", ar: "14 - تيارت" },
  "15 - Tizi Ouzou": { en: "15 - Tizi Ouzou", ar: "15 - تيزي وزو" },
  "16 - Alger (Stock Central)": {
    en: "16 - Algiers (Central Warehouse)",
    ar: "16 - الجزائر (المستودع المركزي)",
  },
  "17 - Djelfa": { en: "17 - Djelfa", ar: "17 - الجلفة" },
  "18 - Jijel": { en: "18 - Jijel", ar: "18 - جيجل" },
  "19 - Sétif": { en: "19 - Setif", ar: "19 - سطيف" },
  "20 - Saïda": { en: "20 - Saida", ar: "20 - سعيدة" },
  "21 - Skikda": { en: "21 - Skikda", ar: "21 - سكيكدة" },
  "22 - Sidi Bel Abbès": { en: "22 - Sidi Bel Abbes", ar: "22 - سيدي بلعباس" },
  "23 - Annaba": { en: "23 - Annaba", ar: "23 - عنابة" },
  "24 - Guelma": { en: "24 - Guelma", ar: "24 - قالمة" },
  "25 - Constantine": { en: "25 - Constantine", ar: "25 - قسنطينة" },
  "26 - Médéa": { en: "26 - Medea", ar: "26 - المدية" },
  "27 - Mostaganem": { en: "27 - Mostaganem", ar: "27 - مستغانم" },
  "28 - M'Sila": { en: "28 - M'Sila", ar: "28 - المسيلة" },
  "29 - Mascara": { en: "29 - Mascara", ar: "29 - معسكر" },
  "30 - Ouargla": { en: "30 - Ouargla", ar: "30 - ورقلة" },
  "31 - Oran": { en: "31 - Oran", ar: "31 - وهران" },
  "32 - El Bayadh": { en: "32 - El Bayadh", ar: "32 - البيض" },
  "33 - Illizi": { en: "33 - Illizi", ar: "33 - إليزي" },
  "34 - Bordj Bou Arréridj": { en: "34 - Bordj Bou Arreridj", ar: "34 - برج بوعريريج" },
  "35 - Boumerdès": { en: "35 - Boumerdes", ar: "35 - بومرداس" },
  "36 - El Tarf": { en: "36 - El Tarf", ar: "36 - الطارف" },
  "37 - Tindouf": { en: "37 - Tindouf", ar: "37 - تندوف" },
  "38 - Tissemsilt": { en: "38 - Tissemsilt", ar: "38 - تيسمسيلت" },
  "39 - El Oued": { en: "39 - El Oued", ar: "39 - الوادي" },
  "40 - Khenchela": { en: "40 - Khenchela", ar: "40 - خنشلة" },
  "41 - Souk Ahras": { en: "41 - Souk Ahras", ar: "41 - سوق أهراس" },
  "42 - Tipaza": { en: "42 - Tipaza", ar: "42 - تيبازة" },
  "43 - Mila": { en: "43 - Mila", ar: "43 - ميلة" },
  "44 - Aïn Defla": { en: "44 - Ain Defla", ar: "44 - عين الدفلى" },
  "45 - Naâma": { en: "45 - Naama", ar: "45 - النعامة" },
  "46 - Aïn Témouchent": { en: "46 - Ain Temouchent", ar: "46 - عين تموشنت" },
  "47 - Ghardaïa": { en: "47 - Ghardaia", ar: "47 - غرداية" },
  "48 - Relizane": { en: "48 - Relizane", ar: "48 - غليزان" },
  "49 - Timimoun": { en: "49 - Timimoun", ar: "49 - تيميمون" },
  "50 - Bordj Badji Mokhtar": { en: "50 - Bordj Badji Mokhtar", ar: "50 - برج باجي مختار" },
  "51 - Ouled Djellal": { en: "51 - Ouled Djellal", ar: "51 - أولاد جلال" },
  "52 - Béni Abbès": { en: "52 - Beni Abbes", ar: "52 - بني عباس" },
  "53 - In Salah": { en: "53 - In Salah", ar: "53 - عين صالح" },
  "54 - In Guezzam": { en: "54 - In Guezzam", ar: "54 - عين قزام" },
  "55 - Touggourt": { en: "55 - Touggourt", ar: "55 - تقرت" },
  "56 - Djanet": { en: "56 - Djanet", ar: "56 - جانت" },
  "57 - El M'Ghair": { en: "57 - El M'Ghair", ar: "57 - المغير" },
  "58 - El Meniaa": { en: "58 - El Meniaa", ar: "58 - المنيعة" },
};
