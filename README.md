# 🧡 Jingga — Jurnal Emosi Cerdas & Privat

Jingga adalah aplikasi *journaling* kesehatan mental berbasis peramban (browser) yang sangat menjaga privasi pengguna. Aplikasi ini menggunakan *Natural Language Processing* (NLP) bahasa Indonesia murni di sisi klien (tanpa server) untuk menganalisis kondisi emosional dari tulisan jurnal pengguna.

---

## 🏗️ Arsitektur & Teknologi

- **Core**: HTML5, CSS3 (Vanilla dengan CSS Variables untuk Theming), ES6+ JavaScript.
- **Build Tool**: Vite (Sangat ringan dan cepat).
- **Data Layer**: `localStorage` standar peramban.
- **Kriptografi**: `crypto-js` (AES-256 & PBKDF2/SHA256).
- **Visualisasi**: `chart.js` (Radar, Bar, Line chart).
- **Offline-Ready**: Semua proses kalkulasi, pemetaan kamus (lexicon), dan visualisasi terjadi di perangkat pengguna tanpa API eksternal.

---

## 🔒 Privasi & Keamanan Data (Data Layer)

Jingga tidak memiliki server, database cloud, atau integrasi pihak ketiga untuk penyimpanan. 

1. **Autentikasi (PIN)**: 
   - PIN pengguna di-*hash* menggunakan `SHA256`. Hash ini yang disimpan untuk verifikasi login.
   - `PBKDF2` digunakan bersama PIN dan *salt* (`jingga-salt-2024`) melalui 1000 iterasi untuk menghasilkan Kunci Master 256-bit.
2. **Penyimpanan (AES-256)**:
   - Setiap entri jurnal (teks, tag, hasil analisis) dienkripsi utuh (AES-256) menggunakan Kunci Master sebelum masuk ke `localStorage`.
   - Data hanya bisa dibaca (didekripsi) saat aplikasi aktif dan pengguna telah memasukkan PIN yang benar di sesi tersebut. Kunci akan hilang dari memori (RAM) saat browser ditutup.

---

## 📚 Landasan Teori Psikologi

Metrik yang digunakan dalam *engine* Jingga tidak dibuat secara acak, melainkan diadaptasi dari kerangka kerja psikologi klinis dan penelitian emosi:

1. **VAD Emotional Model (Mehrabian & Russell, 1974)**:
   Tiga dimensi dasar (Valensi, Arousal, Dominance) adalah standar global dalam pengenalan emosi di bidang NLP. Pendekatan ini memungkinkan Jingga membedakan emosi yang kompleks (misalnya: *Marah* dan *Takut* sama-sama negatif secara valensi, namun *Marah* memiliki Dominance tinggi, sedangkan *Takut* memiliki Dominance rendah).
2. **Cognitive Behavioral Therapy (Aaron T. Beck & David D. Burns)**:
   Dimensi **Pola Pikir** mendeteksi *Cognitive Distortions* (Kesalahan Berpikir). Dalam ilmu CBT, mengenali distorsi kognitif seperti *Catastrophizing* (skenario terburuk) atau *All-or-Nothing* adalah langkah pertama menuju regulasi emosi yang lebih sehat.
3. **Mental Health Continuum (Corey Keyes, 2002)**:
   Zonasi *Jingga Well-being Index* (JWI) dari *Crisis* hingga *Flourishing* mengadaptasi model spektrum kesehatan mental. Model ini meyakini bahwa ketiadaan penyakit mental bukan berarti kesehatan mental yang prima (*Flourishing*); melainkan sebuah spektrum yang bergerak dinamis setiap harinya.
4. **Self-Determination Theory (Deci & Ryan)**:
   Dimensi **Koneksi Sosial** (kebutuhan akan *Relatedness*) adalah salah satu dari 3 pilar utama kebutuhan psikologis manusia untuk mencapai kesejahteraan (*well-being*).

---

## 🧠 NLP Engine & Logika Analisis (Cara Menghitung)

Inti dari kecerdasan Jingga terletak pada direktori `src/engine/`. Algoritma tidak menggunakan model AI raksasa (LLM), melainkan **Lexicon-Based Heuristics** yang sangat cepat dan dioptimalkan untuk bahasa Indonesia keseharian dan *slang*.

### 1. Prapemrosesan (Preprocessing)
Sebelum dihitung, teks mentah akan melewati pipa normalisasi:
- **Case Folding**: Mengubah ke huruf kecil.
- **Pembersihan**: Menghapus tanda baca berlebih.
- **Normalisasi Slang**: Mengubah kata gaul ke bentuk baku (contoh: *nggak, g, ngga* → *tidak*).
- **Tokenisasi**: Memecah kalimat menjadi array kata-kata (token).

### 2. Penghitungan 5 Dimensi Emosi
Setiap token dicocokkan dengan kamus di `lexicon.js`. Skor akhir bukan sekadar rata-rata, melainkan melibatkan pendeteksian **Negasi** (misal: "tidak sedih" membalikkan skor sedih) dan **Intensifier** (misal: "sangat sedih" melipatgandakan skor).

