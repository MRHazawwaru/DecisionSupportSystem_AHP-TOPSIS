# 🚀 Sistem Pendukung Keputusan (SPK) Pemilihan SaaS

![Project Status](https://img.shields.io/badge/Status-Completed-success)
![Method](https://img.shields.io/badge/Method-AHP%20%2B%20TOPSIS-blue)
![Tech Stack](https://img.shields.io/badge/Stack-React%20%2B%20Firebase-orange)

> **Sistem Cerdas untuk Rekomendasi Pemilihan Platform Social Media Management dengan Analisis Harga Bertingkat (Multi-tier) dan Batasan Operasional (Hard Constraint).**

---

## 📖 Tentang Project

Project ini dikembangkan sebagai solusi untuk studi kasus di **PT Luna Boga Narayan (Jiwa Group)**. Sistem ini membantu pengambil keputusan (*Decision Makers*) dalam memilih vendor perangkat lunak (*SaaS*) yang paling optimal berdasarkan kriteria biaya, fitur teknis, dan dukungan layanan.

Berbeda dengan SPK konvensional, sistem ini dirancang khusus untuk menangani kompleksitas **Multi-tier Pricing**, dimana satu vendor SaaS memiliki banyak varian paket harga dengan spesifikasi berbeda.

### ✨ Fitur Unggulan (Key Features)
* **🔐 Auth & Role Management:** Sistem login aman menggunakan Firebase Authentication.
* **📊 Dynamic Master Data:** CRUD Kriteria, Parameter, dan Data Vendor yang fleksibel.
* **🧮 Hybrid AHP-TOPSIS Engine:** * **AHP:** Penentuan bobot prioritas dengan validasi konsistensi (*Consistency Ratio Check*).
    * **TOPSIS:** Perankingan alternatif berdasarkan jarak solusi ideal positif/negatif.
* **🛡️ Hard Constraint Logic:** Filter otomatis untuk menggugurkan kandidat yang tidak memenuhi syarat mutlak (Budget, Multi-user support, dll).
* **⚡ Interactive Simulation:** Slider sensitivitas real-time untuk melihat perubahan ranking berdasarkan preferensi user.
* **📂 Decision Archive:** Penyimpanan riwayat keputusan (snapshot) per periode evaluasi.

---

## 🛠️ Tech Stack

Project ini dibangun menggunakan teknologi web modern untuk menjamin performa dan skalabilitas.

| Kategori | Teknologi |
| :--- | :--- |
| **Frontend** | [React.js](https://reactjs.org/) (Vite) |
| **Language** | JavaScript (ES6+) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) |
| **Database** | [Google Firestore](https://firebase.google.com/) (NoSQL) |
| **Authentication** | Firebase Auth |
| **Math Engine** | Custom AHP-TOPSIS Algorithm |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Charts** | [Recharts](https://recharts.org/) |

---

## 🧠 Metodologi & Alur Logika

Sistem ini menggabungkan dua metode MCDM (*Multi-Criteria Decision Making*) yang kuat:

1.  **Analytic Hierarchy Process (AHP):**
    * Digunakan untuk menentukan **Bobot Kriteria** berdasarkan preferensi subjektif pakar.
    * Dilengkapi dengan **Pairwise Comparison Matrix** dan pengecekan **Consistency Ratio (CR < 0.1)** untuk menjamin validitas logika.

2.  **Technique for Order of Preference by Similarity to Ideal Solution (TOPSIS):**
    * Digunakan untuk **Perankingan Alternatif**.
    * Sistem menghitung jarak Euclidean setiap alternatif terhadap *Solusi Ideal Positif* (Terbaik) dan *Solusi Ideal Negatif* (Terburuk).
    * **Inovasi:** Menerapkan *Global Calculation* untuk menormalisasi data dari berbagai tier harga secara adil.

---

## 📸 Screenshots

Berikut adalah tampilan antarmuka sistem:

| Dashboard Utama | Simulasi Interaktif |
| :---: | :---: |
| <img src="public/Dashboard.png" width="400"> | <img src="public/Simulation.png" width="400"> |

| Matriks AHP | Hasil Ranking |
| :---: | :---: |
| <img src="public/AHP.png" width="400"> | <img src="public/Hasil.png" width="400"> |

---

## 🚀 Cara Menjalankan (Installation)

Ikuti langkah berikut untuk menjalankan project ini di komputer lokal Anda:

### 1. Clone Repository
```bash
git clone [https://github.com/username-anda/nama-repo-spk.git](https://github.com/username-anda/nama-repo-spk.git)
cd nama-repo-spk
```

### 2. Install Dependencies

Pastikan Node.js sudah terinstall.

```bash
npm install

```

### 3. Konfigurasi Environment Variable

Buat file `.env` di root folder dan isi dengan konfigurasi Firebase Anda:

```env
VITE_API_KEY=your_firebase_api_key
VITE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_PROJECT_ID=your_project_id
VITE_STORAGE_BUCKET=your_project.appspot.com
VITE_MESSAGING_SENDER_ID=your_sender_id
VITE_APP_ID=your_app_id

```

### 4. Jalankan Development Server

```bash
npm run dev

```

Buka browser dan akses `http://localhost:5173`.

---

## 📂 Struktur Project

```
src/
├── components/     # Reusable UI Components (Cards, Tables, Modals)
├── context/        # Global State (Auth, App Config)
├── layouts/        # Layout Wrapper (Sidebar, Navbar)
├── pages/          # Halaman Utama (Dashboard, Simulation, Criteria)
├── services/       # API Services (Firebase CRUD)
├── utils/          # Core Logic (dssEngine.js, formatters)
└── App.jsx         # Root Component & Routing

```

---

## 🤝 Kontribusi & Credits

Project ini dikembangkan sebagai Tugas Akhir Mata Kuliah Decision Support System.

* **Developer:** Muchammad Rofky Hazawwaru
* **Studi Kasus:** PT Luna Boga Narayan (Jiwa Group)

---

> *Built with ❤️ and a lot of coffee.*