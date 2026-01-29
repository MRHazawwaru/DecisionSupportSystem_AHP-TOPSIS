import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // --- STATE PENGATURAN ---\
  const [currency, setCurrency] = useState('IDR'); // IDR atau USD
  const [lang, setLang] = useState('ID'); // ID atau EN
  const [darkMode, setDarkMode] = useState(false);

  // --- KURS MATA UANG (Hardcode simulasi) ---\
  const EXCHANGE_RATE = 16628; // 1 USD = Rp 16.000

  // --- KAMUS BAHASA LENGKAP ---\
  const dictionary = {
    ID: {
      // Menu
      dashboard: "Dashboard",
      alternatives: "Data Alternatif",
      matrix_ahp: "Matriks AHP",
      simulation: "Simulasi TOPSIS",
      histAstM: "Riwayat Penilaian",
      indxRndm: "Indeks Random",
      critM: "Kriteria",
      perioMn: "Periode Penilaian",
      logout: "Keluar",

      // Topbar
      headLineTop: "Sistem Pendukung Keputusan",
      
      // Simulation Page
      sim_title: "Simulasi TOPSIS",
      sim_subtitle: "Sistem Pendukung Keputusan Pemilihan SaaS (Metode Hybrid AHP-TOPSIS)",
      filter_section: "Filter & Parameter (Hard Constraints)",
      filter_budget: "Maksimal Anggaran",
      filter_budget_desc: "*Hanya paket SaaS dengan harga di bawah ini yang akan dihitung.",
      btn_calculate: "Mulai Simulasi",
      btn_calculating: "Menghitung...",
      step_by_step: "Detail Perhitungan",
      
      // Results
      no_data_title: "Tidak ada SaaS yang sesuai budget!",
      no_data_desc: "Coba naikkan budget anggaran Anda atau ganti mata uang.",
      top_recommendation: "Rekomendasi Terbaik",
      package: "Paket",
      pref_score: "Skor Preferensi (V)",
      prefer: "Preferensi",
      bestRec: "Rekomendasi Terbaik",
      sliderNote: "*Geser slider untuk simulasi prioritas. Ranking update otomatis.",
      svDec: "Simpan Keputusan",
      skPref: "Skor Preferensi (V)",
      Altn: "Alternatif",
      useWeight: "Pakai Bobot Ini di Simulasi",
      detValR: "Detail Validasi & Rumus",
      calcLamb: "1. Menghitung Lambda Max (λmax)",
      consIndx: "2. Indeks Konsistensi (CI)",
      formlIndx: "Rumus: (λmax - n) / (n - 1)",
      consRate: "3. Rasio Konsistensi (CR)",
      formlRate: "Rumus: CI / RI",
      fnlResWeg: "Hasil Akhir Bobot (Eigen Vector)",
      lambForml: "Rumus: Σ (Total Kolom × Bobot Prioritas)",
      matrCons: "Matriks Konsisten",
      matrIncons: "Matriks Tidak Konsisten",
      
      // Table Headers
      full_ranking: "Hasil Perankingan Lengkap",
      total_candidates: "Total Kandidat Lolos",
      th_rank: "Peringkat",
      th_saas: "Alternatif SaaS",
      th_tier: "Paket (Tier)",
      th_price: "Harga",
      th_v: "Nilai V",
      
      // Step by Step Titles
      step_1_title: "1. Matriks Ternormalisasi (R)",
      step_1_desc: "Nilai asli dibagi akar dari jumlah kuadrat (Divisor).",
      step_2_title: "2. Matriks Terbobot (Y)",
      step_2_desc: "Matriks R dikali dengan bobot AHP.",
      step_3_title: "3. Solusi Ideal (A+ dan A-)",
      step_3_desc: "Nilai Max (A+) dan Min (A-) dari setiap kriteria Y.",
      step_ideal_pos: "Ideal Positif (A+)",
      step_ideal_neg: "Ideal Negatif (A-)",
      step_4_title: "4. Jarak & Nilai Akhir (V)",
      step_4_desc: "D+ (Jarak ke Ideal Positif), D- (Jarak ke Ideal Negatif), V = D- / (D- + D+).",

      prep_dat:"Menyiapkan data...",

      // AHP Page (Tambahkan di dalam ID)
      ahp_subtitle: "Masukkan nilai perbandingan berpasangan antar kriteria untuk mendapatkan bobot prioritas.",
      ahp_matrix_title: "Matriks Perbandingan Berpasangan",
      btn_reset: "Reset",
      btn_calculate_weight: "Hitung Bobot",
      th_criteria: "Kriteria",
      mnj_knt: "Manajemen Konten (C2)",
      scl_lst: "Social Listening (C3)",
      anlt: "Analitik (C4)",
      collab: "Kolaborasi (C5 - Filter)",
      supp: "Support (C6 - Filter)",
      intr: "Integrasi (C7)",
      
      // Skala Saaty
      scale_1: "1 (Sama Penting)",
      scale_2: "2",
      scale_3: "3 (Sedikit Lebih Penting)",
      scale_4: "4",
      scale_5: "5 (Lebih Penting)",
      scale_6: "6",
      scale_7: "7 (Sangat Penting)",
      scale_8: "8",
      scale_9: "9 (Mutlak Penting)",
      scale_inverse: "--- Kebalikan ---",

      // Hasil AHP
      status_consistent: "Matriks KONSISTEN",
      status_inconsistent: "Matriks TIDAK KONSISTEN",
      lbl_cr: "Rasio Konsistensi",
      lbl_lambda: "Lambda Max",
      lbl_ci: "Index Konsistensi (CI)",
      ahp_result_title: "Hasil Bobot Prioritas (Eigen Vector)",
      ahp_step_title: "Detail: Matriks Normalisasi",
      th_weight: "Bobot",

      // Alternatives Page
      alt_title: "Data Alternatif SaaS",
      alt_subtitle: "Kelola data SaaS, Skor Kriteria, dan Paket Harga.",
      btn_add_saas: "Tambah SaaS Baru",
      btn_save: "Simpan Data",
      btn_cancel: "Batal",
      btn_add_tier: "Tambah Paket Harga",
      lbl_saas_name: "Nama SaaS",
      lbl_desc: "Deskripsi Singkat",
      lbl_pricing_tiers: "Paket Harga Tier & Detail Skor",
      lbl_tech_scores: "Penilaian Kriteria Teknis (Skala 1-5)",
      lbl_tier_name: "Nama Paket (Contoh: Standard)",
      lbl_tier_price: "Harga (USD)",
      confirm_delete: "Apakah Anda yakin ingin menghapus data ini?",
      success_save: "Data berhasil disimpan!",
      success_delete: "Data berhasil dihapus!",
      act: "Aksi",
      alt_data: "Data Alternatif Tidak Ditemukan. Silahkan Tambah Data Alternatif",
      search: "Cari SaaS (Contoh: 'Zoho', 'Awario')...",
      PackSaaS: "Paket Harga & Skor Spesifik",
      addPack: "Tambah Paket",
      priPack: "Harga (USD)",
      namPack: "Nama Paket",
      descSaaS: "Deskripsi Singkat...",

      // Master Data Kriteria
      crit_title: "Master Data Kriteria",
      crit_subtitle: "Atur kriteria penilaian, tipe atribut, dan jenis constraint.",
      btn_add_crit: "Tambah Kriteria",
      lbl_code: "Kode (C1, C2...)",
      lbl_name: "Nama Kriteria",
      lbl_attr: "Atribut",
      lbl_type: "Jenis Constraint",
      opt_cost: "COST (Biaya/Rendah Lebih Baik)",
      opt_benefit: "BENEFIT (Keuntungan/Tinggi Lebih Baik)",
      opt_hard: "HARD CONSTRAINT (Wajib/Filter)",
      opt_soft: "SOFT CONSTRAINT (Ranking/Bobot)",
      badge_hard: "HARD (Filter)",
      badge_soft: "SOFT (Ranking)",

      // Master Parameter
      param_title: "Master Data Parameter",
      param_subtitle: "Atur skala penilaian (1-5) dan deskripsinya untuk setiap kriteria.",
      lbl_select_crit: "Pilih Kriteria",
      lbl_score: "Nilai (Bobot)",
      lbl_param_desc: "Keterangan Parameter",
      btn_add_param: "Tambah Parameter",
      placeholder_desc: "Contoh: Sangat Baik, > 5 Juta, dll...",

      // Master RI
      ri_title: "Indeks Random (RI) Saaty",
      ri_subtitle: "Tabel referensi nilai Indeks Random berdasarkan jumlah kriteria (n).",
      ri_desc: "Nilai RI digunakan sebagai pembagi dalam rumus Ratio Konsistensi (CR = CI / RI). Jika jumlah kriteria (n) berubah, nilai RI akan berubah sesuai tabel ini.",
      lbl_n: "Jumlah Kriteria (n)",
      lbl_value: "Nilai RI",
      infAca: "Informasi Akademik",

      // Manajemen Periode
      period_title: "Manajemen Periode Penilaian",
      period_subtitle: "Kelola sesi penilaian (Bulan/Kuartal). Hanya satu periode yang bisa aktif dalam satu waktu.",
      btn_new_period: "Buka Periode Baru",
      lbl_period_name: "Nama Periode",
      lbl_date_range: "Rentang Tanggal",
      lbl_status: "Status",
      status_active: "AKTIF (Open)",
      status_closed: "DITUTUP (Arsip)",
      msg_confirm_period: "Membuka periode baru akan otomatis MENUTUP periode aktif saat ini. Lanjutkan?",
      statPerio: "Sedang Berjalan",
      openPerio: "Buka Periode",

      // Dashboard
      dash_title: "Executive Dashboard",
      dash_subtitle: "Ringkasan performa SaaS, statistik data master, dan tren keputusan.",
      lbl_select_period: "Pilih Periode Laporan:",
      card_total_saas: "Total SaaS Terdaftar",
      card_active_period: "Periode Aktif",
      card_top_winner: "Juara Bertahan (Terbaru)",
      chart_ranking_title: "Top 5 Peringkat (Periode Terpilih)",
      chart_trend_title: "Tren Skor Pemenang (Antar Periode)",
      chart_criteria_dist: "Distribusi Tipe Kriteria",
      chart_weight_dist: "Komposisi Bobot AHP (Default)",
      no_period_data: "Belum ada data periode yang dipilih atau tersedia.",

      //History
      subTitleHist: "Pilih penilaian dari beberapa periode untuk membandingkan hasil antar waktu",
      histAsst: "Riwayat Penilaian",
      hybPer: "Semua Periode",
    },
    EN: {
      // Menu
      dashboard: "Dashboard",
      alternatives: "Alternative Data",
      matrix_ahp: "AHP Matrix",
      simulation: "TOPSIS Simulation",
      histAstM: "Evaluation History",
      indxRndm: "Random Index",
      critM: "Criteria",
      perioMn: "Evaluation Period",
      logout: "Logout",

      // Topbar
      headLineTop: "Decision Support System",

      // Simulation Page
      sim_title: "TOPSIS Simulation",
      sim_subtitle: "Decision Support System for SaaS Selection (Hybrid AHP-TOPSIS)",
      filter_section: "Filters & Parameters (Hard Constraints)",
      filter_budget: "Max Budget",
      filter_budget_desc: "*Only SaaS packages below this price will be calculated.",
      btn_calculate: "Start Simulation",
      btn_calculating: "Calculating...",
      step_by_step: "Calculation Details",

      // Results
      no_data_title: "No SaaS matches your budget!",
      no_data_desc: "Try increasing your budget or switching currency.",
      top_recommendation: "Top Recommendation",
      package: "Package",
      pref_score: "Preference Score (V)",
      prefer: "Preference",
      bestRec: "Best Recommendation",
      sliderNote: "*Slide the slider to simulate priorities. Rankings update automatically.",
      svDec: "Save Decision",
      skPref: "Preference Score (V)",
      Altn: "Alternative",
      useWeight: "Use This Weight in Simulation",
      detValR: "Validation Details & Formulas",
      calcLamb: "1. Calculating Lambda Max (λmax)",
      consIndx: "2. Consistency Index (CI)",
      formlIndx: "Formula: (λmax - n) / (n - 1)",
      consRate: "3. Consistency Ratio (CR)",
      formlRate: "Formula: CI / RI",
      fnlResWeg: "Final Result Weight (Eigen Vector)",
      lambForml: "Formula: Σ (SUM of Columns × Priority Weights)",
      matrCons: "Matrix Consistent",
      matrIncons: "Matrix Inconsistent",

      // Table Headers
      full_ranking: "Complete Ranking Results",
      total_candidates: "Total Candidates Passed",
      th_rank: "Rank",
      th_saas: "SaaS Alternative",
      th_tier: "Package (Tier)",
      th_price: "Price",
      th_v: "V Value",

      // Step by Step Titles
      step_1_title: "1. Normalized Matrix (R)",
      step_1_desc: "Original value divided by square root of sum of squares (Divisor).",
      step_2_title: "2. Weighted Matrix (Y)",
      step_2_desc: "Matrix R multiplied by AHP weights.",
      step_3_title: "3. Ideal Solution (A+ and A-)",
      step_3_desc: "Max (A+) and Min (A-) values from each Y criterion.",
      step_ideal_pos: "Positive Ideal (A+)",
      step_ideal_neg: "Negative Ideal (A-)",
      step_4_title: "4. Distance & Final Value (V)",
      step_4_desc: "D+ (Distance to Positive Ideal), D- (Distance to Negative Ideal), V = D- / (D- + D+).",

      prep_dat:"Preparing the data...",

      // AHP Page (Tambahkan di dalam EN)
      ahp_subtitle: "Input pairwise comparisons between criteria to obtain priority weights.",
      ahp_matrix_title: "Pairwise Comparison Matrix",
      btn_reset: "Reset",
      btn_calculate_weight: "Calculate Weights",
      th_criteria: "Criteria",
      mnj_knt: "Content Management (C2)",
      scl_lst: "Social Listening (C3)",
      anlt: "Analytics (C4)",
      collab: "Collaboration (C5 - Filter)",
      supp: "Support (C6 - Filter)",
      intr: "Integration (C7)",

      // Saaty Scale
      scale_1: "1 (Equal Importance)",
      scale_2: "2",
      scale_3: "3 (Moderate Importance)",
      scale_4: "4",
      scale_5: "5 (Strong Importance)",
      scale_6: "6",
      scale_7: "7 (Very Strong Importance)",
      scale_8: "8",
      scale_9: "9 (Extreme Importance)",
      scale_inverse: "--- Inverse ---",

      // AHP Results
      status_consistent: "Matrix CONSISTENT",
      status_inconsistent: "Matrix INCONSISTENT",
      lbl_cr: "Consistency Ratio",
      lbl_lambda: "Lambda Max",
      lbl_ci: "Consistency Index (CI)",
      ahp_result_title: "Priority Weights Result (Eigen Vector)",
      ahp_step_title: "Detail: Normalized Matrix",
      th_weight: "Weight",

      // Alternatives Page
      alt_title: "SaaS Alternatives Data",
      alt_subtitle: "Manage SaaS data, Criteria Scores, and Pricing Tiers.",
      btn_add_saas: "Add New SaaS",
      btn_save: "Save Data",
      btn_cancel: "Cancel",
      btn_add_tier: "Add Pricing Tier",
      lbl_saas_name: "SaaS Name",
      lbl_desc: "Short Description",
      lbl_pricing_tiers: "Pricing Package Tiers & Score Detail",
      lbl_tech_scores: "Technical Criteria Scores (Scale 1-5)",
      lbl_tier_name: "Package Name (e.g., Standard)",
      lbl_tier_price: "Price (USD)",
      confirm_delete: "Are you sure you want to delete this data?",
      success_save: "Data saved successfully!",
      success_delete: "Data deleted successfully!",
      act: "Action",
      alt_data: "Alternative Data Not Found. Please Add Alternative Data",
      search: "Search SaaS (Example: 'Zoho', 'Awario')...",
      PackSaaS: "Specific Pricing & Score Packages",
      addPack: "Add Packages",
      priPack: "Price (USD)",
      namPack: "Package Name",
      descSaaS: "Short Description...",

      // Master Data Criteria
      crit_title: "Criteria Master Data",
      crit_subtitle: "Manage evaluation criteria, attributes, and constraint types.",
      btn_add_crit: "Add Criterion",
      lbl_code: "Code (C1, C2...)",
      lbl_name: "Criteria Name",
      lbl_attr: "Attribute",
      lbl_type: "Constraint Type",
      opt_cost: "COST (Lower is Better)",
      opt_benefit: "BENEFIT (Higher is Better)",
      opt_hard: "HARD CONSTRAINT (Mandatory Filter)",
      opt_soft: "SOFT CONSTRAINT (Ranking Weight)",
      badge_hard: "HARD (Filter)",
      badge_soft: "SOFT (Ranking)",

      // Master Parameter
      param_title: "Parameter Master Data",
      param_subtitle: "Manage scoring scale (1-5) and descriptions for each criterion.",
      lbl_select_crit: "Select Criterion",
      lbl_score: "Score (Weight)",
      lbl_param_desc: "Parameter Description",
      btn_add_param: "Add Parameter",
      placeholder_desc: "Ex: Very Good, > 5 Million, etc...",

      // Master RI
      ri_title: "Saaty's Random Index (RI)",
      ri_subtitle: "Reference table for Random Index values based on number of criteria (n).",
      ri_desc: "RI values are used as the divisor in the Consistency Ratio formula (CR = CI / RI). If the number of criteria (n) changes, the RI value changes according to this table.",
      lbl_n: "Number of Criteria (n)",
      lbl_value: "RI Value",
      infAca: "Academic Information",

      // Period Management
      period_title: "Evaluation Period Management",
      period_subtitle: "Manage evaluation sessions (Monthly/Quarterly). Only one period can be active at a time.",
      btn_new_period: "Open New Period",
      lbl_period_name: "Period Name",
      lbl_date_range: "Date Range",
      lbl_status: "Status",
      status_active: "ACTIVE (Open)",
      status_closed: "CLOSED (Archived)",
      msg_confirm_period: "Opening a new period will automatically CLOSE the current active period. Proceed?",
      statPerio: "Ongoing",
      openPerio: "Open Period",

      // Dashboard
      dash_title: "Executive Dashboard",
      dash_subtitle: "Summary of SaaS performance, master data statistics, and decision trends.",
      lbl_select_period: "Select Report Period:",
      card_total_saas: "Total Registered SaaS",
      card_active_period: "Current Active Period",
      card_top_winner: "Reigning Champion (Latest)",
      chart_ranking_title: "Top 5 Rankings (Selected Period)",
      chart_trend_title: "Winner Score Trend (Across Periods)",
      chart_criteria_dist: "Criteria Type Distribution",
      chart_weight_dist: "AHP Weight Composition (Default)",
      no_period_data: "No period data selected or available.",

      //History
      subTitleHist: "Select evaluation from multiple periods to compare results across time.",
      histAsst: "Evaluation History",
      hybPer: "All Periode",
    }
  };

  // --- HELPER: FORMATTER ---\
  const formatMoney = (value) => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    } else {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value * EXCHANGE_RATE);
    }
  };

  const t = (key) => dictionary[lang][key] || key;

  // Toggle Dark Mode Logic
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  return (
    <AppContext.Provider value={{ 
      currency, setCurrency, 
      lang, setLang, 
      darkMode, setDarkMode,
      t, formatMoney, EXCHANGE_RATE
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);