| Dimensi | Skala | Deskripsi | Logika Kalkulasi |
|---------|-------|-----------|------------------|
| **Valensi** (Perasaan) | `-1.0` ke `+1.0` | Positif atau negatifnya tulisan. | Rata-rata *weight* valensi dari semua token yang punya skor valensi. > 0 positif, < 0 negatif. |
| **Arousal** (Energi) | `1.0` ke `5.0` | Gairah/intensitas emosi. | Rata-rata skor intensitas. Tenang/ngantuk ≈ 1-2. Cemas/semangat ≈ 4-5. |
| **Dominance** (Kendali) | `1.0` ke `5.0` | Rasa berdaya/kontrol diri. | Kata "pasrah", "terpaksa", "bingung" menurunkan skor. Kata "pasti", "bisa", "berhasil" menaikkan skor. |
| **Kognitif** (Pola Pikir)| `0.0` ke `1.0` | Tingkat distorsi kognitif. | Mencocokkan frasa Regex (misal: `selalu_gagal`, `pasti_hancur`). Jika ditemukan, skor *Cognitive Distortion Index* (CDI) naik. 0 berarti rasional, mendekati 1 berarti irasional. |
| **Sosial** (Koneksi) | `-1.0` ke `+1.0` | Keterhubungan dengan orang lain. | Tanda `-` (kesepian, ditinggal, dikhianati). Tanda `+` (teman, dibantu, dukungan). |

### 3. JWI (Jingga Well-being Index)
JWI adalah skor gabungan `0 - 100` yang merangkum kesehatan emosi pengguna di satu hari tersebut. Rumusnya secara konseptual adalah penjumlahan terbobot (weighted sum) dari dimensi di atas yang dinormalisasi:

```javascript
// Rumus kasar JWI
let skor = 50; // Base score

// 1. Dampak Valensi (-1 ke 1) * 30 poin
skor += (valensi * 30); 

// 2. Dampak Arousal (Energi optimal ada di angka 2.5 - 3.5)
// Terlalu rendah (depresi/apatis) atau terlalu tinggi (panik/marah) akan mengurangi skor.
let selisihArousal = Math.abs(arousal - 3.0);
skor -= (selisihArousal * 5);

// 3. Dampak Dominance (Rasa berdaya optimal di angka 3+)
if (dominance > 3) skor += ((dominance - 3) * 5);
else skor -= ((3 - dominance) * 5);

// 4. Dampak Distorsi Kognitif (CDI)
// CDI adalah penalti absolut. Semakin tinggi distorsi, skor langsung dipotong maksimal 15 poin.
skor -= (cdi * 15);

// 5. Dampak Sosial (-1 ke 1)
skor += (social * 10);

// Batasi hasil di 0 - 100
JWI = Math.max(0, Math.min(100, skor));
```

### 4. Zonasi JWI
Dari hasil JWI 0–100, aplikasi mengkategorikan pengguna ke dalam 5 zona:
- 🟢 **Flourishing (80–100)**: Kondisi sangat baik, dominan emosi positif dan rasa berdaya.
- 🟡 **Functioning (60–79)**: Cukup baik, berfungsi normal, emosi campur aduk tapi terkendali.
- 🟠 **Struggling (40–59)**: Berat, dominan emosi negatif, mungkin kelelahan mental.
- 🔴 **In Distress (20–39)**: Tertekan, kehilangan kendali, distorsi kognitif tinggi.
- ⚫ **Crisis (0–19)**: Kondisi kritis, perlu bantuan segera.

### 5. Deteksi Red Flags (Krisis)
Selain menghitung JWI, *engine* melakukan *string matching* pada frasa-frasa berbahaya tingkat tinggi.
- **Level 1 (Mild)**: Kelelahan (*burnout*).
- **Level 2 (Moderate)**: Keputusasaan mendalam.
- **Level 3 (Severe)**: Depresi berat akut.
- **Level 4 (Critical)**: Ideasi bunuh diri atau menyakiti diri sendiri (contoh: "ingin mati", "akhir dari segalanya").

Jika Level mencapai `4`, aplikasi akan melakukan *interupsi* pada UI dan memunculkan *Crisis Intervention Screen* yang berisi daftar Hotline Darurat bunuh diri/kesehatan jiwa Indonesia.

---

## 🎨 Logika UI & Navigasi

- **SPA Router**: Aplikasi berjalan secara *Single Page Application* (`components/app.js`). Navigasi tidak memuat ulang halaman, melainkan me-render ulang elemen `#app`.
- **Radar Chart**: Menampilkan 5 Dimensi. Nilai di-normalisasi ke rentang `0-100` agar bisa digambar dalam satu poligon yang sama. Bentuk yang lebar/luas = sehat, bentuk yang mengkerut/kecil = sedang tidak sehat.
- **Auto Insights**: Dashboard tidak hanya menampilkan grafik, tetapi membandingkan JWI hari ini dengan rata-rata, lalu menghasilkan kalimat kesimpulan bahasa Indonesia secara otomatis.

---

## 🤝 Pengembangan Lanjutan

Bagi developer yang ingin mengembangkan Jingga, berikut area yang bisa ditingkatkan:
1. Menambahkan kosa kata pada `lexicon.js`.
2. Integrasi Export/Import Data menggunakan Format CSV (Saat ini hanya JSON).
3. Pembuatan PWA (Progressive Web App) dengan Web Manifest dan Service Worker agar bisa diinstal seperti aplikasi native di HP.
