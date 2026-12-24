/**
 * ============================================================================
 * CENTRALIZED PUBLIC SITE DATA • ARUNA (Aksi Relawan Untuk Nurani)
 * Kedudukan: Daerah Istimewa Yogyakarta, Indonesia
 * ============================================================================
 * Satu sumber data terpusat untuk seluruh 6 slide website ARUNA.
 * Perubahan dari Admin CMS disimpan ke localStorage (`aruna_site_cms_v1`)
 * dan dapat diekspor ke JSON untuk dipindahkan permanen ke file ini.
 */

// URL Web App Google Apps Script (.../exec) untuk sinkronisasi real-time Slide 5 & CMS.
// Biarkan kosong ('') jika belum dideploy, atau isi di sini / lewat Admin Panel CMS.
window.APPS_SCRIPT_URL = '';

window.DEFAULT_SITE_DATA = {
  schemaVersion: 7,
  // Slide 1 / Hero & 10 Rotating Quotes
  hero: {
    version: 2,
    wordmark: 'ARUNA',
    subheadline:
      'Gerakan relawan muda di Yogyakarta untuk aksi sosial, tanggap bencana, dan donasi transparan.',
    rotationIntervalMs: 5000,
    quotes: [
      'Kebaikan tidak berhenti karena <em>keterbatasan.</em> Ia tumbuh karena <em>kepedulian.</em>',
      'Seperti cahaya fajar menembus awan, kami hadir membawa <em>harapan baru</em> bagi <em>sesama.</em>',
      'Ketulusan nurani baru bermakna saat diwujudkan menjadi <em>aksi nyata</em> di <em>lapangan.</em>',
      'Setiap individu berhak atas <em>ruang empati</em> untuk didengar, dihargai, dan <em>diterima.</em>',
      'Kebaikan kecil yang dilakukan bersama mampu menyalakan <em>perubahan</em> yang <em>berkelanjutan.</em>',
      'Perbedaan bukan sekat, melainkan kekuatan untuk merajut <em>solidaritas</em> dan <em>kebersamaan.</em>',
      'Amanah dijaga bukan dengan janji, melainkan dengan <em>transparansi</em> yang <em>terbuka.</em>',
      'Ketika satu tangan terulur dengan <em>tulus</em>, sebuah kehidupan kembali menemukan <em>terangnya.</em>',
      'Gerakan kemanusiaan yang <em>tanggap</em> dimulai dari keberanian untuk <em>peduli hari ini.</em>',
      'Dari Yogyakarta untuk <em>nurani</em>, bergerak bersama dan berdampak <em>nyata.</em>',
    ],
  },

  // Slide 2 / Filosofi, Visi & 4 Misi Utama
  about: {
    version: 3,
    chapterLabel: 'Filosofi, Visi & Misi • D.I. Yogyakarta',
    philosophyHtml:
      '“Seperti <em>cahaya fajar</em> yang menembus awan, ARUNA hadir membawa harapan baru bagi sesama lewat kebaikan yang <em>nyata, tulus, dan terbuka.</em>”',
    philosophyAttrib: 'ARUNA • Aksi Relawan Untuk Nurani',
    visionLabel: 'Visi Resmi',
    visionHtml:
      '“Menjadi <em class="ed-serif--gold">fajar harapan</em> bagi sesama melalui gerakan kemanusiaan yang tanggap, tulus, dan berkelanjutan.”',
    editorialPhotoUrl: '',
    editorialPhotoCaption: 'Aksi Lapangan • D.I. Yogyakarta',
    missions: [
      {
        code: '01 / MISI',
        icon: 'heart',
        title: 'Ruang Empati',
        desc: 'Ruang aman dan hangat tempat setiap orang didengar dan dihargai.',
      },
      {
        code: '02 / MISI',
        icon: 'compass',
        title: 'Aksi Nyata',
        desc: 'Bantuan lapangan yang dicek langsung agar benar-benar tepat sasaran.',
      },
      {
        code: '03 / MISI',
        icon: 'users',
        title: 'Solidaritas Kebersamaan',
        desc: 'Merangkul semua kalangan untuk memperkuat gotong royong di Yogyakarta.',
      },
      {
        code: '04 / MISI',
        icon: 'sunrise',
        title: 'Perubahan Berkelanjutan',
        desc: 'Gerakan kebaikan yang rapi, konsisten, dan berdampak jangka panjang.',
      },
    ],
  },

  // Slide 3 / 5 Program Utama (Progressive Disclosure: 5 Scannable Cards + Detail Modal)
  programs: {
    version: 3,
    chapterLabel: 'Program & Bidang Aksi',
    headingHtml: 'Lima inisiatif utama untuk dampak yang <em>nyata.</em>',
    aside:
      'Klik program untuk melihat target, penerima manfaat, dan cara ikut membantu.',
    ctaLabel: 'Dukung Program Ini',
    items: [
      {
        shortTag: 'Utama',
        icon: 'moon',
        category: 'Program Unggulan',
        period: 'Feb – Ramadan 2027',
        title: 'Berbagi Ramadan',
        tagline: 'Paket berbuka bergizi dan sembako bagi warga membutuhkan di Yogyakarta.',
        desc: 'Program unggulan tahunan ARUNA untuk berbagi kehangatan Ramadan melalui makanan berbuka bergizi dan paket sembako bagi warga yang membutuhkan di Yogyakarta.',
        highlights: [
          { label: 'Target', value: '600 Paket Berbuka & 70 Paket Sembako' },
          { label: 'Sasaran', value: 'Panti asuhan, lansia tunggal & pekerja harian' },
          { label: 'Transparansi', value: 'Laporan nota terbuka maksimal H+14' },
        ],
        ctaLabel: 'Dukung Program Ini',
        ctaAction: 'donate',
      },
      {
        shortTag: 'Rutin',
        icon: 'package',
        category: 'Aksi Sosial Rutin',
        period: 'Berkelanjutan',
        title: 'Sembako & Jumat Berkah',
        tagline: 'Berbagi makan dan pangan pokok rutin di titik terverifikasi DIY.',
        desc: 'Aksi berbagi rutin di luar bulan Ramadan untuk membantu memenuhi kebutuhan makan dan pangan pokok warga rentan di sekitar Daerah Istimewa Yogyakarta.',
        highlights: [
          { label: 'Bentuk', value: 'Nasi kotak Jumat Berkah & paket sembako' },
          { label: 'Cakupan', value: 'Aksi rutin di titik terverifikasi DIY' },
          { label: 'Sumber', value: '100% donasi publik tercatat terbuka' },
        ],
        ctaLabel: 'Dukung Program Ini',
        ctaAction: 'donate',
      },
      {
        shortTag: 'Tanggap',
        icon: 'shield',
        category: 'Respon Darurat',
        period: 'Siaga Lapangan',
        title: 'Tanggap Kemanusiaan & Kebencanaan',
        tagline: 'Gerak cepat logistik darurat saat musibah melanda warga sekitar.',
        desc: 'Gerak cepat relawan untuk menyalurkan bantuan logistik darurat dan dukungan lapangan saat terjadi musibah atau kondisi darurat di masyarakat.',
        highlights: [
          { label: 'Bentuk', value: 'Logistik darurat, pangan & kebutuhan dasar' },
          { label: 'Alur', value: 'Survei cepat kebutuhan langsung di lokasi' },
          { label: 'Kolaborasi', value: 'Terbuka untuk mitra komunitas & lokal' },
        ],
        ctaLabel: 'Dukung Program Ini',
        ctaAction: 'donate',
      },
      {
        shortTag: 'Kapasitas',
        icon: 'sparkles',
        category: 'Ruang Relawan',
        period: 'Berkelanjutan',
        title: 'Beyond Volunteering',
        tagline: 'Ruang belajar anak muda mengasah empati, kepemimpinan, dan kerja lapangan.',
        desc: 'Ruang belajar dan bertumbuh bagi anak muda untuk mengasah kepedulian sosial, kerja tim, dan pengalaman langsung di dunia kerelawanan.',
        highlights: [
          { label: 'Fokus', value: 'Pelatihan lapangan, kepemimpinan & kolaborasi' },
          { label: 'Terbuka untuk', value: 'Pelajar, mahasiswa & pemuda DIY' },
          { label: 'Dampak', value: 'Membangun jejaring relawan yang solid' },
        ],
        ctaLabel: 'Gabung Relawan',
        ctaAction: 'volunteer',
      },
      {
        shortTag: 'Edukasi',
        icon: 'mic',
        category: 'Media & Literasi',
        period: 'Berkelanjutan',
        title: 'Podcast & Edukasi Kemanusiaan',
        tagline: 'Obrolan ringan seputar kisah relawan, isu sosial, dan empati sehari-hari.',
        desc: 'Obrolan santai tapi bermakna seputar isu sosial, kisah lapangan relawan, dan cara sederhana menumbuhkan empati di kehidupan sehari-hari.',
        highlights: [
          { label: 'Format', value: 'Serial audio-visual & cuplikan Reels/TikTok' },
          { label: 'Topik', value: 'Kisah relawan, empati & isu sosial sekitar' },
          { label: 'Kanal', value: 'Dipublikasikan rutin di media sosial ARUNA' },
        ],
        ctaLabel: 'Ikuti di Media Sosial',
        ctaAction: 'social',
        ctaUrl: 'https://instagram.com/arunaforhumanity',
      },
    ],
  },

  // Slide 4 / Roadmap 3 Fase (Desember 2026 – Ramadan 2027)
  roadmap: {
    version: 3,
    chapterLabel: 'Peta Jalan • Des 2026 – Ramadan 2027',
    headingHtml: 'Tiga fase kerja yang <em>terencana</em> & <em>terukur.</em>',
    aside:
      'Tiga tahap sederhana dari persiapan sistem hingga laporan nota terbuka.',
    phases: [
      {
        badge: 'FASE 1',
        icon: 'layers',
        period: 'Desember 2026',
        title: 'Siapkan Sistem & Edukasi',
        desc: 'Pondasi transparansi dan edukasi siap sebelum membuka donasi publik.',
        shortPoints: [
          { label: 'Rekening Terpisah', text: 'Kas donasi khusus & pencatatan terbuka.' },
          { label: 'Konten Edukasi', text: 'Kampanye Beyond Volunteering di medsos.' },
          { label: 'Podcast Perdana', text: 'Obrolan empati & kisah relawan ARUNA.' },
        ],
        bullets: [
          'Pemisahan penuh rekening khusus donasi & sistem pembukuan terbuka.',
          'Peluncuran kampanye edukasi <em>Beyond Volunteering</em> di Instagram & TikTok.',
          'Produksi perdana Podcast Edukasi Kemanusiaan ARUNA.',
        ],
      },
      {
        badge: 'FASE 2',
        icon: 'map-pin',
        period: 'Januari 2027',
        title: 'Cek Lapangan & Aksi Awal',
        desc: 'Buktikan kesiapan tim lewat survei langsung dan aksi perdana.',
        shortPoints: [
          { label: 'Survei Lokasi', text: 'Verifikasi panti & warga rentan di DIY.' },
          { label: 'Aksi Pemanasan', text: 'Jumat Berkah & santunan dana mandiri.' },
          { label: 'Laporan Awal', text: 'Rilis dokumentasi & penjajakan mitra.' },
        ],
        bullets: [
          'Survei langsung & verifikasi panti asuhan serta keluarga prasejahtera di DIY.',
          'Eksekusi aksi pemanasan (<em>Jumat Berkah</em> & santunan panti) dengan dana mandiri.',
          'Rilis dokumentasi aksi, laporan keuangan perdana, & penjajakan mitra CSR/UMKM.',
        ],
      },
      {
        badge: 'FASE 3',
        icon: 'sparkles',
        period: 'Februari – Ramadan 2027',
        title: 'Berbagi Ramadan & LPJ',
        desc: 'Salurkan amanah tepat sasaran dan tutup dengan laporan terbuka.',
        shortPoints: [
          { label: 'Donasi Terbuka', text: 'Mulai Rp25.000/paket dengan update rutin.' },
          { label: 'Distribusi Akbar', text: '600 paket berbuka, 70 sembako & AMERTA.' },
          { label: 'Laporan H+14', text: 'LPJ lengkap beserta bukti nota belanja.' },
        ],
        bullets: [
          'Kampanye <em>Open Donation</em> "Berbagi Ramadan bersama ARUNA Jogja" (mulai Rp25.000/paket) dengan update rutin.',
          'Distribusi paket berbuka bergizi, sembako keluarga, & kolaborasi akbar bersama AMERTA.',
          'Penerbitan Laporan Pertanggungjawaban (LPJ) lengkap beserta bukti nota maksimal H+14 pasca-Ramadan.',
        ],
      },
    ],
  },

  // Slide 5 / Tata Kelola & Transparansi Keuangan
  transparency: {
    version: 3,
    chapterLabel: 'Tata Kelola & Transparansi Keuangan',
    headingHtml: 'Amanah dijaga lewat <em>keterbukaan</em> penuh.',
    pillars: [
      {
        code: '01 / KEPATUHAN',
        icon: 'lock-shield',
        title: 'Segregasi Keuangan Total',
        desc: 'Dana publik terpisah mutlak dari rekening pribadi dan kas internal.',
      },
      {
        code: '02 / KETERBUKAAN',
        icon: 'eye',
        title: 'Transparansi Real-Time',
        desc: 'Arus donasi dan penyaluran tercatat terbuka dan bisa dicek langsung.',
      },
      {
        code: '03 / PERTANGGUNGJAWABAN',
        icon: 'file-check',
        title: 'LPJ Siap Audit (H+14)',
        desc: 'Laporan resmi lengkap dengan nota belanja terbit maksimal H+14.',
      },
    ],
    allocationEyebrow: 'ALOKASI DANA RAMADAN 2027',
    allocationHeadingHtml: '81,4% Disalurkan Langsung ke <em>Penerima Manfaat.</em>',
    portalUrl: 'https://docs.google.com/spreadsheets/d/1odK8_ioraJtdzzVELwr-x5ElrBdt7E2De8a7qbX81NI/edit?usp=sharing',
    portalLabel: 'Portal Transparansi Kas',
    lpjBtnLabel: 'Struktur LPJ H+14',
    allocations: [
      {
        label: 'Paket Buka Puasa Bergizi',
        pct: 55.5,
        target: 15000000,
        realisasi: 0,
        note: '600 paket buka puasa bergizi untuk panti, lansia & pekerja harian.',
        color: 'gold',
      },
      {
        label: 'Paket Sembako Keluarga & Panti',
        pct: 25.9,
        target: 7000000,
        realisasi: 0,
        note: '70 paket sembako pokok untuk keluarga rentan terdata di DIY.',
        color: 'ivory',
      },
      {
        label: 'Ongkos Kirim & Operasional Lapangan',
        pct: 9.3,
        target: 2500000,
        realisasi: 0,
        note: 'Survei lokasi, kemasan, transport antar & koordinasi lapangan.',
        color: 'forest',
      },
      {
        label: 'Dokumentasi & Laporan Nota Terbuka',
        pct: 9.3,
        target: 2500000,
        realisasi: 0,
        note: 'Foto penyaluran, laporan publik & bukti nota maksimal H+14.',
        color: 'terracotta',
      },
    ],
  },

  // Slide 6 / Struktur 4 Divisi, Aksi Relawan & Donasi, serta Footer Institusional
  partnership: {
    version: 3,
    chapterLabel: 'Struktur & Kolaborasi',
    headingHtml: 'Digerakkan oleh empat divisi yang <em>solid</em> dan <em>terukur.</em>',
    totalSuffix: 'Relawan Inti Aktif • 4 Divisi',
    divisions: [
      {
        count: 5,
        icon: 'landmark',
        name: 'Badan Pengurus Harian (BPH)',
        desc: 'Mengawal arah gerakan, perizinan resmi, dan tata kelola keuangan.',
      },
      {
        count: 6,
        icon: 'map-pin',
        name: 'Divisi Program & Lapangan',
        desc: 'Survei penerima manfaat, logistik, dan distribusi bantuan di DIY.',
      },
      {
        count: 5,
        icon: 'aperture',
        name: 'Divisi Media, Kreatif & Branding',
        desc: 'Identitas visual, kampanye digital, podcast, dan dokumentasi dampak.',
      },
      {
        count: 4,
        icon: 'globe',
        name: 'Divisi Humas & Fundraising',
        desc: 'Layanan donatur, kemitraan CSR/UMKM, dan kolaborasi komunitas.',
      },
    ],
    actions: {
      volunteer: {
        eyebrow: 'GABUNG RELAWAN',
        title: 'Bergabung Menjadi Relawan ARUNA',
        desc: 'Salurkan energi dan empatimu langsung di lapangan Yogyakarta.',
        ctaLabel: 'Daftar Relawan',
        whatsappNumber: '6285645366974',
        whatsappMessage:
          'Halo Pengurus ARUNA (Aksi Relawan Untuk Nurani),\n\nSaya tertarik untuk mendaftar dan bergabung menjadi relawan ARUNA di Yogyakarta. Berikut data singkat saya:\n\nNama: \nDomisili / Kampus: \nMinat Peran (Lapangan / Media / Humas / Fleksibel): \nAlasan singkat ingin bergabung: \n\nMohon info alur pendaftaran dan kegiatan relawan selanjutnya ya. Terima kasih!',
      },
      donate: {
        eyebrow: 'DUKUNG DONASI',
        title: 'Salurkan Donasi Terbaikmu',
        desc: 'Dikelola terpisah, tercatat terbuka, dan disalurkan tepat sasaran.',
        ctaLabel: 'Donasi Sekarang',
      },
    },
    donation: {
      methodLabel: 'DANA',
      methodSublabel: 'E-Wallet Resmi',
      accountNumberDisplay: '+62 856-4536-6974',
      accountNumberCopy: '085645366974',
      accountHolder: 'a.n. Kas ARUNA / Bendahara Adam Nafis',
      whatsappNumber: '6285645366974',
      qrisImageUrl: '',
      // Unit Cost Reference Table (Editable via Admin Panel CMS)
      impactUnits: {
        sembako: 100000,       // Paket Sembako Lengkap (Target Proposal: 70 paket • Fase 3 Berbagi Ramadan)
        berbuka: 25000,        // Paket Berbuka Puasa Bergizi (Target Proposal: 600 paket • Fase 3 Berbagi Ramadan)
        paketBelajar: 35000,   // Estimasi Bingkisan Buku & Alat Tulis (Fase 3 Kolaborasi AMERTA)
        jumatBerkah: 15000,    // Estimasi Nasi Kotak & Air Mineral (Fase 2 Mini Project)
        alatTulisDasar: 12000, // Estimasi Set Alat Tulis Dasar Anak Panti (Fase 3 AMERTA)
        santunan: 100000,      // Estimasi Amplop Santunan Tunai Anak Yatim / Lansia (Fase 2 & 3)
      },
    },
    footer: {
      orgName: 'Aksi Relawan Untuk Nurani',
      location: 'D.I. Yogyakarta',
      instagramHandle: '@arunaforhumanity',
      instagramUrl: 'https://www.instagram.com/arunaforhumanity',
      email: 'kemitraan@arunaforhumanity.org',
    },
  },
};

// Expose direct alias so DEFAULT_SITE_DATA.donation.impactUnits is also accessible directly
window.DEFAULT_SITE_DATA.donation = window.DEFAULT_SITE_DATA.partnership.donation;

// Backwards-compatible alias for config hydration
window.ARUNA_CONFIG = {
  branding: {
    logo: 'assets/images/icon-aruna.png',
    logoGlass: 'assets/images/icon-aruna-glass.png',
    background: 'assets/images/bg-aruna.jpg',
    organizationName: 'ARUNA',
    organizationFull: 'Aksi Relawan Untuk Nurani',
    region: window.DEFAULT_SITE_DATA.partnership.footer.location,
  },
  transparency: {
    portalUrl: window.DEFAULT_SITE_DATA.transparency.portalUrl,
  },
  contact: {
    email: window.DEFAULT_SITE_DATA.partnership.footer.email,
    instagramHandle: window.DEFAULT_SITE_DATA.partnership.footer.instagramHandle,
    instagramUrl: window.DEFAULT_SITE_DATA.partnership.footer.instagramUrl,
  },
};
