export type ProductCategory =
  | 'Command & Control'
  | 'UAV & Avionics'
  | 'Communications'
  | 'Naval & Navigation'
  | 'Intelligence & Civil';

export interface CatalogProduct {
  id: string;
  name: string;
  subtitle: string;
  aliases: string[];
  category: ProductCategory;
  domains: string[];
  summary: string;
  highlights: string[];
  specsAvailable: boolean;
  keySpecs: string[];
  sourceRef: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'mandhala-cms',
    name: 'MANDHALA (MK2) / AXYS-CMS',
    subtitle: 'Combat Management System',
    aliases: ['CMS', 'AXYS-CMS', 'MANDHALA-NG', 'Mandhala-Mk2'],
    category: 'Naval & Navigation',
    domains: ['Naval Vessels', 'Maritime Warfare', 'NCW'],
    summary:
      'Sistem manajemen tempur kapal perang terintegrasi untuk pengawasan, evaluasi ancaman, koordinasi tempur (ASuW, AAW, ASW, NGS, EW), dan interoperabilitas Link ID.',
    highlights: [
      'Warfare: ASuW, AAW, ASW, NGS, EW',
      'Integrasi penuh LINK ID & UAV Ready',
      'Konsol MFC, Electronic Control Cabinet & LSD',
    ],
    specsAvailable: true,
    keySpecs: [
      'Display: 30–32" LCD Monitor hingga 2K',
      'Dimensi: 953 (D) × 833 (W) × 1496 (H) mm',
      'Bobot estimasi: ±150 kg | Daya: 1800 Watt',
      'Network: Gigabit Ethernet + UPS',
    ],
    sourceRef: 'CMS Eng Ver.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 5)',
  },
  {
    id: 'axys-isr',
    name: 'AXYS-ISR',
    subtitle: 'ISR Command Control System',
    aliases: ['AXYS - ISR', 'ISR C2 System'],
    category: 'Command & Control',
    domains: ['Multi-Domain C4ISR', 'Space / Air / Sea / Land'],
    summary:
      'Pusat kendali digital yang memadukan sensor ruang angkasa, udara, laut, dan darat (Radar, AIS, EO/IR, ESM, MAD) ke dalam satu peta taktis real-time.',
    highlights: [
      'Sensor fusion multi-domain & database intelijen',
      'Territorial Violation Warning (ADIZ, ACM, Defended Area)',
      'Recording & Replay, Message over Link, Export Report',
    ],
    specsAvailable: false,
    keySpecs: ['Spesifikasi angka (daya/dimensi/bobot) belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'AXYS-ISR English Ver.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 16)',
  },
  {
    id: 'axys-ms',
    name: 'AXYS-MS (CTDLS)',
    subtitle: 'MPA Mission System',
    aliases: ['AXYS - MS', 'CTDLS AXYS-MS', 'MPA Mission System'],
    category: 'Command & Control',
    domains: ['Maritime Patrol Aircraft', 'ASW', 'SAR', 'MDA'],
    summary:
      'Otak dan pusat misi Maritime Patrol Aircraft (MPA) yang menyatukan Radar, EO/IR, ESM, akustik/sonobuoy, serta Magnetic Anomaly Detector (MAD) untuk deteksi ancaman maritim.',
    highlights: [
      'Sensor Fusion & Dynamic Threat Behavioral Profiling',
      'Deteksi anomali AIS & Magnetic Anomaly Detector (MAD)',
      'Multi-layered Maritime Domain Awareness (ISR, SAR, C4ISR)',
    ],
    specsAvailable: false,
    keySpecs: ['Spesifikasi SWaP (dimensi/bobot/daya) belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'AXYS-MS CTDLS Eng Ver.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 15)',
  },
  {
    id: 'axys-md',
    name: 'AXYS-MD (JTC2)',
    subtitle: 'Joint Tactical Command Control',
    aliases: ['AXYS - MD', 'JTC2', 'ARMY JTC2', 'AIRFORCE JTC2', 'NAVAL JTC2'],
    category: 'Command & Control',
    domains: ['Tri-Service Joint Ops', 'Army / Air Force / Navy'],
    summary:
      'Platform Komando & Kendali lintas matra (Darat, Udara, Laut) bertenaga AI untuk evaluasi ancaman, penugasan misi, optimasi rute, dan visualisasi medan tempur gabungan.',
    highlights: [
      'Modul ARMY JTC2, AIRFORCE JTC2, dan NAVAL JTC2',
      'AI-Powered: Threat Evaluation, Auto Track ID, Route Optimization',
      'Dukungan peta Raster, Vector, Potrud, Pushidrosal, DisTopad',
    ],
    specsAvailable: false,
    keySpecs: ['Spesifikasi kapasitas server/operator belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 17 / Katalog Hal. 15)',
  },
  {
    id: 'link-id',
    name: 'Link ID (TDL)',
    subtitle: 'National Tactical Data Link',
    aliases: ['LINK ID', 'TDL', 'Tactical Data Link'],
    category: 'Communications',
    domains: ['Joint Multi-Domain', 'Network-Centric Warfare'],
    summary:
      'Tactical Data Link nasional berdaulat (bebas embargo asing) untuk pertukaran data taktis otomatis dan terenkripsi antar platform udara, kapal permukaan, kapal selam, dan C2 darat.',
    highlights: [
      'Multi-mode LOS, ELOS, BLOS (V/UHF & HF simultan) + Relay',
      'Enkripsi terintegrasi, ARQ, Self-Forming & Late Network Entry',
      'Dukungan Over-The-Horizon Targeting (OTHT) & PLI',
    ],
    specsAvailable: false,
    keySpecs: ['Spesifikasi bit-rate, pita RF & cipher enkripsi belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'TDL Eng Ver_update.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 14)',
  },
  {
    id: 'centrinav',
    name: 'CENTRINAV (NDDU)',
    subtitle: 'Navigation Data Distribution System',
    aliases: ['NDDU', 'Navigation Data Distribution Unit'],
    category: 'Naval & Navigation',
    domains: ['Naval Vessels', 'Maritime', 'Aviation'],
    summary:
      'Subsistem pengumpul, sinkronisasi, dan distribusi data navigasi real-time (posisi, kecepatan, heading, waktu) dengan manajemen berbasis web dan simulasi pelatihan.',
    highlights: [
      'Protokol NMEA-0183, IEC 61162-1/2/450 & Proprietary ICD',
      'Sinkronisasi presisi tinggi (NTP, GPS Time / IRIG-B)',
      'Web-based Admin, Auto Data Logger & Simulasi Sensor',
    ],
    specsAvailable: true,
    keySpecs: [
      'Frekuensi update: hingga 100 Hz',
      'Port Serial/Digital/Analog: hingga 32 port (RS-422/485/232)',
      'Ethernet: hingga 20 port Gigabit Ethernet (unlimited clients)',
      'Marine-grade hardware + Marine-grade UPS',
    ],
    sourceRef: 'NDDU Eng Ver.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 21)',
  },
  {
    id: 'omnicom-gb',
    name: 'OMNICOM-GB',
    subtitle: 'Integrated Communication — Ground Base',
    aliases: ['OMNICOM - GB', 'Voice & Video Communication System'],
    category: 'Communications',
    domains: ['Ground Command Center', 'Ground-to-Ground / Air'],
    summary:
      'Solusi komunikasi terpadu markas darat berbasis IP/VoIP (standar EUROCAE ED-137) dan video WebRTC yang menggabungkan jaringan IP modern dengan radio legacy.',
    highlights: [
      'Standar EUROCAE ED-137 untuk Ground-to-Ground & Ground-to-Air',
      'Voice (VoIP, recording, gateway) & Video Conference (WebRTC)',
      'Arsitektur redundan & hybrid IP + Non-IP Radio',
    ],
    specsAvailable: false,
    keySpecs: ['Kapasitas kanal/pengguna maksimum & daya belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'OMNICOM-GB.pdf (Hal. 1) & Brosur PT Len Industri (2).pdf (Hal. 11)',
  },
  {
    id: 'omnicom-nv',
    name: 'OMNICOM-NV',
    subtitle: 'Integrated Communication — Naval Version',
    aliases: ['OMNICOM - NV', 'OMNICORE - NV', 'Naval ICS'],
    category: 'Communications',
    domains: ['Naval Vessels', 'Shipboard Comms'],
    summary:
      'Sistem komunikasi internal & eksternal kapal berbasis jaringan IP dengan 3 varian Voice Terminal Unit (VTU Full, Limited, dan Specific Function).',
    highlights: [
      'UI grafis layar sentuh dengan ikon kanal & indikator status',
      'Housing aluminium alloy IP54 (Full) & IP67 (Limited/Specific)',
      'Opsi kepatuhan EMC MIL-STD-461G',
    ],
    specsAvailable: true,
    keySpecs: [
      'Power: PoE 48 VDC (<15W Full/Limited, <12W Specific)',
      'Dimensi VTU: ±200 × 150 × 60 mm',
      'Suhu operasi: -10°C s.d. +55°C (kelembapan 5–95%)',
      'Audio: Loudspeaker 4W + port headset MIL-grade / bone-conduction',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 12 / Katalog Hal. 10)',
  },
  {
    id: 'omnicom-mp',
    name: 'OMNICOM-MP',
    subtitle: 'Integrated Communication — Mobile Platform',
    aliases: ['OMNICOM - MP', 'Armored Vehicle Intercom'],
    category: 'Communications',
    domains: ['Armored Vehicles', 'Land Tactical'],
    summary:
      'Sistem intercom modular tangguh untuk kendaraan lapis baja dengan integrasi radio taktis eksternal dan Battle Management System (BMS).',
    highlights: [
      'Arsitektur Hybrid Modular (Analog + ekspansi IP)',
      'VOX, PTT, Priority Channels & konektor NATO 10-pin',
      'Standar militer MIL-STD-810G, MIL-STD-461F & MIL-STD-1275',
    ],
    specsAvailable: true,
    keySpecs: [
      'Kapasitas: hingga 6 terminal kru & 4 radio eksternal (HF/VHF/UHF)',
      'Tegangan: 18–32 VDC | Daya: <25 W/unit',
      'Suhu ekstrem: -40°C s.d. +71°C',
      'Dimensi terminal: ~150 × 100 × 45 mm',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 13 / Katalog Hal. 11)',
  },
  {
    id: 'did-311',
    name: 'DID 3.11',
    subtitle: 'Tactical Class Unmanned Aerial Vehicle',
    aliases: ['DID 3.11 UAV', 'Tactical Class UAV'],
    category: 'UAV & Avionics',
    domains: ['Long-Endurance ISR', 'Maritime & Border Patrol'],
    summary:
      'UAV kelas taktis berarsitektur terbuka modular dengan daya tahan terbang hingga 16 jam, lepas landas beroda, serta komunikasi LOS dan Satcom (BLOS).',
    highlights: [
      'Modular open system untuk misi ISR jarak jauh',
      'Komunikasi ganda LOS (150 km) & Satcom BLOS (hingga 1.700 km)',
      'Wheeled take-off & landing dengan mesin 4-silinder 25,5 kW',
    ],
    specsAvailable: true,
    keySpecs: [
      'MTOW: 360 kg | Payload reguler: 50 kg (maks 80 kg)',
      'Endurance: hingga 16 jam | Ceiling: 5.000 m',
      'Kecepatan jelajah: 100–180 km/jam | Bahan bakar: 160 L',
      'Wingspan: 9,38 m | Panjang: 4,39 m',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 7–8 / Katalog Hal. 05–06)',
  },
  {
    id: 'aerobait',
    name: 'AEROBAIT (TD120 & TD170)',
    subtitle: 'Aerial Target Drone',
    aliases: ['Target Drone', 'TD120', 'TD170'],
    category: 'UAV & Avionics',
    domains: ['Air Defense Training', 'Gunnery Simulation'],
    summary:
      'Drone target simulator ancaman udara dengan peluncur ketapel ringan, autopilot waypoint, 4 flare asap pelacak, opsi Missed Distance Indicator (MDI), dan pemulihan parasut.',
    highlights: [
      '2 varian operasional: TD120 & TD170',
      'Autopilot digital, GPS terintegrasi & fail-safe independen',
      'Opsi Missed Distance Indicator (MDI) untuk latihan penembakan',
    ],
    specsAvailable: true,
    keySpecs: [
      'TD120: 15–20 kg, 12 HP, 32–180 km/jam, ±10 km, ±30 menit',
      'TD170: 17–27 kg, 17 HP, 80–200 km/jam, ±40 km, ±60 menit',
      'Wingspan: 3,00 m (TD120) / 3,19 m (TD170)',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 6 / Katalog Hal. 04)',
  },
  {
    id: 'autacs',
    name: 'AUTACS (FCC & GCS)',
    subtitle: 'UAV Flight Control Computer & GCS',
    aliases: ['AUTACS-FCC', 'AUTACS-GCS', 'Flight Control Computer'],
    category: 'UAV & Avionics',
    domains: ['Indigenous Avionics', 'Fixed-Wing / Multi-Rotor UAV'],
    summary:
      'Komputer kendali terbang (FCC) dan Ground Control Station (GCS) buatan dalam negeri bersama Kemhan RI untuk UAV sayap tetap, multi-rotor, dan single-rotor.',
    highlights: [
      'Mode terbang: Manual, Assisted, Autopilot, Go Home, Loiter, Go Here',
      'Internal AHRS & barometer, kompatibel Ublox GPS & Xsens',
      'GCS tahan air layar ganda dengan 3 baterai tambahan',
    ],
    specsAvailable: true,
    keySpecs: [
      'FCC: 130×100×28 mm, 150 g, 18–30 VDC, 10CH PWM, RS232/UART/I2C/SBUS',
      'GCS: 977×417×156 mm, 18 kg, operasi hingga 6 jam',
      'Daya GCS: 220 VAC + 3 baterai @ 25.000 mAh',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 9 / Katalog Hal. 07)',
  },
  {
    id: 'aerosight',
    name: 'AEROSIGHT',
    subtitle: 'Intelligent Surveillance VTOL UAV',
    aliases: ['Intelligent Surveillance System', 'VTOL UAV'],
    category: 'UAV & Avionics',
    domains: ['Tactical Recon', 'Mobile Platform', 'Effector Cueing'],
    summary:
      'UAV VTOL portabel berkamera EO/IR dengan Smart Landing System untuk mendarat di atas kendaraan bergerak serta siap terintegrasi dengan efektor (kanon, peluncur rudal, kamikaze drone).',
    highlights: [
      'Smart Landing System di kendaraan bergerak',
      'GCS adaptif (platform bergerak atau stasiun tetap)',
      'Siap integrasi efektor & transmisi data real-time',
    ],
    specsAvailable: true,
    keySpecs: [
      'Wingspan: 2.400 mm | Panjang: 1.100 mm | Tinggi: 300 mm',
      'Bobot lepas landas: 8 kg',
      'Kecepatan: 70–90 km/jam | Jarak: ±20 km | Endurance: ±45 menit',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 10 / Katalog Hal. 08)',
  },
  {
    id: 'minds',
    name: 'MINDS',
    subtitle: 'Multi-Intelligence Decision Support System',
    aliases: ['Multi-INT DSS', 'Multi-Intelligence DSS'],
    category: 'Intelligence & Civil',
    domains: ['TNI / Polri / BIN', 'Multi-INT Analytics'],
    summary:
      'Perangkat lunak intelijen berbasis AI untuk pengumpulan, fusi, dan analisis HUMINT, OSINT, GEOINT, SIGINT, IMINT, AIS, ADS-B, serta crawling media sosial & berita.',
    highlights: [
      'Social Media & News Crawling + Daily Field Report',
      'Analisis jejaring sosial, pola kejahatan & anomali lintasan kapal',
      'Peringatan dini (early warning) & ringkasan laporan otomatis',
    ],
    specsAvailable: false,
    keySpecs: ['Sizing infrastruktur server & throughput belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 18 / Katalog Hal. 16)',
  },
  {
    id: 'maestro',
    name: 'MAESTRO',
    subtitle: 'Integrated Asset Management System',
    aliases: ['Asset Management & MRO', 'KMS / LMS'],
    category: 'Intelligence & Civil',
    domains: ['Defense Logistics', 'Enterprise MRO', 'Civil'],
    summary:
      'Platform manajemen aset terintegrasi berbasis AI yang menyatukan pelacakan aset, suku cadang, MRO (5 mode pemeliharaan), KMS, E-Library, Ticketing, dan Work Order.',
    highlights: [
      '5 mode: Assertive, Predictive, Preventive, Condition-Based, Reactive',
      'Modul Work Order, Ticketing, Smart Data Entry & Asset Distribution',
      'Terintegrasi dengan KMS, LMS & E-Library',
    ],
    specsAvailable: false,
    keySpecs: ['Arsitektur hosting & integrasi API ERP belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 19 / Katalog Hal. 17)',
  },
  {
    id: 'xmover',
    name: 'XMover',
    subtitle: 'AI-Driven Fleet Management System',
    aliases: ['X-Mover', 'Fleet Management System'],
    category: 'Intelligence & Civil',
    domains: ['Public Transport', 'Logistics', 'Smart City'],
    summary:
      'Sistem manajemen armada transportasi publik & logistik berbasis AI dengan face recognition pengemudi, pemantauan perilaku berkendara, prediksi permintaan, dan pembayaran cashless.',
    highlights: [
      'AVL (GPS Locator), AFC (Cashless/e-Money), RMS, VOP & PIS',
      'AI Face Recognition driver, driver behavior & people counting',
      'Aplikasi Web dan Mobile terintegrasi',
    ],
    specsAvailable: false,
    keySpecs: ['Spesifikasi hardware OBU & standar payment gateway belum tercantum di brosur — perlu konfirmasi PO.'],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 20 / Katalog Hal. 18)',
  },
  {
    id: 'sprint',
    name: 'SPRINT',
    subtitle: 'Tactical Electric Trail Motorcycle',
    aliases: ['Tactical Electric Motorcycle', 'Stealth Electric Bike'],
    category: 'Intelligence & Civil',
    domains: ['Special Forces', 'Border Patrol', 'Disaster Relief'],
    summary:
      'Motor trail listrik senyap (low-signature stealth) untuk pasukan khusus, pengintaian, reaksi cepat, patroli perbatasan, hingga operasi kebencanaan dan lingkungan.',
    highlights: [
      'Mobilitas off-road senyap dengan pengisian daya fleksibel di lapangan',
      'Kompatibel generator lapangan, panel surya & daya kendaraan',
      'Suspensi teleskopik & ban dual purpose',
    ],
    specsAvailable: true,
    keySpecs: [
      'Motor: High-torque DC 3 kW | Top Speed: 80 km/jam',
      'Jarak tempuh: hingga 90 km/cas | Cas: 4–8 jam',
      'Baterai: Military-grade Lithium-Ion',
      'Bobot: 120 kg ± 5% | Payload: ±190 kg',
    ],
    sourceRef: 'Brosur PT Len Industri (2).pdf (Hal. 22 / Katalog Hal. 20)',
  },
];
