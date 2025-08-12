import prisma from "@/lib/prisma";
import { UserRole } from "@/generated/prisma";
import { hashPassword, generateSalt } from "@/lib/auth/passwordHasher";

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

async function main() {
  console.log("Memulai proses seeding...");

  const adminSalt = generateSalt();
  const adminPassword = await hashPassword("asdasdasd", adminSalt);
  await prisma.user.upsert({
    where: { email: "admin@gnews.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@gnews.com",
      password: adminPassword,
      salt: adminSalt,
      role: UserRole.admin,
      emailVerified: new Date(),
    },
  });
  console.log(`Pengguna Admin dibuat/diperbarui: admin@gnews.com`);

  const journalistSalt = generateSalt();
  const journalistPassword = await hashPassword("asdasdasd", journalistSalt);
  const journalistUser = await prisma.user.upsert({
    where: { email: "peterparker@gnews.com" },
    update: {},
    create: {
      name: "Peter Parker",
      email: "peterparker@gnews.com",
      password: journalistPassword,
      salt: journalistSalt,
      role: UserRole.journalist,
      emailVerified: new Date(),
    },
  });
  console.log(`Pengguna Journalist dibuat/diperbarui: peterparker@gnews.com`);

  const categoryData = ["Teknologi", "Olahraga", "Gaya Hidup", "Politik"];
  const createdCategories = await Promise.all(
    categoryData.map(async (name) => {
      const slug = slugify(name);
      return prisma.category.upsert({
        where: { slug },
        update: {},
        create: { name, slug },
      });
    })
  );
  console.log(`Dibuat/diperbarui ${createdCategories.length} kategori.`);

  const tagData = [
    "AI",
    "Sepak Bola",
    "Pemilu 2029",
    "Gadget",
    "Resep Masakan",
    "Investasi",
    "Startup",
    "Sains",
    "Cybersecurity",
    "MotoGP",
    "Basket",
    "Badminton",
    "Fashion",
    "Travel",
    "Kuliner",
    "Kesehatan",
    "Hukum",
    "Internasional",
    "Pemerintahan",
  ];
  const createdTags = await Promise.all(
    tagData.map(async (name) => {
      const slug = slugify(name);
      return prisma.tag.upsert({
        where: { slug },
        update: {},
        create: { name, slug },
      });
    })
  );
  console.log(`Dibuat/diperbarui ${createdTags.length} tag.`);

  console.log("Membuat artikel berita...");
  const articleData = [
    {
      title: "Revolusi AI Generatif Mengubah Industri Kreatif",
      excerpt:
        "Bagaimana model AI seperti GPT-4 dan Midjourney membentuk kembali pekerjaan di bidang desain, tulisan, dan seni.",
      categoryName: "Teknologi",
      tagNames: ["AI", "Gadget"],
      published: true,
      content:
        "<p>Kecerdasan buatan generatif telah memicu perdebatan sengit sekaligus antusiasme luar biasa di berbagai sektor, terutama industri kreatif. Platform seperti DALL-E, Midjourney, dan Stable Diffusion kini mampu menghasilkan gambar berkualitas tinggi hanya dari deskripsi teks, sementara model bahasa besar seperti GPT-4 dapat menulis artikel, puisi, hingga kode pemrograman yang kompleks.</p><h2>Tantangan dan Peluang</h2><p>Tantangan utama terletak pada etika dan regulasi. Data pelatihan model AI sering kali diambil dari miliaran gambar dan teks di internet tanpa izin eksplisit dari pemiliknya. Namun, peluang yang ditawarkan sangat besar. AI generatif mendemokratisasi penciptaan konten, memungkinkan individu tanpa keahlian teknis tinggi untuk mewujudkan visi kreatif mereka.</p>",
    },
    {
      title: "Panduan Memulai Investasi Saham untuk Pemula",
      excerpt:
        "Langkah-langkah praktis untuk memulai perjalanan investasi Anda di pasar modal dengan risiko yang terukur.",
      categoryName: "Gaya Hidup",
      tagNames: ["Investasi"],
      published: true,
      content:
        "<p>Memasuki dunia investasi saham bisa terasa menakutkan bagi pemula, namun dengan pendekatan yang tepat, ini bisa menjadi langkah finansial yang sangat menguntungkan. Langkah pertama adalah pendidikan. Pahami istilah-istilah dasar seperti saham, dividen, dan P/E ratio.</p><h2>Strategi dan Diversifikasi</h2><p>Jangan menaruh semua telur dalam satu keranjang. Diversifikasi adalah kunci manajemen risiko. Alih-alih membeli saham dari satu perusahaan saja, sebarkan investasi Anda ke beberapa saham dari sektor yang berbeda. Untuk pemula, strategi 'dollar-cost averaging' (DCA) sangat direkomendasikan.</p>",
    },
    {
      title: "Timnas Garuda Siap Hadapi Kualifikasi Piala Dunia",
      excerpt:
        "Analisis kekuatan tim dan strategi yang akan diterapkan pelatih dalam menghadapi lawan-lawan berat di grup.",
      categoryName: "Olahraga",
      tagNames: ["Sepak Bola"],
      published: true,
      content:
        "<p>Antusiasme publik sepak bola Indonesia mencapai puncaknya seiring dengan persiapan Tim Nasional Garuda untuk melakoni babak kualifikasi Piala Dunia. Di bawah arahan pelatih Shin Tae-yong, tim menunjukkan perkembangan signifikan, terutama dalam hal fisik, disiplin taktis, dan mentalitas bermain.</p><h2>Tantangan di Grup Neraka</h2><p>Hasil undian menempatkan Indonesia di grup yang sangat kompetitif. Kunci keberhasilan akan terletak pada konsistensi dan kemampuan untuk meraih poin maksimal di laga kandang. Dukungan penuh dari suporter akan menjadi pemain ke-12 yang krusial.</p>",
    },
    {
      title: "Perkembangan Terbaru Menjelang Pemilu 2029",
      excerpt:
        "Koalisi partai mulai terbentuk, memanaskan panggung politik nasional lebih awal.",
      categoryName: "Politik",
      tagNames: ["Pemilu 2029"],
      published: false, // Artikel ini tidak dipublikasikan
      content:
        "<h2>Manuver Politik Dini</h2><p>Meskipun pemilihan umum serentak baru akan digelar pada tahun 2029, dinamika politik nasional sudah mulai memanas. Manuver-manuver elit partai politik dalam membangun komunikasi dan menjajaki kemungkinan koalisi telah menjadi sorotan utama media.</p><h3>Figur Potensial</h3><p>Sejumlah nama, baik dari kalangan kepala daerah yang berprestasi maupun tokoh nasional, mulai muncul dalam bursa calon presiden di berbagai lembaga survei. Elektabilitas figur-figur ini menjadi salah satu pertimbangan utama bagi partai politik dalam menentukan arah koalisi.</p>",
    },
    {
      title: "Dominasi Merah di MotoGP: Analisis Paska Balapan Jerez",
      excerpt:
        "Ducati kembali menunjukkan kekuatannya di sirkuit Jerez, Spanyol. Apa saja faktor kunci kemenangan mereka?",
      categoryName: "Olahraga",
      tagNames: ["MotoGP"],
      published: true,
      content:
        "<h2>Dominasi Ducati Berlanjut</h2><p>Sirkuit Jerez sekali lagi menjadi saksi bisu keperkasaan para pembalap Ducati. Dengan kombinasi kecepatan di trek lurus dan kestabilan di tikungan, motor Desmosedici GP terbukti sulit ditandingi oleh pabrikan lain.</p><p>Analisis data menunjukkan bahwa sektor pengereman menjadi salah satu keunggulan utama, memungkinkan para pembalap untuk masuk tikungan dengan lebih lambat namun keluar dengan akselerasi yang eksplosif.</p>",
    },
    {
      title: "5 Destinasi Travel Tersembunyi di Indonesia Timur",
      excerpt:
        "Bosan dengan Bali? Jelajahi surga tersembunyi di Indonesia bagian timur yang menawarkan keindahan alam yang masih perawan.",
      categoryName: "Gaya Hidup",
      tagNames: ["Travel", "Kuliner"],
      published: true,
      content:
        "<h2>Surga Tersembunyi</h2><p>Indonesia Timur menyimpan banyak sekali permata yang belum banyak terjamah. Dari keindahan bawah laut di Kepulauan Kei hingga lanskap eksotis di Sumba, setiap sudutnya menawarkan pengalaman yang tak terlupakan.</p><h3>Wajib Dikunjungi:</h3><ul><li>Pantai Ora, Maluku</li><li>Danau Kelimutu, Flores</li><li>Kepulauan Raja Ampat, Papua Barat</li></ul><p>Jangan lupa untuk mencicipi kuliner lokal yang khas di setiap destinasi untuk melengkapi perjalanan Anda.</p>",
    },
    {
      title: "Ancaman Phishing Meningkat, Begini Cara Melindungi Diri Anda",
      excerpt:
        "Serangan phishing semakin canggih dan mengincar data pribadi Anda. Kenali ciri-cirinya dan pelajari cara menghindarinya.",
      categoryName: "Teknologi",
      tagNames: ["Cybersecurity", "AI"],
      published: true,
      content:
        "<h2>Apa itu Phishing?</h2><p>Phishing adalah upaya penipuan untuk mendapatkan informasi sensitif seperti nama pengguna, kata sandi, dan detail kartu kredit dengan menyamar sebagai entitas terpercaya dalam komunikasi elektronik.</p><h3>Tips Menghindari Phishing:</h3><ol><li>Verifikasi alamat email pengirim.</li><li>Jangan mengklik tautan yang mencurigakan.</li><li>Gunakan otentikasi dua faktor (2FA).</li><li>Periksa URL situs web dengan teliti. Pastikan menggunakan HTTPS.</li></ol><p>Tetap waspada adalah kunci utama untuk menjaga keamanan data digital Anda di tengah maraknya ancaman siber.</p>",
    },
    // Tambahkan artikel-artikel baru ini ke dalam array `articleData` Anda
    {
      title:
        "Membangun Rumah Pintar: Tren Internet of Things (IoT) di Indonesia",
      excerpt:
        "Dari lampu hingga kunci pintu, perangkat IoT semakin terjangkau dan mengubah cara kita berinteraksi dengan rumah. Apa saja yang perlu Anda ketahui?",
      categoryName: "Teknologi",
      tagNames: ["Startup", "Gadget"],
      published: true,
      content:
        "<h2>Revolusi Domestik</h2><p>Internet of Things (IoT) bukan lagi sekadar konsep futuristik, melainkan kenyataan yang sudah bisa kita nikmati. Ekosistem rumah pintar (smart home) di Indonesia berkembang pesat, didorong oleh meningkatnya penetrasi internet dan semakin terjangkaunya harga perangkat.</p><p>Perangkat seperti smart bulb yang bisa diatur warnanya melalui smartphone, smart lock yang bisa dibuka tanpa kunci fisik, hingga asisten virtual seperti Google Assistant menjadi pintu masuk bagi banyak orang untuk merasakan kemudahan teknologi ini. Tantangannya kini terletak pada standardisasi platform dan jaminan keamanan data pengguna dari potensi peretasan.</p>",
    },
    {
      title: "Indonesia Raih Gelar Juara di All England Open",
      excerpt:
        "Pasangan ganda putra andalan Indonesia berhasil merebut kembali gelar bergengsi All England setelah pertarungan sengit di babak final.",
      categoryName: "Olahraga",
      tagNames: ["Badminton"],
      published: true,
      content:
        "<h2>Kemenangan Dramatis</h2><p>Arena Utilita Birmingham menjadi saksi bisu kembalinya supremasi Indonesia di ajang bulu tangkis tertua di dunia, All England. Pasangan ganda putra terbaik tanah air menunjukkan mental juara dengan mengalahkan rival berat mereka dari Tiongkok dalam tiga set yang menegangkan.</p><p>Kunci kemenangan terletak pada permainan net yang agresif dan smes-smes tajam yang konsisten menembus pertahanan lawan. Kemenangan ini tidak hanya menjadi pelepas dahaga gelar bagi para penggemar bulu tangkis, tetapi juga menjadi modal penting untuk menghadapi turnamen-turnamen besar selanjutnya, termasuk Olimpiade.</p>",
    },
    {
      title: "Mindfulness: Kunci Menemukan Ketenangan di Tengah Kesibukan",
      excerpt:
        "Di tengah tuntutan hidup modern, praktik mindfulness menawarkan solusi untuk mengurangi stres dan meningkatkan kualitas hidup. Begini cara memulainya.",
      categoryName: "Gaya Hidup",
      tagNames: ["Kesehatan"],
      published: true,
      content:
        "<h2>Hidup di Saat Ini</h2><p>Banyak dari kita hidup dalam mode 'autopilot', terus-menerus memikirkan masa lalu atau mencemaskan masa depan. Mindfulness, atau kesadaran penuh, adalah praktik melatih pikiran untuk fokus pada saat ini tanpa penilaian.</p><h3>Cara Memulai:</h3><ul><li><strong>Latihan Napas:</strong> Luangkan waktu 5 menit setiap hari untuk duduk tenang dan fokus pada sensasi napas Anda.</li><li><strong>Observasi Lingkungan:</strong> Saat berjalan, perhatikan detail di sekitar Anda yang biasanya terlewatkan.</li><li><strong>Makan dengan Sadar:</strong> Nikmati setiap gigitan makanan Anda, rasakan tekstur dan rasanya tanpa distraksi gawai.</li></ul><p>Praktik sederhana ini terbukti secara ilmiah dapat mengurangi tingkat stres, meningkatkan fokus, dan memperbaiki kualitas tidur.</p>",
    },
    {
      title: "Kebijakan Tata Kota Baru Picu Debat Publik",
      excerpt:
        "Rencana pemerintah untuk merevisi undang-undang tata ruang kota mendapat sorotan dari berbagai kalangan, dari pengamat perkotaan hingga aktivis lingkungan.",
      categoryName: "Politik",
      tagNames: ["Pemerintahan", "Hukum"],
      published: true,
      content:
        "<h2>Wajah Baru Perkotaan</h2><p>Pemerintah pusat mengumumkan rencana ambisius untuk merevisi UU Tata Ruang yang dianggap sudah tidak relevan dengan tantangan urbanisasi modern. Fokus utama dari revisi ini adalah penyederhanaan perizinan untuk pembangunan infrastruktur dan kawasan komersial guna mendorong pertumbuhan ekonomi.</p><h3>Pro dan Kontra</h3><p>Pihak pendukung kebijakan berargumen bahwa langkah ini penting untuk menarik investasi dan menciptakan lapangan kerja. Namun, para kritikus, termasuk aktivis lingkungan dan ahli tata kota, khawatir bahwa pelonggaran aturan akan mengorbankan ruang terbuka hijau dan memperparah masalah lingkungan seperti banjir dan polusi udara. Debat publik yang konstruktif sangat diperlukan untuk memastikan pembangunan berjalan seimbang.</p>",
    },
    // Tambahkan artikel-artikel baru ini ke dalam array `articleData` Anda
    {
      title:
        "Era Kendaraan Listrik Dimulai, Infrastruktur Jadi Tantangan Utama",
      excerpt:
        "Penjualan mobil dan motor listrik melonjak di Indonesia, namun ketersediaan stasiun pengisian daya (SPKLU) yang merata masih menjadi pekerjaan rumah terbesar.",
      categoryName: "Teknologi",
      tagNames: ["Investasi", "Startup"],
      published: true,
      content:
        "<h2>Transisi Energi di Jalan Raya</h2><p>Pemerintah terus mendorong adopsi kendaraan listrik (EV) melalui berbagai insentif, seperti subsidi PPN dan pajak yang lebih rendah. Hasilnya, minat masyarakat untuk beralih ke EV meningkat signifikan dalam dua tahun terakhir. Berbagai merek baru pun masuk ke pasar Indonesia, meramaikan persaingan.</p><p>Namun, antusiasme ini harus diimbangi dengan pembangunan infrastruktur yang masif. Ketersediaan Stasiun Pengisian Kendaraan Listrik Umum (SPKLU), terutama di luar kota-kota besar dan di sepanjang jalur tol trans-pulau, menjadi faktor krusial yang akan menentukan keberhasilan transisi energi di sektor transportasi ini.</p>",
    },
    {
      title: "Final IBL Sengit, Satria Muda Pertahankan Gelar Juara",
      excerpt:
        "Lewat pertarungan lima game yang menguras tenaga, Satria Muda Jakarta berhasil mengalahkan Pelita Jaya untuk kembali menjadi raja basket Indonesia.",
      categoryName: "Olahraga",
      tagNames: ["Basket"],
      published: true,
      content:
        "<h2>Puncak Persaingan Basket Nasional</h2><p>Indonesia Basketball League (IBL) musim ini ditutup dengan partai final ideal yang mempertemukan dua rival abadi, Satria Muda Pertamina Jakarta dan Pelita Jaya Bakrie Jakarta. Seri final yang berlangsung hingga game kelima ini menyajikan tontonan berkualitas tinggi dengan drama di setiap detiknya.</p><p>Meskipun sempat tertinggal 1-2, Satria Muda menunjukkan mentalitas juara dengan memenangkan dua game terakhir. Pemain asing mereka dinobatkan sebagai MVP Final, namun kontribusi para pemain lokal yang tampil konsisten menjadi kunci utama keberhasilan tim dalam mempertahankan gelar juara IBL untuk ketiga kalinya secara beruntun.</p>",
    },
    {
      title:
        "Thrifting: Bukan Sekadar Berburu Baju Bekas, Tapi Gaya Hidup Berkelanjutan",
      excerpt:
        "Dari pasar loak hingga platform online, 'thrifting' atau belanja barang bekas menjadi tren di kalangan Gen Z yang mencari gaya unik sekaligus ramah lingkungan.",
      categoryName: "Gaya Hidup",
      tagNames: ["Fashion", "Startup"],
      published: true,
      content:
        "<h2>Gaya Unik, Napas Baru untuk Bumi</h2><p>Dulu dipandang sebelah mata, kini 'thrifting' telah menjelma menjadi sebuah subkultur yang digandrungi generasi muda. Alasan utamanya bukan hanya soal harga yang lebih murah, tetapi juga keinginan untuk tampil beda dengan pakaian yang tidak pasaran (one-of-a-kind).</p><p>Lebih dari itu, tren ini juga didorong oleh kesadaran lingkungan. Dengan membeli pakaian bekas, para 'thrifter' turut serta dalam mengurangi limbah tekstil yang merupakan salah satu polutan terbesar di dunia. Fenomena ini melahirkan banyak sekali toko online dan offline yang mengkurasi pakaian bekas berkualitas, mengubahnya menjadi bisnis yang menjanjikan.</p>",
    },
    {
      title: "Indonesia Pimpin Inisiatif Keamanan Maritim di KTT ASEAN",
      excerpt:
        "Dalam KTT ASEAN terbaru, Indonesia mengajukan proposal kerja sama keamanan maritim yang mendapat dukungan luas dari negara-negara anggota untuk menjaga stabilitas kawasan.",
      categoryName: "Politik",
      tagNames: ["Internasional", "Pemerintahan"],
      published: true,
      content:
        "<h2>Peran Sentral Indonesia di Kawasan</h2><p>Indonesia kembali menunjukkan peran kepemimpinannya di Asia Tenggara dengan mengajukan sebuah inisiatif konkret untuk meningkatkan keamanan maritim. Proposal ini disampaikan langsung oleh Menteri Luar Negeri dalam Konferensi Tingkat Tinggi (KTT) ASEAN yang digelar di Hanoi.</p><p>Inisiatif tersebut mencakup tiga pilar utama: patroli terkoordinasi, pertukaran informasi intelijen real-time, dan pelatihan bersama untuk penanganan ancaman non-tradisional seperti perompakan dan penangkapan ikan ilegal. Proposal ini disambut baik oleh mayoritas negara anggota dan akan segera ditindaklanjuti dengan pembentukan gugus tugas khusus. Langkah ini menegaskan posisi strategis Indonesia dalam menjaga perdamaian dan stabilitas di kawasan.</p>",
    },
  ];

  for (const article of articleData) {
    const slug = slugify(article.title);
    const category = createdCategories.find(
      (c) => c.name === article.categoryName
    );
    const tagsToConnect = createdTags.filter((t) =>
      article.tagNames.includes(t.name)
    );

    if (!category) {
      console.warn(
        `Kategori "${article.categoryName}" tidak ditemukan, artikel "${article.title}" dilewati.`
      );
      continue;
    }

    await prisma.article.upsert({
      where: { slug },
      update: {},
      create: {
        title: article.title,
        slug: slug,
        content: article.content,
        excerpt: article.excerpt,
        featuredImage: `https://picsum.photos/seed/${slug}/800/400`,
        published: article.published,
        publishedAt: article.published ? new Date() : null,
        author: {
          connect: { id: journalistUser.id },
        },
        category: {
          connect: { id: category.id },
        },
        tags: {
          connect: tagsToConnect.map((tag) => ({ id: tag.id })),
        },
      },
    });
    console.log(`Artikel dibuat/diperbarui: ${article.title}`);
  }

  console.log("Proses seeding selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
