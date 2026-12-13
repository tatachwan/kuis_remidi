export type TopicKey = 'computational' | 'scrapingConcept' | 'scrapingModules';

export interface QuizQuestion {
  id: number;
  topic: TopicKey;
  topicLabel: string;
  question: string;
  codeSnippet?: {
    language: 'python' | 'html' | 'text';
    code: string;
  };
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const MAX_SCORE = 78;
export const TOTAL_QUESTIONS = 20;
export const POINTS_PER_QUESTION = MAX_SCORE / TOTAL_QUESTIONS; // 3.9

export const TOPIC_META: Record<
  TopicKey,
  { label: string; shortLabel: string; totalQuestions: number; description: string }
> = {
  computational: {
    label: 'Berpikir Komputasional',
    shortLabel: 'Berpikir Komputasional',
    totalQuestions: 7,
    description:
      'Pemecahan masalah kritis (critical thinking), dekomposisi, pengenalan pola, abstraksi, dan langkah logis sehari-hari.',
  },
  scrapingConcept: {
    label: 'Konsep Web Scraping',
    shortLabel: 'Konsep Web Scraping',
    totalQuestions: 7,
    description:
      'Konsep dasar pengambilan data web, alur kerja scraping, struktur tag HTML, Inspect Element, manfaat, serta etika robots.txt.',
  },
  scrapingModules: {
    label: 'Modul & Pustaka Web Scraping',
    shortLabel: 'Modul Web Scraping',
    totalQuestions: 6,
    description:
      'Mengenal fungsi dasar requests, BeautifulSoup (bs4), Selenium, cara memasang modul Python (pip), dan penyimpanan file csv.',
  },
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // === TOPIK 1: BERPIKIR KOMPUTASIONAL (7 SOAL) ===
  {
    id: 1,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Empat pilar utama dalam Berpikir Komputasional (Computational Thinking) yang digunakan untuk memecahkan masalah kompleks secara sistematis adalah...',
    options: [
      'Kompilasi, Enkripsi, Dekomposisi, dan Visualisasi',
      'Dekomposisi, Pengenalan Pola, Abstraksi, dan Berpikir Algoritmik',
      'Abstraksi, Pengkodean, Pengujian, dan Pemeliharaan',
      'Analisis Data, Simulasi, Jaringan, dan Keamanan Siber',
    ],
    correctIndex: 1,
    explanation:
      'Berpikir Komputasional bertumpu pada empat fondasi: Dekomposisi (memecah masalah), Pengenalan Pola (mencari kesamaan), Abstraksi (menyaring detail penting), dan Berpikir Algoritmik (menyusun langkah solusi).',
  },
  {
    id: 2,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Sebuah tim OSIS ingin membuat aplikasi pemesanan makanan kantin sekolah. Mereka membagi proyek besar tersebut menjadi bagian terpisah: modul daftar menu, keranjang belanja, sistem pembayaran, dan riwayat pesanan. Langkah ini merupakan penerapan dari pilar...',
    options: [
      'Abstraksi',
      'Pengenalan Pola',
      'Dekomposisi',
      'Berpikir Algoritmik',
    ],
    correctIndex: 2,
    explanation:
      'Dekomposisi adalah proses memecah masalah besar atau sistem yang kompleks menjadi sub-masalah yang lebih kecil dan lebih mudah dikelola serta diselesaikan.',
  },
  {
    id: 3,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Saat merancang peta rute bus sekolah untuk siswa baru, perancang hanya menampilkan jalan utama, halte, dan estimasi waktu tempuh, sambil mengabaikan warna cat rumah dan jenis pepohonan di pinggir jalan. Prinsip Berpikir Komputasional yang diterapkan adalah...',
    options: [
      'Abstraksi, karena fokus pada informasi relevan dan mengabaikan detail yang tidak perlu',
      'Dekomposisi, karena membagi rute bus menjadi beberapa halte pemberhentian',
      'Pengenalan Pola, karena semua bus melewati jalan raya yang sama',
      'Algoritma, karena menghitung jarak terpendek antarhalte',
    ],
    correctIndex: 0,
    explanation:
      'Abstraksi menyaring informasi dengan mempertahankan fitur yang esensial untuk tujuan penyelesaian masalah dan menyingkirkan detail yang tidak relevan.',
  },
  {
    id: 4,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Seorang petugas perpustakaan mencatat jumlah peminjam buku selama 4 hari berturut-turut: Senin 15 orang, Selasa 20 orang, Rabu 25 orang, dan Kamis 30 orang. Jika tren tersebut tetap sama, berapa perkiraan jumlah peminjam pada hari Jumat dan prinsip Berpikir Komputasional apa yang dipakai?',
    options: [
      '32 orang, menggunakan Abstraksi',
      '35 orang, menggunakan Pengenalan Pola',
      '40 orang, menggunakan Dekomposisi',
      '25 orang, menggunakan Tebakan Acak',
    ],
    correctIndex: 1,
    explanation:
      'Dari data terlihat pola kenaikan tetap +5 orang setiap hari (15 -> 20 -> 25 -> 30 -> 35). Menemukan keteraturan ini adalah penerapan Pengenalan Pola.',
  },
  {
    id: 5,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Dalam tiga ulangan terakhir, nilai Dito selalu menurun ketika ia baru belajar pada malam sebelum ujian, namun selalu meningkat ketika ia mencicil latihan soal 20 menit setiap sore. Dito pun memutuskan memakai cara belajar mencicil untuk pelajaran Informatika. Kemampuan berpikir kritis yang diterapkan Dito adalah...',
    options: [
      'Mengenali pola hubungan sebab-akibat dari pengalaman sebelumnya untuk mengambil keputusan yang lebih tepat',
      'Menghapus seluruh jadwal belajar karena merasa semua mata pelajaran sama saja',
      'Mengandalkan hafalan semalam agar tidak membuang waktu di sore hari',
      'Mengabaikan hasil ulangan sebelumnya dan langsung mencoba soal tersulit',
    ],
    correctIndex: 0,
    explanation:
      'Berpikir kritis dan pengenalan pola membantu seseorang mengevaluasi bukti dari pengalaman sebelumnya, lalu memilih strategi yang terbukti efektif.',
  },
  {
    id: 6,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Saat ingin menyalakan komputer di laboratorium sekolah, layar monitor tetap gelap meskipun tombol daya sudah ditekan. Langkah pemecahan masalah paling logis dan sistematis yang sebaiknya dilakukan lebih dulu adalah...',
    options: [
      'Langsung membongkar isi dalam CPU tanpa memeriksa kabel apa pun',
      'Memeriksa secara berurutan mulai dari colokan listrik, tombol power monitor, hingga kabel penghubung CPU ke monitor',
      'Mengganti monitor dengan yang baru sebelum mencari tahu penyebabnya',
      'Menginstal ulang sistem operasi meskipun layar tidak menyala',
    ],
    correctIndex: 1,
    explanation:
      'Pemecahan masalah yang sistematis dimulai dari pengecekan hal yang paling mendasar dan berurutan (daya listrik, tombol monitor, kabel sambungan) sebelum menyimpulkan kerusakan berat.',
  },
  {
    id: 7,
    topic: 'computational',
    topicLabel: 'Berpikir Komputasional',
    question:
      'Rina harus memasak mi instan sebelum bel masuk berbunyi agar waktunya cukup. Daripada menunggu air mendidih dulu baru membuka bungkus mi dan menyiapkan mangkuk, Rina membuka bungkus mi dan menuang bumbu ke mangkuk sambil menunggu air mendidih. Tindakan Rina menunjukkan kemampuan...',
    options: [
      'Menyusun langkah kerja yang efisien dengan memanfaatkan waktu tunggu secara tepat',
      'Mengabaikan urutan memasak sehingga mi tidak perlu direbus',
      'Memperpanjang waktu kerja agar terlihat lebih sibuk',
      'Membagi pekerjaan secara acak tanpa memperhitungkan hasil akhir',
    ],
    correctIndex: 0,
    explanation:
      'Berpikir algoritmik bukan hanya membuat langkah yang benar, tetapi juga menyusun urutan langkah yang paling efisien sehingga waktu penyelesaian lebih singkat.',
  },

  // === TOPIK 2: KONSEP WEB SCRAPING (7 SOAL) ===
  {
    id: 8,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Manakah pernyataan yang paling tepat menjelaskan konsep Web Scraping dalam pengolahan data informatika?',
    options: [
      'Proses menyalin gambar dan teks situs web secara manual menggunakan fitur copy-paste browser',
      'Teknik mengekstrak data spesifik secara otomatis dari struktur halaman web (HTML/DOM) menjadi format terstruktur',
      'Metode meretas basis data server situs web untuk mengambil kata sandi pengguna',
      'Proses membuat tampilan halaman web interaktif menggunakan CSS dan JavaScript',
    ],
    correctIndex: 1,
    explanation:
      'Web scraping adalah teknik otomatis untuk mengambil dan mengekstrak data tertentu dari halaman web (umumnya dari dokumen HTML/DOM) lalu mengubahnya menjadi format terstruktur seperti CSV atau JSON.',
  },
  {
    id: 9,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Urutan alur kerja (pipeline) standar saat melakukan Web Scraping dari awal hingga data siap dianalisis adalah...',
    options: [
      'Simpan CSV -> Kirim HTTP Request -> Parsing HTML -> Cari CSS Selector',
      'Parsing HTML -> Ekstrak Data -> Kirim HTTP Request -> Render Browser',
      'Kirim HTTP Request -> Terima & Parsing HTML/DOM -> Ekstrak Elemen via Selector / tagsnya -> Simpan Data Terstruktur',
      'Buat Basis Data -> Kirim Email ke Admin Web -> Parsing JSON -> Hapus DOM',
    ],
    correctIndex: 2,
    explanation:
      'Alur standar web scraping dimulai dari mengirim permintaan HTTP (biasanya GET), mem-parsing HTML menjadi pohon DOM, mengekstrak elemen target via selector/XPath, lalu menyimpan data ke CSV/JSON.',
  },
  {
    id: 10,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Perhatikan potongan kode HTML berikut. Jika kamu hanya ingin mengekstrak tautan URL tujuan dari elemen produk, atribut dan selektor CSS manakah yang harus ditargetkan?',
    codeSnippet: {
      language: 'html',
      code: '<div class="kartu-buku">\n  <h3 id="judul-utama">Informatika Kelas X</h3>\n  <a class="tautan-beli" href="https://toko.id/buku-10">Beli Sekarang</a>\n</div>',
    },
    options: [
      'Selektor #judul-utama dan mengambil teks di dalam tag <h3>',
      'Selektor .tautan-beli dan mengambil nilai atribut href',
      'Selektor .kartu-buku dan mengambil nilai atribut id',
      'Selektor div.tautan-beli dan mengambil atribut src',
    ],
    correctIndex: 1,
    explanation:
      'Atribut class="tautan-beli" ditulis sebagai .tautan-beli pada CSS Selector, dan URL tujuan pada tag <a> tersimpan di dalam atribut href.',
  },
  {
    id: 11,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Sebelum menulis skrip scraper, pengembang biasanya membuka fitur Inspect Element (Developer Tools) pada browser. Tujuan utama langkah tersebut adalah...',
    options: [
      'Mempercepat koneksi internet agar server target tidak lambat',
      'Mengubah harga produk secara permanen di server situs web',
      'Memeriksa struktur hierarki tag HTML, nama class, id, atau XPath dari elemen data yang ingin diambil',
      'Menghapus file robots.txt milik pemilik situs web',
    ],
    correctIndex: 2,
    explanation:
      'Inspect Element (DevTools) membantu mengidentifikasi tag HTML, atribut class/id, serta pola hierarki DOM sehingga selector scraping dapat ditulis dengan akurat.',
  },
  {
    id: 12,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Saat memeriksa berkas https://contoh.id/robots.txt, kamu menemukan aturan berikut. Apa makna aturan tersebut bagi skrip web scraper yang kamu buat?',
    codeSnippet: {
      language: 'text',
      code: 'User-agent: *\nDisallow: /admin/\nDisallow: /transaksi/\nCrawl-delay: 5',
    },
    options: [
      'Semua bot diizinkan mengakses /admin/ dan wajib mengirim 5 request per detik',
      'Semua bot dilarang mengakses direktori /admin/ dan /transaksi/, serta disarankan memberi jeda minimal 5 detik antarpermintaan',
      'Hanya bot bernama bintang (*) yang boleh menghapus folder /transaksi/',
      'Situs web tidak memiliki halaman HTML sehingga tidak bisa di-scrape',
    ],
    correctIndex: 1,
    explanation:
      'User-agent: * berlaku untuk semua crawler/bot; Disallow melarang akses ke path terkait, sedangkan Crawl-delay: 5 meminta jeda 5 detik agar server tidak terbebani.',
  },
  {
    id: 13,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Seorang pelajar ingin membandingkan harga buku pelajaran yang sama dari 10 situs toko buku daring ke dalam satu tabel agar mudah dilihat, tanpa harus menyalin satu per satu secara manual. Konsep web scraping membantu pelajar tersebut untuk...',
    options: [
      'Mengubah desain tampilan seluruh situs toko buku tersebut',
      'Mengumpulkan dan merangkum data harga secara otomatis menjadi data yang rapi dan terstruktur',
      'Menghapus barang yang harganya mahal dari situs web',
      'Mengganti kata sandi akun toko buku secara otomatis',
    ],
    correctIndex: 1,
    explanation:
      'Salah satu manfaat utama web scraping adalah otomatisasi pengumpulan data (seperti harga produk, jadwal, atau berita) dari berbagai halaman web ke dalam tabel terstruktur.',
  },
  {
    id: 14,
    topic: 'scrapingConcept',
    topicLabel: 'Konsep Web Scraping',
    question:
      'Manakah praktik terbaik yang mencerminkan etika dan kepatuhan dalam melakukan Web Scraping?',
    options: [
      'Menjalankan request paralel tanpa henti agar seluruh data selesai dalam 1 detik',
      'Menyamar sebagai administrator situs dan mengambil data pribadi pengguna tanpa izin',
      'Mengutamakan API resmi bila tersedia, membaca Terms of Service & robots.txt, serta menambahkan jeda waktu (delay) antar-request',
      'Mengunggah ulang seluruh artikel berhak cipta milik situs lain sebagai karya sendiri',
    ],
    correctIndex: 2,
    explanation:
      'Web scraping yang etis selalu mengecek ketersediaan API resmi terlebih dahulu, mematuhi Terms of Service serta robots.txt, menjaga privasi data, dan memberi jeda request agar tidak membebani server.',
  },

  // === TOPIK 3: MODUL & PUSTAKA WEB SCRAPING (6 SOAL) ===
  {
    id: 15,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Pada bahasa Python, fungsi utama dari pustaka `requests` dalam proses web scraping adalah...',
    options: [
      'Menggambar grafik batang dari data yang sudah dikumpulkan',
      'Mengirimkan permintaan HTTP (seperti GET/POST) ke server untuk mengambil respons beserta isi HTML halaman web',
      'Mengubah file JSON menjadi halaman HTML interaktif',
      'Membuka jendela browser Chrome secara otomatis untuk mengklik tombol login',
    ],
    correctIndex: 1,
    explanation:
      'Modul `requests` digunakan sebagai HTTP client di Python untuk mengirim permintaan (misalnya `requests.get(url)`) dan membaca status serta konten teks HTML (`response.text`).',
  },
  {
    id: 16,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Perhatikan potongan kode Python menggunakan modul BeautifulSoup (`bs4`) berikut. Apa perbedaan hasil antara `soup.find("p")` dan `soup.find_all("p")`?',
    codeSnippet: {
      language: 'python',
      code: 'from bs4 import BeautifulSoup\nsoup = BeautifulSoup(html_doc, "html.parser")\n\nhasil_a = soup.find("p")\nhasil_b = soup.find_all("p")',
    },
    options: [
      'find() mengembalikan seluruh tag <p>, sedangkan find_all() hanya mengambil tag terakhir',
      'find() hanya mengembalikan tag <p> pertama yang ditemukan, sedangkan find_all() mengembalikan daftar (list) seluruh tag <p>',
      'find() menghapus semua tag <p>, sedangkan find_all() menggandakannya',
      'Tidak ada perbedaan, keduanya mengembalikan string teks mentah',
    ],
    correctIndex: 1,
    explanation:
      'Di BeautifulSoup, `find()` berhenti dan mengembalikan elemen pertama yang cocok (atau None), sedangkan `find_all()` menelusuri seluruh dokumen dan mengembalikan list berisi semua elemen yang cocok.',
  },
  {
    id: 17,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Perhatikan kode Python sederhana berikut. Jika halaman web memiliki tag <h1>Selamat Datang</h1>, apa hasil yang disimpan ke dalam variabel `judul`?',
    codeSnippet: {
      language: 'python',
      code: 'from bs4 import BeautifulSoup\nsoup = BeautifulSoup(html, "html.parser")\njudul = soup.find("h1").text',
    },
    options: [
      'Menghapus tulisan Selamat Datang dari internet',
      'Teks "Selamat Datang" yang diambil dari dalam tag <h1>',
      'Mengubah ukuran huruf judul menjadi lebih kecil',
      'Menyimpan gambar latar belakang halaman web',
    ],
    correctIndex: 1,
    explanation:
      'Metode `soup.find("h1")` mencari tag `<h1>` pertama, lalu `.text` mengambil isi teks di dalamnya yaitu "Selamat Datang".',
  },
  {
    id: 18,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Jika sebuah situs web menampilkan datanya hanya setelah kode JavaScript selesai berjalan di browser atau harus diklik terlebih dahulu (sehingga isi HTML awal masih kosong saat diambil dengan `requests`), modul Python yang paling tepat digunakan adalah...',
    options: [
      'Selenium atau Playwright, karena dapat membuka dan mengendalikan browser secara otomatis',
      'csv, karena modul csv otomatis menjalankan JavaScript',
      'math, untuk menghitung posisi tombol di layar',
      'time, untuk mengganti browser menjadi Google Chrome',
    ],
    correctIndex: 0,
    explanation:
      '`requests` hanya mengambil HTML mentah awal. Untuk halaman dinamis yang bergantung pada JavaScript atau interaksi klik, dibutuhkan modul otomasi browser seperti Selenium atau Playwright.',
  },
  {
    id: 19,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Karena `requests` dan `beautifulsoup4` bukan modul bawaan dasar Python, perintah apa yang biasa diketik di google colab untuk memasang kedua modul tersebut sebelum digunakan?',
    options: [
      'import requests beautifulsoup4',
      'print("requests beautifulsoup4")',
      'open("beautifulsoup4.html")',
      'delete requests beautifulsoup4',
    ],
    correctIndex: 0,
    explanation:
      'Python menggunakan pengelola paket `pip` (perintah `pip install <nama_modul>`) untuk mengunduh dan memasang pustaka eksternal seperti `requests` dan `beautifulsoup4`.',
  },
  {
    id: 20,
    topic: 'scrapingModules',
    topicLabel: 'Modul Web Scraping',
    question:
      'Setelah data judul artikel berhasil diambil dengan Python, kita ingin menyimpannya ke dalam file tabel sederhana agar bisa langsung dibuka di Microsoft Excel atau Google Sheets. Modul bawaan Python yang digunakan untuk menyimpan data ke format `.csv` adalah...',
    options: [
      'csv',
      'math',
      'random',
      'turtle',
    ],
    correctIndex: 0,
    explanation:
      'Python memiliki modul bawaan bernama `csv` untuk menulis dan membaca file Comma-Separated Values (`.csv`) yang mudah dibuka di Excel maupun Google Sheets.',
  },
];

export interface TopicBreakdown {
  computational: number;
  scrapingConcept: number;
  scrapingModules: number;
}

export interface CalculatedQuizResult {
  correctCount: number;
  score: number;
  topicScores: TopicBreakdown;
}

export function calculateQuizResult(answers: number[]): CalculatedQuizResult {
  const topicScores: TopicBreakdown = {
    computational: 0,
    scrapingConcept: 0,
    scrapingModules: 0,
  };

  QUIZ_QUESTIONS.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) {
      topicScores[q.topic] += 1;
    }
  });

  const correctCount =
    topicScores.computational +
    topicScores.scrapingConcept +
    topicScores.scrapingModules;

  const score = Math.min(MAX_SCORE, Math.round(correctCount * POINTS_PER_QUESTION * 10) / 10);

  return {
    correctCount,
    score,
    topicScores,
  };
}

export function formatScoreValue(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1).replace('.', ',');
}
