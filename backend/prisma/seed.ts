/**
 * Seed data pengembangan PLAYORA.
 *
 * Sifat: IDEMPOTEN. Setiap baris memakai ID tetap dan di-upsert, sehingga
 * menjalankan `npm run db:seed` berkali-kali tidak menggandakan data.
 *
 * Data ini BUKAN data produksi. Password semua akun contoh: "Playora123!"
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SALT_ROUNDS = 10;
const PASSWORD_CONTOH = "Playora123!";

// ID tetap agar seed dapat dijalankan berulang tanpa duplikasi.
const ID = {
  admin: "00000000-0000-4000-8000-000000000001",
  userTika: "00000000-0000-4000-8000-000000000002",
  userArman: "00000000-0000-4000-8000-000000000003",
  userSyah: "00000000-0000-4000-8000-000000000004",

  platformPc: "10000000-0000-4000-8000-000000000001",
  platformPs5: "10000000-0000-4000-8000-000000000002",
  platformXbox: "10000000-0000-4000-8000-000000000003",
  platformSwitch: "10000000-0000-4000-8000-000000000004",
  platformMobile: "10000000-0000-4000-8000-000000000005",
  platformPlayStation2: "10000000-0000-4000-8000-000000000006",

  gameMlbb: "20000000-0000-4000-8000-000000000001",
  gameValorant: "20000000-0000-4000-8000-000000000002",
  gameGenshin: "20000000-0000-4000-8000-000000000003",
  gameFc: "20000000-0000-4000-8000-000000000004",
  gameTotk: "20000000-0000-4000-8000-000000000005",
  gameElden: "20000000-0000-4000-8000-000000000006",
  gameCs2: "20000000-0000-4000-8000-000000000007",
  gameDota: "20000000-0000-4000-8000-000000000008",
  gameApex: "20000000-0000-4000-8000-000000000009",
  gameGta: "20000000-0000-4000-8000-000000000010",
  gamePubg: "20000000-0000-4000-8000-000000000011",
  gameCyberpunk: "20000000-0000-4000-8000-000000000012",
  gameGranTurismo4: "20000000-0000-4000-8000-000000000013",
  gameMobileSuitGundamSeedDestinyRengouVsZaftIIPlus: "20000000-0000-4000-8000-000000000014",
  gameMetalGearSolid3SnakeEater: "20000000-0000-4000-8000-000000000015",
  gameInitialDSpecialStage: "20000000-0000-4000-8000-000000000016",
  gameGrandTheftAutoSanAndreas: "20000000-0000-4000-8000-000000000017",
  gameNeedForSpeedMostWantedBlackEdition: "20000000-0000-4000-8000-000000000018",
  gameTheoTown: "20000000-0000-4000-8000-000000000019",
  gameCitampiStories: "20000000-0000-4000-8000-000000000020",
  gameClashOfClans: "20000000-0000-4000-8000-000000000021",
  gameFrLegends: "20000000-0000-4000-8000-000000000022",
  gameClashRoyale: "20000000-0000-4000-8000-000000000023",
  gameFreeFire: "20000000-0000-4000-8000-000000000024",

  article1: "30000000-0000-4000-8000-000000000001",
  article2: "30000000-0000-4000-8000-000000000002",
  article3: "30000000-0000-4000-8000-000000000003",
  article4: "30000000-0000-4000-8000-000000000004",
  article5: "30000000-0000-4000-8000-000000000005",
  article6: "30000000-0000-4000-8000-000000000006",
  article7: "30000000-0000-4000-8000-000000000007",
  article8: "30000000-0000-4000-8000-000000000008",
  article9: "30000000-0000-4000-8000-000000000009",
  article10: "30000000-0000-4000-8000-000000000010",
  article11: "30000000-0000-4000-8000-000000000011",
  article12: "30000000-0000-4000-8000-000000000012",
  article13: "30000000-0000-4000-8000-000000000013",
  article14: "30000000-0000-4000-8000-000000000014",
  article15: "30000000-0000-4000-8000-000000000015",
  article16: "30000000-0000-4000-8000-000000000016",
  article17: "30000000-0000-4000-8000-000000000017",
  article18: "30000000-0000-4000-8000-000000000018",
  article19: "30000000-0000-4000-8000-000000000019",
  article20: "30000000-0000-4000-8000-000000000020",
  article21: "30000000-0000-4000-8000-000000000021",
  article22: "30000000-0000-4000-8000-000000000022",
  article23: "30000000-0000-4000-8000-000000000023",
  article24: "30000000-0000-4000-8000-000000000024",

  submissionPending: "40000000-0000-4000-8000-000000000001",
  submissionApproved: "40000000-0000-4000-8000-000000000002",
  reviewApproved: "50000000-0000-4000-8000-000000000001",
  tournamentPublished: "60000000-0000-4000-8000-000000000001",

  result1: "70000000-0000-4000-8000-000000000001",
  result2: "70000000-0000-4000-8000-000000000002",
  result3: "70000000-0000-4000-8000-000000000003",

  resultReview1: "b0000000-0000-4000-8000-000000000001",
  resultReview2: "b0000000-0000-4000-8000-000000000002",
  resultReview3: "b0000000-0000-4000-8000-000000000003",

  favorite1: "80000000-0000-4000-8000-000000000001",
  favorite2: "80000000-0000-4000-8000-000000000002",
  bookmark1: "90000000-0000-4000-8000-000000000001",
  notification1: "a0000000-0000-4000-8000-000000000001",

  communityPost1: "c0000000-0000-4000-8000-000000000001",
  communityPost2: "c0000000-0000-4000-8000-000000000002",
  communityPost3: "c0000000-0000-4000-8000-000000000003",
  communityComment1: "d0000000-0000-4000-8000-000000000001",
  communityComment2: "d0000000-0000-4000-8000-000000000002",

  discordRoom1: "e0000000-0000-4000-8000-000000000001",
  discordRoom2: "e0000000-0000-4000-8000-000000000002",
  discordRoom3: "e0000000-0000-4000-8000-000000000003",
} as const;

const PLATFORMS = [
  { id: ID.platformPc, name: "PC" },
  { id: ID.platformPs5, name: "PlayStation 5" },
  { id: ID.platformXbox, name: "Xbox Series X|S" },
  { id: ID.platformSwitch, name: "Nintendo Switch" },
  { id: ID.platformMobile, name: "Mobile" },
  { id: ID.platformPlayStation2, name: "PlayStation 2" },
];
const GAMES = [
  {
    id: ID.gameMlbb,
    title: "Mobile Legends: Bang Bang",
    slug: "mobile-legends-bang-bang",
    genre: "MOBA",
    developer: "Moonton",
    publisher: "Moonton",
    releaseDate: new Date("2016-07-14"),
    coverImageUrl: "/images/icons/mobile-legends.jpg",
    isPopular: true,
    platforms: [ID.platformMobile],
    description:
      "Game MOBA mobile 5 lawan 5 yang mempertemukan dua tim untuk menghancurkan basis lawan. Populer di kalangan pemain Indonesia dengan ekosistem turnamen yang besar.",
  },
  {
    id: ID.gameValorant,
    title: "Valorant",
    slug: "valorant",
    genre: "FPS",
    developer: "Riot Games",
    publisher: "Riot Games",
    releaseDate: new Date("2020-06-02"),
    coverImageUrl: "/images/icons/valorant.jpg",
    isPopular: true,
    platforms: [ID.platformPc],
    description:
      "Penembak taktis 5 lawan 5 berbasis agen dengan kemampuan unik. Menekankan kerja sama tim, penguasaan peta, dan akurasi mekanik.",
  },
  {
    id: ID.gameGenshin,
    title: "Genshin Impact",
    slug: "genshin-impact",
    genre: "Action RPG",
    developer: "HoYoverse",
    publisher: "HoYoverse",
    releaseDate: new Date("2020-09-28"),
    coverImageUrl: "/images/icons/genshin-impact.jpg",
    isPopular: true,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformMobile],
    description:
      "RPG dunia terbuka dengan sistem elemen dan eksplorasi luas di dunia Teyvat. Mendukung lintas platform dan pembaruan konten berkala.",
  },
  {
    id: ID.gameFc,
    title: "EA SPORTS FC 26",
    slug: "ea-sports-fc-26",
    genre: "Sports",
    developer: "EA Vancouver",
    publisher: "EA Sports",
    releaseDate: new Date("2025-09-26"),
    coverImageUrl: "/images/icons/ea-sports-fc-26.jpg",
    isPopular: false,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox],
    description:
      "Simulasi sepak bola dengan mode karier, ultimate team, dan pertandingan daring. Menyediakan liga serta klub dari berbagai negara.",
  },
  {
    id: ID.gameTotk,
    title: "The Legend of Zelda: Tears of the Kingdom",
    slug: "zelda-tears-of-the-kingdom",
    genre: "Adventure",
    developer: "Nintendo EPD",
    publisher: "Nintendo",
    releaseDate: new Date("2023-05-12"),
    coverImageUrl: "/images/icons/zelda-tears-of-the-kingdom.jpg",
    isPopular: false,
    platforms: [ID.platformSwitch],
    description:
      "Petualangan dunia terbuka dengan kemampuan merakit benda dan eksplorasi langit serta bawah tanah Hyrule.",
  },
  {
    id: ID.gameElden,
    title: "Elden Ring",
    slug: "elden-ring",
    genre: "Action RPG",
    developer: "FromSoftware",
    publisher: "Bandai Namco",
    releaseDate: new Date("2022-02-25"),
    coverImageUrl: "/images/icons/elden-ring.jpg",
    isPopular: true,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox],
    description:
      "Action RPG dunia terbuka dengan pertarungan menantang, eksplorasi bebas, dan narasi yang disampaikan melalui lingkungan.",
  },
    {
    id: ID.gameCs2,
    title: "Counter-Strike 2",
    slug: "counter-strike-2",
    genre: "FPS",
    developer: "Valve",
    publisher: "Valve",
    releaseDate: new Date("2023-09-27"),
    coverImageUrl: "/images/icons/counter-strike-2.jpg",
    isPopular: true,
    platforms: [ID.platformPc],
    description:
      "Penembak taktis 5 lawan 5 penerus Counter-Strike: Global Offensive dengan mesin Source 2, asap dinamis, dan sistem peringkat Premier.",
  },
  {
    id: ID.gameDota,
    title: "Dota 2",
    slug: "dota-2",
    genre: "MOBA",
    developer: "Valve",
    publisher: "Valve",
    releaseDate: new Date("2013-07-09"),
    coverImageUrl: "/images/icons/dota-2.jpg",
    isPopular: true,
    platforms: [ID.platformPc],
    description:
      "MOBA 5 lawan 5 dengan lebih dari seratus hero, strategi item yang dalam, dan turnamen The International yang legendaris.",
  },
  {
    id: ID.gameApex,
    title: "Apex Legends",
    slug: "apex-legends",
    genre: "Battle Royale",
    developer: "Respawn Entertainment",
    publisher: "Electronic Arts",
    releaseDate: new Date("2019-02-04"),
    coverImageUrl: "/images/icons/apex-legends.jpg",
    isPopular: true,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox, ID.platformSwitch],
    description:
      "Battle royale berbasis regu dengan Legends berkemampuan unik, gerakan cepat, dan sistem ping untuk komunikasi tanpa suara.",
  },
  {
    id: ID.gameGta,
    title: "Grand Theft Auto V",
    slug: "grand-theft-auto-v",
    genre: "Action Adventure",
    developer: "Rockstar North",
    publisher: "Rockstar Games",
    releaseDate: new Date("2013-09-17"),
    coverImageUrl: "/images/icons/grand-theft-auto-v.jpg",
    isPopular: true,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox],
    description:
      "Petualangan dunia terbuka di Los Santos dengan tiga protagonis, mode cerita yang panjang, dan GTA Online yang terus diperbarui.",
  },
  {
    id: ID.gamePubg,
    title: "PUBG: Battlegrounds",
    slug: "pubg-battlegrounds",
    genre: "Battle Royale",
    developer: "PUBG Studios",
    publisher: "Krafton",
    releaseDate: new Date("2017-12-20"),
    coverImageUrl: "/images/icons/pubg-battlegrounds.jpg",
    isPopular: false,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox],
    description:
      "Battle royale 100 pemain yang mempopulerkan genre ini, dengan peta besar, zona menyusut, dan pertarungan senjata yang realistis.",
  },
  {
    id: ID.gameCyberpunk,
    title: "Cyberpunk 2077",
    slug: "cyberpunk-2077",
    genre: "Action RPG",
    developer: "CD Projekt Red",
    publisher: "CD Projekt",
    releaseDate: new Date("2020-12-10"),
    coverImageUrl: "/images/icons/cyberpunk-2077.jpg",
    isPopular: false,
    platforms: [ID.platformPc, ID.platformPs5, ID.platformXbox],
    description:
      "RPG dunia terbuka di Night City sebagai V, tentara bayaran yang mengejar implan keabadian di tengah korporasi raksasa.",
  
    },
      {
    id: ID.gameGranTurismo4,
    title: "Gran Turismo 4",
    slug: "gran-turismo-4",
    genre: "Racing",
    developer: "Polyphony Digital",
    publisher: "Sony Computer Entertainment",
    releaseDate: new Date("2004-12-28"),
    coverImageUrl: "/images/icons/gran-turismo-4.jpg",
    isPopular: false,
    platforms: [ID.platformPlayStation2],
    description:
      "Simulator balap legendaris PlayStation 2 dengan ratusan mobil dan sirkuit dari seluruh dunia. Mode kariernya mengajarkan teknik mengemudi lewat lisensi bertahap.",
  },
  {
    id: ID.gameMobileSuitGundamSeedDestinyRengouVsZaftIIPlus,
    title: "Mobile Suit Gundam SEED Destiny: Rengou vs Z.A.F.T. II Plus",
    slug: "mobile-suit-gundam-seed-destiny-rengou-vs-zaft-ii-plus",
    genre: "Action",
    developer: "Capcom",
    publisher: "Bandai Namco Games",
    releaseDate: new Date("2006-12-07"),
    coverImageUrl: "/images/icons/mobile-suit-gundam-seed-destiny-rengou-vs-zaft-ii-plus.jpg",
    isPopular: false,
    platforms: [ID.platformPlayStation2],
    description:
      "Game aksi arena 2 lawan 2 memakai mobile suit dari Gundam SEED dan SEED Destiny. Versi Plus di PlayStation 2 menambah mode P.L.U.S. dan unit ekstra dari versi arcade.",
  },
  {
    id: ID.gameMetalGearSolid3SnakeEater,
    title: "Metal Gear Solid 3: Snake Eater",
    slug: "metal-gear-solid-3-snake-eater",
    genre: "Stealth",
    developer: "Konami Computer Entertainment Japan",
    publisher: "Konami",
    releaseDate: new Date("2004-11-17"),
    coverImageUrl: "/images/icons/metal-gear-solid-3-snake-eater.jpg",
    isPopular: true,
    platforms: [ID.platformPlayStation2],
    description:
      "Aksi siluman di hutan era Perang Dingin sebagai Naked Snake. Pemain harus berkamuflase, berburu makanan, dan mengobati luka sendiri untuk bertahan hidup.",
  },
  {
    id: ID.gameInitialDSpecialStage,
    title: "Initial D Special Stage",
    slug: "initial-d-special-stage",
    genre: "Racing",
    developer: "Sega Rosso",
    publisher: "Sega",
    releaseDate: new Date("2003-06-26"),
    coverImageUrl: "/images/icons/initial-d-special-stage.jpg",
    isPopular: false,
    platforms: [ID.platformPlayStation2],
    description:
      "Balap jalanan menuruni gunung dari anime Initial D, adaptasi versi arcade untuk PlayStation 2. Duel satu lawan satu di jalur pegunungan seperti Akina dan Myogi.",
  },
  {
    id: ID.gameGrandTheftAutoSanAndreas,
    title: "Grand Theft Auto: San Andreas",
    slug: "grand-theft-auto-san-andreas",
    genre: "Action Adventure",
    developer: "Rockstar North",
    publisher: "Rockstar Games",
    releaseDate: new Date("2004-10-26"),
    coverImageUrl: "/images/icons/grand-theft-auto-san-andreas.jpg",
    isPopular: true,
    platforms: [ID.platformPlayStation2],
    description:
      "Petualangan dunia terbuka sebagai Carl Johnson di negara bagian San Andreas yang berisi tiga kota. Salah satu game PlayStation 2 paling berpengaruh sepanjang masa.",
  },
  {
    id: ID.gameNeedForSpeedMostWantedBlackEdition,
    title: "Need for Speed: Most Wanted [Black Edition]",
    slug: "need-for-speed-most-wanted-black-edition",
    genre: "Racing",
    developer: "EA Black Box",
    publisher: "Electronic Arts",
    releaseDate: new Date("2005-11-15"),
    coverImageUrl: "/images/icons/need-for-speed-most-wanted-black-edition.jpg",
    isPopular: true,
    platforms: [ID.platformPlayStation2],
    description:
      "Balap jalanan melawan daftar Blacklist sambil dikejar polisi di kota Rockport. Edisi Black menambah mobil eksklusif dan tantangan Pursuit khusus.",
  },
    {
    id: ID.gameTheoTown,
    slug: "theotown",
    title: "TheoTown",
    genre: "Simulation",
    developer: "blueflower",
    publisher: "blueflower",
    releaseDate: new Date("2019-01-16"),
    coverImageUrl: "/images/icons/theotown.jpg",
    isPopular: false,
    platforms: [ID.platformMobile],
    description:
      "Game bangun kota di HP yang lumayan detail. Kita ngatur jalan, listrik, air, sampe pajak. Awalnya gampang, lama-lama kota makin gede makin pusing ngurus macetnya.",
  },
  {
    id: ID.gameCitampiStories,
    slug: "citampi-stories",
    title: "Citampi Stories",
    genre: "RPG",
    developer: "Ikan Asin Production",
    publisher: "Ikan Asin Production",
    releaseDate: new Date("2019-11-25"),
    coverImageUrl: "/images/icons/citampi-stories.jpg",
    isPopular: false,
    platforms: [ID.platformMobile],
    description:
      "Game buatan Indonesia tentang anak desa yang merantau ke kota buat bayar utang orang tuanya. Bisa kerja serabutan, kenalan sama warga, sampe nikah. Ceritanya santai tapi nagih.",
  },
  {
    id: ID.gameClashOfClans,
    slug: "clash-of-clans",
    title: "Clash of Clans",
    genre: "Strategy",
    developer: "Supercell",
    publisher: "Supercell",
    releaseDate: new Date("2012-08-02"),
    coverImageUrl: "/images/icons/clash-of-clans.jpg",
    isPopular: true,
    platforms: [ID.platformMobile],
    description:
      "Bangun desa, latih pasukan, terus nyerang desa orang buat ngerampok gold sama elixir. Yang bikin lama itu nunggu upgrade bangunannya, bisa berhari-hari.",
  },
  {
    id: ID.gameFrLegends,
    slug: "fr-legends",
    title: "FR Legends",
    genre: "Racing",
    developer: "Feng Li",
    publisher: "Feng Li",
    releaseDate: new Date("2018-07-26"),
    coverImageUrl: "/images/icons/fr-legends.jpg",
    isPopular: false,
    platforms: [ID.platformMobile],
    description:
      "Game drift di HP yang kontrolnya enak. Mobilnya bisa dimodif, ganti velg, ceperin, atur camber. Enaknya bisa main offline, jadi buat latihan drift doang juga seru.",
  },
  {
    id: ID.gameClashRoyale,
    slug: "clash-royale",
    title: "Clash Royale",
    genre: "Strategy",
    developer: "Supercell",
    publisher: "Supercell",
    releaseDate: new Date("2016-03-02"),
    coverImageUrl: "/images/icons/clash-royale.jpg",
    isPopular: false,
    platforms: [ID.platformMobile],
    description:
      "Duel 1 lawan 1 pake kartu. Kita nurunin pasukan buat ngancurin tower lawan, tapi elixir-nya terbatas jadi nggak bisa asal spam. Satu match cuma 3 menit.",
  },
  {
    id: ID.gameFreeFire,
    slug: "free-fire",
    title: "Free Fire",
    genre: "Battle Royale",
    developer: "111dots Studio",
    publisher: "Garena",
    releaseDate: new Date("2017-12-04"),
    coverImageUrl: "/images/icons/free-fire.jpg",
    isPopular: true,
    platforms: [ID.platformMobile],
    description:
      "Battle royale yang match-nya cepet, 50 orang turun di satu map, yang terakhir hidup yang menang. Ringan di HP kentang, makanya yang main banyak banget di Indonesia.",
  },
];

const ARTICLES = [
  {
    id: ID.article1,
    title: "Jadwal Turnamen Esports Nasional Kuartal Pertama 2027",
    slug: "jadwal-turnamen-esports-nasional-kuartal-pertama-2027",
    category: "NEWS" as const,
    gameId: ID.gameMlbb,
    thumbnailUrl: "/images/berita/poster-jadwal-turnamen-esports.jpeg",
    excerpt:
      "Rangkaian turnamen esports nasional kuartal pertama 2027 telah diumumkan. Berikut daftar tanggal dan kota penyelenggaraannya.",
    content:
      "Penyelenggara esports nasional merilis kalender turnamen untuk kuartal pertama 2027. Turnamen akan digelar di lima kota dengan format kualifikasi terbuka sebelum babak utama.\n\nPendaftaran peserta dilakukan langsung melalui tautan resmi masing-masing penyelenggara, bukan melalui PLAYORA. Informasi pada halaman ini disusun sebagai direktori agar penggemar dapat memantau jadwal.",
  },
  {
    id: ID.article2,
    title: "Pembaruan Musim Baru Mobile Legends: Apa yang Berubah?",
    slug: "pembaruan-musim-baru-mobile-legends",
    category: "UPDATE" as const,
    gameId: ID.gameMlbb,
    thumbnailUrl: "/images/berita/poster-pembaruan-mobile-legends.jpeg",
    excerpt:
      "Penyesuaian keseimbangan hero, perubahan item, dan penyesuaian peta menjadi sorotan pada pembaruan musim terbaru.",
    content:
      "Pembaruan musim terbaru membawa sejumlah penyesuaian keseimbangan. Beberapa hero mendapat pengurangan damage awal, sementara item bertahan mengalami penyesuaian harga.\n\nPemain disarankan meninjau ulang susunan item dan rotasi awal permainan. Perubahan ini berlaku bertahap pada server regional.",
  },
  {
    id: ID.article3,
    title: "Lima Tips Meningkatkan Akurasi Aim di Valorant",
    slug: "lima-tips-meningkatkan-akurasi-aim-valorant",
    category: "TIPS" as const,
    gameId: ID.gameValorant,
    thumbnailUrl: "/images/panduan/panduan-tips-aim-valorant.jpeg",
    excerpt:
      "Latihan rutin, pengaturan sensitivitas, dan disiplin crosshair placement memberi dampak paling besar pada akurasi.",
    content:
      "Akurasi aim dibangun dari kebiasaan, bukan bakat semata. Mulailah dengan menetapkan sensitivitas yang konsisten dan tidak diubah-ubah setiap sesi.\n\nLatihan singkat namun rutin lebih efektif daripada sesi panjang yang jarang. Fokuskan latihan pada crosshair placement dan kontrol recoil jarak dekat.",
  },
  {
    id: ID.article4,
    title: "Panduan Memulai Genshin Impact untuk Pemain Baru",
    slug: "panduan-memulai-genshin-impact",
    category: "TUTORIAL" as const,
    gameId: ID.gameGenshin,
    thumbnailUrl: "/images/panduan/panduan-memulai-genshin-impact.jpeg",
    excerpt:
      "Urutan eksplorasi, pengelolaan resin, dan prioritas peningkatan karakter untuk pemain yang baru memulai.",
    content:
      "Pemain baru sebaiknya menyelesaikan rangkaian misi pembuka sebelum melakukan eksplorasi bebas. Hal ini membuka sistem utama seperti peningkatan karakter dan domain.\n\nResin sebaiknya digunakan secara rutin, bukan ditumpuk hingga penuh. Prioritaskan peningkatan satu tim inti sebelum menyebar sumber daya ke banyak karakter.",
  },
  {
    id: ID.article5,
    title: "Analisis Meta Turnamen Elden Ring Komunitas",
    slug: "analisis-meta-turnamen-elden-ring-komunitas",
    category: "ESPORTS" as const,
    gameId: ID.gameElden,
    thumbnailUrl: "/images/berita/poster-analisis-elden-ring.jpeg",
    excerpt:
      "Susunan build yang paling sering muncul pada turnamen komunitas dan alasan di balik popularitasnya.",
    content:
      "Turnamen komunitas Elden Ring menampilkan variasi build yang cukup luas. Meskipun demikian, beberapa susunan statistik mendominasi babak akhir.\n\nFaktor penentu bukan hanya statistik, tetapi juga penguasaan timing dan pengelolaan stamina. Analisis ini disusun dari rekaman pertandingan yang dipublikasikan penyelenggara.",
  },
  {
    id: ID.article6,
    title: "Komunitas Lokal Gelar Turnamen Amal untuk Pendidikan",
    slug: "komunitas-lokal-gelar-turnamen-amal-pendidikan",
    category: "NEWS" as const,
    gameId: "__FC__",
    thumbnailUrl: "/images/berita/poster-turnamen-amal-pendidikan.jpeg",
    excerpt:
      "Turnamen amal komunitas berhasil mengumpulkan dana untuk program beasiswa pendidikan.",
    content:
      "Sejumlah komunitas gamer lokal menggelar turnamen amal dengan format hiburan. Seluruh hasil donasi disalurkan ke program beasiswa.\n\nKegiatan ini menunjukkan peran komunitas dalam membangun sisi positif ekosistem gaming Indonesia.",
  },
    {
    id: ID.article7,
    title: "Counter-Strike 2 Perkenalkan Sistem Premier dan Peta yang Diperbarui",
    slug: "counter-strike-2-sistem-premier",
    category: "NEWS" as const,
    gameId: ID.gameCs2,
    thumbnailUrl: "/images/icons/counter-strike-2.jpg",
    excerpt:
      "Mode Premier menjadi wajah kompetitif baru Counter-Strike 2 dengan peringkat berbasis rating dan veto peta.",
    content:
      "Counter-Strike 2 membawa mode Premier sebagai jalur kompetitif utama. Pemain melakukan veto peta sebelum pertandingan dan mendapat rating yang terlihat oleh semua orang.\n\nSelain itu, sejumlah peta klasik diperbarui pencahayaan dan teksturnya dengan mesin Source 2. Perubahan ini membuat sudut pandang lebih bersih tanpa mengubah tata letak yang sudah dikenal pemain.",
  },
  {
    id: ID.article8,
    title: "Dota 2 Terus Hidup: Komunitas dan Turnamen yang Tidak Pernah Sepi",
    slug: "dota-2-komunitas-dan-turnamen",
    category: "NEWS" as const,
    gameId: ID.gameDota,
    thumbnailUrl: "/images/icons/dota-2.jpg",
    excerpt:
      "Lebih dari satu dekade sejak rilis, Dota 2 tetap ramai berkat pembaruan hero, item, dan kalender turnamen yang padat.",
    content:
      "Dota 2 membuktikan game MOBA bisa bertahan lama jika terus diperbarui. Setiap pembaruan besar mengubah keseimbangan hero dan item sehingga meta tidak pernah membeku.\n\nDi sisi kompetitif, turnamen komunitas hingga ajang internasional membuat penonton selalu punya tontonan. Bagi pemain baru, menonton pertandingan profesional adalah cara cepat memahami rotasi dan peran tiap posisi.",
  },
  {
    id: ID.article9,
    title: "Apex Legends Rayakan Musim Baru dengan Legend dan Peta yang Berubah",
    slug: "apex-legends-musim-baru",
    category: "NEWS" as const,
    gameId: ID.gameApex,
    thumbnailUrl: "/images/icons/apex-legends.jpg",
    excerpt:
      "Musim baru Apex Legends biasanya membawa Legend baru, perubahan peta, dan penyesuaian senjata yang menggeser meta.",
    content:
      "Setiap musim baru Apex Legends selalu ditunggu karena mengubah cara bermain. Legend baru memperkenalkan kemampuan yang memaksa pemain menyusun ulang komposisi regu.\n\nPerubahan peta juga membuat titik pendaratan favorit bergeser. Pemain disarankan mencoba mode santai terlebih dahulu untuk menghafal area baru sebelum masuk ke peringkat.",
  },
  {
    id: ID.article10,
    title: "Panduan Memulai GTA V dan GTA Online untuk Pemain Baru",
    slug: "panduan-memulai-gta-v-gta-online",
    category: "TUTORIAL" as const,
    gameId: ID.gameGta,
    thumbnailUrl: "/images/icons/grand-theft-auto-v.jpg",
    excerpt:
      "Selesaikan mode cerita secukupnya, pahami peta Los Santos, lalu bangun penghasilan pertama di GTA Online dengan aman.",
    content:
      "Pemain baru GTA V sebaiknya memainkan mode cerita terlebih dahulu. Selain mengenalkan tiga protagonis, mode ini mengajarkan mengemudi, menembak, dan membaca peta Los Santos.\n\nSaat masuk GTA Online, prioritaskan misi kontak dan balapan untuk mengumpulkan modal. Hindari membeli kendaraan mahal di awal, simpan uang untuk properti atau bisnis yang menghasilkan pemasukan rutin.",
  },
  {
    id: ID.article11,
    title: "Tips Bertahan Hidup Lebih Lama di PUBG: Battlegrounds",
    slug: "tips-bertahan-hidup-pubg-battlegrounds",
    category: "TIPS" as const,
    gameId: ID.gamePubg,
    thumbnailUrl: "/images/icons/pubg-battlegrounds.jpg",
    excerpt:
      "Pilih titik pendaratan dengan bijak, dengarkan suara langkah, dan selalu bergerak mengikuti zona sejak awal.",
    content:
      "Kesalahan pemula PUBG yang paling sering adalah mendarat di kota paling ramai tanpa rencana. Pilih area dengan bangunan cukup, ambil senjata dan helm, lalu segera tentukan arah rotasi.\n\nSuara adalah informasi. Langkah kaki, kendaraan, dan arah tembakan memberi tahu posisi musuh sebelum terlihat. Bergeraklah mengikuti zona lebih awal agar tidak terjebak berlari di ruang terbuka.",
  },
  {
    id: ID.article12,
    title: "Panduan Build Awal Cyberpunk 2077: Pilih Gaya Bermainmu",
    slug: "panduan-build-awal-cyberpunk-2077",
    category: "TUTORIAL" as const,
    gameId: ID.gameCyberpunk,
    thumbnailUrl: "/images/icons/cyberpunk-2077.jpg",
    excerpt:
      "Tentukan sejak awal mau jadi netrunner, samurai katana, atau penembak jarak jauh agar poin atribut tidak terbuang.",
    content:
      "Cyberpunk 2077 memberi kebebasan besar, tetapi poin atribut terbatas. Tentukan gaya bermain sejak awal, misalnya Intelligence untuk netrunner yang meretas musuh dari jauh, atau Reflexes untuk katana dan senjata otomatis.\n\nFokuskan perk pada satu gaya terlebih dahulu, lalu lengkapi dengan cyberware yang mendukungnya. Menyebar poin ke semua atribut membuat karakter terasa lemah di pertengahan permainan.",
  },
    {
    id: ID.article13,
    title: "Gran Turismo 4: Simulator Balap yang Mengajari Kita Mengemudi",
    slug: "gran-turismo-4-simulator-balap",
    category: "NEWS" as const,
    gameId: ID.gameGranTurismo4,
    thumbnailUrl: "/images/icons/gran-turismo-4.jpg",
    excerpt:
      "Ratusan mobil, sirkuit dunia nyata, dan sistem lisensi yang memaksa pemain belajar teknik mengemudi sebelum balapan sungguhan.",
    content:
      "Gran Turismo 4 adalah puncak seri Gran Turismo di PlayStation 2. Jumlah mobilnya mencapai ratusan, dari mobil kota biasa sampai mobil balap Le Mans, dan semuanya bisa dikoleksi lewat mode karier yang panjang.\n\nYang membuatnya berbeda adalah sistem lisensinya. Pemain tidak bisa langsung ikut balapan besar, harus lulus ujian pengereman, menikung, dan menyalip terlebih dahulu. Hasilnya, game ini terasa seperti sekolah mengemudi yang menyenangkan.",
  },
  {
    id: ID.article14,
    title: "Rengou vs Z.A.F.T. II Plus: Duel Mobile Suit 2 Lawan 2 Paling Seru di PS2",
    slug: "rengou-vs-zaft-ii-plus-duel-mobile-suit",
    category: "NEWS" as const,
    gameId: ID.gameMobileSuitGundamSeedDestinyRengouVsZaftIIPlus,
    thumbnailUrl: "/images/icons/mobile-suit-gundam-seed-destiny-rengou-vs-zaft-ii-plus.jpg",
    excerpt:
      "Adaptasi arcade Gundam SEED Destiny untuk PlayStation 2 dengan mode P.L.U.S. dan daftar mobile suit yang sangat banyak.",
    content:
      "Rengou vs Z.A.F.T. II Plus membawa pertarungan arena 2 lawan 2 dari mesin arcade ke PlayStation 2. Setiap tim berbagi satu batang nyawa, jadi memilih mobile suit mahal berarti risiko lebih besar saat hancur.\n\nVersi Plus menambah mode P.L.U.S. yang mengikuti cerita SEED Destiny dari sudut pandang Shinn Asuka, plus unit ekstra yang tidak ada di versi arcade. Buat penggemar Gundam, ini salah satu game wajib di konsol tersebut.",
  },
  {
    id: ID.article15,
    title: "Metal Gear Solid 3: Bertahan Hidup di Hutan Perang Dingin",
    slug: "metal-gear-solid-3-bertahan-hidup-di-hutan",
    category: "TUTORIAL" as const,
    gameId: ID.gameMetalGearSolid3SnakeEater,
    thumbnailUrl: "/images/icons/metal-gear-solid-3-snake-eater.jpg",
    excerpt:
      "Kamuflase, berburu makanan, dan mengobati luka sendiri. Panduan dasar bertahan hidup sebagai Naked Snake.",
    content:
      "Berbeda dari seri sebelumnya yang berlatar fasilitas modern, Metal Gear Solid 3 melempar pemain ke hutan tahun 1964. Radar canggih diganti insting: perhatikan pola patroli musuh dan sesuaikan corak kamuflase dengan lingkungan.\n\nStamina menurun seiring waktu, jadi berburu ular, burung, atau jamur adalah bagian dari permainan. Luka seperti patah tulang dan luka tembak juga harus diobati manual lewat menu cure. Semakin rajin merawat Snake, semakin mudah misi berikutnya.",
  },
  {
    id: ID.article16,
    title: "Initial D Special Stage: Menuruni Akina Tanpa Rem",
    slug: "initial-d-special-stage-menuruni-akina",
    category: "NEWS" as const,
    gameId: ID.gameInitialDSpecialStage,
    thumbnailUrl: "/images/icons/initial-d-special-stage.jpg",
    excerpt:
      "Duel satu lawan satu di jalur pegunungan Jepang, lengkap dengan mode cerita mengikuti perjalanan Takumi Fujiwara.",
    content:
      "Initial D Special Stage adalah adaptasi PlayStation 2 dari game arcade Initial D Arcade Stage. Formatnya duel satu lawan satu menuruni atau menanjaki gunung, dan yang tertinggal terlalu jauh langsung kalah.\n\nMode ceritanya mengikuti manga dan anime, lengkap dengan panel komik dan suara pengisi asli. Menghafal tikungan Akina, Myogi, dan Usui adalah kunci, karena satu kesalahan di tikungan tajam sulit ditebus.",
  },
  {
    id: ID.article17,
    title: "San Andreas: Tiga Kota, Satu Negara Bagian, Sejuta Kenangan",
    slug: "san-andreas-tiga-kota-satu-negara-bagian",
    category: "NEWS" as const,
    gameId: ID.gameGrandTheftAutoSanAndreas,
    thumbnailUrl: "/images/icons/grand-theft-auto-san-andreas.jpg",
    excerpt:
      "Los Santos, San Fierro, dan Las Venturas dalam satu peta. Alasan San Andreas masih dibicarakan sampai sekarang.",
    content:
      "Grand Theft Auto: San Andreas memperluas dunia terbuka ke skala yang belum pernah ada di PlayStation 2. Tiga kota besar dihubungkan pedesaan, gurun, dan pegunungan, semuanya bisa dijelajahi sejak awal dengan sedikit usaha.\n\nDi luar misi utama Carl Johnson, pemain bisa berlatih di gym, memodifikasi mobil, belajar terbang, sampai menguasai wilayah geng. Kebebasan sebesar itu yang membuat San Andreas jadi patokan game dunia terbuka selama bertahun-tahun.",
  },
  {
    id: ID.article18,
    title: "Tips Naik Blacklist di Need for Speed: Most Wanted",
    slug: "tips-naik-blacklist-most-wanted",
    category: "TIPS" as const,
    gameId: ID.gameNeedForSpeedMostWantedBlackEdition,
    thumbnailUrl: "/images/icons/need-for-speed-most-wanted-black-edition.jpg",
    excerpt:
      "Kumpulkan bounty, selesaikan milestone kejar-kejaran polisi, dan jangan habiskan uang untuk mobil yang salah.",
    content:
      "Untuk menantang pembalap Blacklist berikutnya di Most Wanted, menang balapan saja tidak cukup. Pemain juga harus menyelesaikan milestone dan mengumpulkan bounty dari kejar-kejaran dengan polisi.\n\nTriknya, selesaikan milestone saat heat level masih rendah agar lebih aman, lalu naikkan bounty di area dengan banyak titik persembunyian. Soal mobil, fokuskan uang ke satu mobil utama dan upgrade performanya, jangan ganti-ganti mobil setiap naik peringkat. Edisi Black memberi mobil eksklusif tambahan yang bisa jadi modal awal yang bagus.",
  },
    {
    id: ID.article19,
    title: "TheoTown: Membangun Kota Impian dari Layar HP",
    slug: "theotown-membangun-kota-impian",
    category: "NEWS" as const,
    gameId: ID.gameTheoTown,
    thumbnailUrl: "/images/icons/theotown.jpg",
    excerpt:
      "Game bangun kota di HP dengan detail yang mengejutkan, dari listrik, air, sampai pajak dan kemacetan.",
    content:
      "TheoTown membuktikan game bangun kota tidak harus dimainkan di PC. Pemain mengatur zona perumahan, industri, jalan, listrik, dan air dalam satu peta yang terus berkembang.\n\nTantangannya muncul saat kota membesar. Kemacetan, polusi, dan anggaran yang tekor harus diatasi bersamaan. Ditambah dukungan plugin dari komunitas, pilihan bangunannya hampir tidak ada habisnya.",
  },
  {
    id: ID.article20,
    title: "Panduan Awal Citampi Stories: Kerja, Nabung, Bayar Utang",
    slug: "panduan-awal-citampi-stories",
    category: "TUTORIAL" as const,
    gameId: ID.gameCitampiStories,
    thumbnailUrl: "/images/icons/citampi-stories.jpg",
    excerpt:
      "Baru merantau ke Citampi? Ini urutan kerja dan pengeluaran yang bikin utang orang tua cepat lunas.",
    content:
      "Di awal Citampi Stories, fokuslah pada pekerjaan yang bayarannya paling stabil dan jangan boros membeli barang yang belum perlu. Kumpulkan uang untuk membayar cicilan utang terlebih dahulu, karena itu tujuan utama ceritanya.\n\nSisihkan juga waktu untuk berkenalan dengan warga. Hubungan baik membuka pekerjaan dan cerita baru, dan beberapa warga bisa menjadi pasangan. Tidur cukup juga penting, badan yang lelah membuat pekerjaan jadi tidak maksimal.",
  },
  {
    id: ID.article21,
    title: "Clash of Clans Bertahan Lebih dari Satu Dekade, Ini Rahasianya",
    slug: "clash-of-clans-bertahan-satu-dekade",
    category: "NEWS" as const,
    gameId: ID.gameClashOfClans,
    thumbnailUrl: "/images/icons/clash-of-clans.jpg",
    excerpt:
      "Dirilis tahun 2012 dan masih ramai sampai sekarang. Pembaruan Town Hall dan perang klan jadi kunci umur panjangnya.",
    content:
      "Clash of Clans adalah salah satu game mobile paling awet. Formula membangun desa lalu menyerang desa pemain lain ternyata cukup sederhana untuk dipahami, tetapi cukup dalam untuk ditekuni bertahun-tahun.\n\nSupercell menjaga pemain lama dengan Town Hall baru, pasukan baru, dan mode perang klan. Pemain yang berhenti bertahun-tahun pun biasanya kembali karena desanya masih menunggu untuk dilanjutkan.",
  },
  {
    id: ID.article22,
    title: "Tips Drift Pemula di FR Legends: Atur Mobil Dulu, Baru Gas",
    slug: "tips-drift-pemula-fr-legends",
    category: "TIPS" as const,
    gameId: ID.gameFrLegends,
    thumbnailUrl: "/images/icons/fr-legends.jpg",
    excerpt:
      "Mobil susah dikendalikan saat drift? Masalahnya sering bukan di tangan, tapi di setelan camber dan suspensi.",
    content:
      "Kesalahan pemula FR Legends adalah langsung menambah tenaga mesin. Mobil jadi kencang, tetapi sulit ditahan saat miring. Lebih baik mulai dari ban, suspensi, dan sudut kemudi agar mobil mau berbelok lebih dalam.\n\nLatih drift di area luas dengan kecepatan sedang. Masuk tikungan, rem sebentar untuk memindahkan bobot ke depan, lalu gas sambil melawan setir. Kalau sudah stabil, baru naikkan tenaga sedikit demi sedikit.",
  },
  {
    id: ID.article23,
    title: "Clash Royale: Pertandingan Tiga Menit yang Bikin Ketagihan",
    slug: "clash-royale-pertandingan-tiga-menit",
    category: "NEWS" as const,
    gameId: ID.gameClashRoyale,
    thumbnailUrl: "/images/icons/clash-royale.jpg",
    excerpt:
      "Delapan kartu, tiga tower, satu batang elixir. Kesederhanaan itulah yang membuat Clash Royale sulit berhenti dimainkan.",
    content:
      "Clash Royale mengambil pasukan dari dunia Clash of Clans lalu mengubahnya jadi duel kartu satu lawan satu. Setiap pemain membawa delapan kartu dan harus menghancurkan tower lawan sebelum waktu habis.\n\nKarena elixir terbatas, setiap kartu yang dikeluarkan adalah keputusan. Mengeluarkan pasukan mahal di awal bisa membuat pertahanan kosong saat lawan menyerang balik. Pertandingan yang cuma tiga menit membuat pemain selalu merasa sempat untuk satu pertandingan lagi.",
  },
  {
    id: ID.article24,
    title: "Panduan Booyah Free Fire: Turun di Tempat yang Benar",
    slug: "panduan-booyah-free-fire",
    category: "TUTORIAL" as const,
    gameId: ID.gameFreeFire,
    thumbnailUrl: "/images/icons/free-fire.jpg",
    excerpt:
      "Booyah sering ditentukan sejak parasut dibuka. Ini cara memilih titik turun dan rotasi mengikuti zona.",
    content:
      "Pemula Free Fire sering turun di tempat paling ramai demi loot bagus, lalu gugur sebelum sempat memakai senjatanya. Pilih bangunan di pinggir area ramai, ambil senjata dan vest secepatnya, baru bergerak masuk.\n\nPerhatikan arah zona sejak awal dan jangan menunggu sampai zona menyusut untuk berlari. Pemain yang tiba lebih dulu bisa mengambil posisi tinggi dan menunggu lawan yang datang terburu-buru. Di lingkaran terakhir, sabar biasanya menang melawan nekat.",
  },
];

async function main() {
  console.log("Mulai seeding PLAYORA...");

  const kataSandi = await bcrypt.hash(PASSWORD_CONTOH, SALT_ROUNDS);

  // ---------------------------------------------------------------- pengguna
  const pengguna = [
    {
      id: ID.admin,
      name: "Administrator PLAYORA",
      username: "admin",
      email: "admin@playora.id",
      role: "ADMIN" as const,
      bio: "Akun administrator platform.",
    },
    {
      id: ID.userTika,
      name: "Tika Isnaeni",
      username: "tika",
      email: "tika@playora.id",
      role: "USER" as const,
      bio: "Penggemar MOBA dan penggemar turnamen lokal.",
    },
    {
      id: ID.userArman,
      name: "Arman Maulana",
      username: "arman",
      email: "arman@playora.id",
      role: "USER" as const,
      bio: "Pengelola komunitas turnamen Valorant.",
    },
    {
      id: ID.userSyah,
      name: "Syah Rizky",
      username: "syah",
      email: "syah@playora.id",
      role: "USER" as const,
      bio: "Pemain kasual yang suka game dunia terbuka.",
    },
  ];

  for (const u of pengguna) {
    const dataPengguna = { ...u, passwordHash: kataSandi };
    await prisma.user.upsert({
      where: { id: u.id },
      update: dataPengguna,
      create: dataPengguna,
    });
  }
  console.log(`  users            : ${pengguna.length}`);

  // --------------------------------------------------------------- platform
  for (const p of PLATFORMS) {
    await prisma.platform.upsert({
      where: { id: p.id },
      update: { name: p.name },
      create: p,
    });
  }
  console.log(`  platforms        : ${PLATFORMS.length}`);

  // ------------------------------------------------------------------ games
  for (const { platforms, ...game } of GAMES) {
    const dataGame = { ...game, status: "PUBLISHED" as const };
    await prisma.game.upsert({
      where: { id: game.id },
      update: dataGame,
      create: dataGame,
    });

    for (const platformId of platforms) {
      await prisma.gamePlatform.upsert({
        where: { gameId_platformId: { gameId: game.id, platformId } },
        update: { gameId: game.id, platformId },
        create: { gameId: game.id, platformId },
      });
    }
  }
  console.log(`  games            : ${GAMES.length}`);

  // --------------------------------------------------------------- articles
  let jumlahArtikel = 0;
  for (const [indeks, artikel] of ARTICLES.entries()) {
    const gameId = artikel.gameId === "__FC__" ? ID.gameFc : artikel.gameId;
    const dataArtikel = {
      title: artikel.title,
      slug: artikel.slug,
      excerpt: artikel.excerpt,
      content: artikel.content,
      category: artikel.category,
      thumbnailUrl: artikel.thumbnailUrl ?? null,
      status: "PUBLISHED" as const,
      publishedAt: new Date(Date.UTC(2026, 9, 10 + indeks, 9)),
      authorId: ID.admin,
      gameId,
    };
    await prisma.article.upsert({
      where: { id: artikel.id },
      update: dataArtikel,
      create: { id: artikel.id, ...dataArtikel },
    });
    jumlahArtikel++;
  }
  console.log(`  articles         : ${jumlahArtikel}`);

  // --------------------------------------------------- pengajuan turnamen
  // 1) Masih menunggu validasi admin
  const dataPending = {
    submittedBy: ID.userTika,
    gameId: ID.gameMlbb,
    title: "Turnamen Kampus Mobile Legends 2027",
    organizerName: "Himpunan Mahasiswa Teknik Informatika",
    description:
      "Turnamen antarprogram studi dengan format grup dilanjutkan sistem gugur. Terbuka untuk mahasiswa aktif.",
    registrationUrl: "https://contoh.playora.id/daftar/turnamen-kampus",
    contact: "turnamen@contoh.ac.id",
    startDate: new Date("2027-02-10"),
    endDate: new Date("2027-02-14"),
    registrationDeadline: new Date("2027-02-05"),
    format: "5v5, grup + gugur",
    teamCount: 32,
    registrationMethod: "Online",
    prizePool: "Rp5.000.000",
    requirements: "Mahasiswa aktif, satu tim maksimal 6 orang.",
    status: "PENDING" as const,
  };
  await prisma.tournamentSubmission.upsert({
    where: { id: ID.submissionPending },
    update: dataPending,
    create: { id: ID.submissionPending, ...dataPending },
  });

  // 2) Sudah disetujui admin dan dipublikasikan
  const dataDisetujui = {
    submittedBy: ID.userArman,
    gameId: ID.gameValorant,
    title: "Playora Community Cup Valorant Seri 1",
    organizerName: "Komunitas Valorant Indonesia",
    description:
      "Turnamen daring terbuka untuk tim amatir. Babak kualifikasi dilaksanakan secara daring, babak utama digelar luring.",
    registrationUrl: "https://contoh.playora.id/daftar/community-cup-1",
    contact: "komunitas@contoh.id",
    startDate: new Date("2026-12-05"),
    endDate: new Date("2026-12-07"),
    registrationDeadline: new Date("2026-11-28"),
    format: "5v5, single elimination",
    teamCount: 16,
    registrationMethod: "Online",
    prizePool: "Rp10.000.000",
    requirements: "Tim amatir, tidak ada pemain profesional terdaftar.",
    status: "APPROVED" as const,
    reviewedBy: ID.admin,
    reviewedAt: new Date("2026-11-01T10:00:00Z"),
    adminNote: "Informasi lengkap dan tautan pendaftaran dapat diverifikasi.",
  };
  await prisma.tournamentSubmission.upsert({
    where: { id: ID.submissionApproved },
    update: dataDisetujui,
    create: { id: ID.submissionApproved, ...dataDisetujui },
  });

  const dataBeritaAcara = {
    submissionId: ID.submissionApproved,
    adminId: ID.admin,
    decision: "APPROVED" as const,
    note: "Informasi lengkap dan tautan pendaftaran dapat diverifikasi.",
  };
  await prisma.tournamentReview.upsert({
    where: { id: ID.reviewApproved },
    update: dataBeritaAcara,
    create: { id: ID.reviewApproved, ...dataBeritaAcara },
  });

  // ------------------------------------------------------------- turnamen
  const dataTurnamen = {
    submissionId: ID.submissionApproved,
    gameId: ID.gameValorant,
    managerId: ID.userArman,
    title: "Playora Community Cup Valorant Seri 1",
    slug: "playora-community-cup-valorant-seri-1",
    organizerName: "Komunitas Valorant Indonesia",
    description:
      "Turnamen daring terbuka untuk tim amatir. Babak kualifikasi dilaksanakan secara daring, babak utama digelar luring.",
    registrationUrl: "https://contoh.playora.id/daftar/community-cup-1",
    contact: "komunitas@contoh.id",
    startDate: new Date("2026-12-05"),
    endDate: new Date("2026-12-07"),
    registrationDeadline: new Date("2026-11-28"),
    format: "5v5, single elimination",
    teamCount: 16,
    registrationMethod: "Online",
    prizePool: "Rp10.000.000",
    requirements: "Tim amatir, tidak ada pemain profesional terdaftar.",
    isPublished: true,
    publishedAt: new Date("2026-11-01T10:05:00Z"),
    publishedBy: ID.admin,
  };
  await prisma.tournament.upsert({
    where: { id: ID.tournamentPublished },
    update: dataTurnamen,
    create: { id: ID.tournamentPublished, ...dataTurnamen },
  });

  const hasil = [
    { id: ID.result1, reviewId: ID.resultReview1, position: 1, teamOrPlayer: "Garuda Prime", note: "Juara 1" },
    { id: ID.result2, reviewId: ID.resultReview2, position: 2, teamOrPlayer: "Nusantara Five", note: "Juara 2" },
    { id: ID.result3, reviewId: ID.resultReview3, position: 3, teamOrPlayer: "Rimba Esport", note: "Juara 3" },
  ];

  for (const h of hasil) {
    const dataHasil = {
      tournamentId: ID.tournamentPublished,
      position: h.position,
      teamOrPlayer: h.teamOrPlayer,
      note: h.note,
      updatedBy: ID.userArman,
      submittedBy: ID.userArman,
      status: "APPROVED" as const,
      reviewedBy: ID.admin,
      reviewedAt: new Date("2026-11-02T09:00:00Z"),
      adminNote: "Hasil sesuai laporan penyelenggara.",
    };

    await prisma.tournamentResult.upsert({
      where: { id: h.id },
      update: dataHasil,
      create: { id: h.id, ...dataHasil },
    });

    await prisma.tournamentResultReview.upsert({
      where: { id: h.reviewId },
      update: {
        resultId: h.id,
        actorId: ID.admin,
        action: "APPROVED",
        note: "Hasil sesuai laporan penyelenggara.",
      },
      create: {
        id: h.reviewId,
        resultId: h.id,
        actorId: ID.admin,
        action: "APPROVED",
        note: "Hasil sesuai laporan penyelenggara.",
      },
    });
  }
  console.log(`  turnamen         : 1 terpublikasi, 1 menunggu, 1 berita acara`);

  // ------------------------------------------------------- favorit & simpan
  await prisma.userGame.upsert({
    where: { id: ID.favorite1 },
    update: { userId: ID.userTika, gameId: ID.gameMlbb },
    create: { id: ID.favorite1, userId: ID.userTika, gameId: ID.gameMlbb },
  });
  await prisma.userGame.upsert({
    where: { id: ID.favorite2 },
    update: { userId: ID.userTika, gameId: ID.gameGenshin },
    create: { id: ID.favorite2, userId: ID.userTika, gameId: ID.gameGenshin },
  });
  await prisma.bookmark.upsert({
    where: { id: ID.bookmark1 },
    update: { userId: ID.userTika, articleId: ID.article1 },
    create: { id: ID.bookmark1, userId: ID.userTika, articleId: ID.article1 },
  });

  // ------------------------------------------------------------ notifikasi
  await prisma.notification.upsert({
    where: { id: ID.notification1 },
    update: {
      userId: ID.userArman,
      type: "SUBMISSION_APPROVED",
      title: "Pengajuan turnamen disetujui",
      message:
        "Pengajuan \"Playora Community Cup Valorant Seri 1\" telah disetujui dan dipublikasikan.",
      referenceId: ID.submissionApproved,
      isRead: false,
    },
    create: {
      id: ID.notification1,
      userId: ID.userArman,
      type: "SUBMISSION_APPROVED",
      title: "Pengajuan turnamen disetujui",
      message:
        "Pengajuan \"Playora Community Cup Valorant Seri 1\" telah disetujui dan dipublikasikan.",
      referenceId: ID.submissionApproved,
      isRead: false,
    },
  });

  // ------------------------------------------------------------ komunitas
  const postinganKomunitas = [
    {
      id: ID.communityPost1,
      authorId: ID.userArman,
      title: "Rekomendasi game RPG terbaik tahun ini?",
      body: "Menurut kalian, game RPG apa yang paling seru tahun ini? Aku lagi mencari rekomendasi untuk dimainkan bersama teman.",
      category: "REKOMENDASI" as const,
      imageUrl: null,
    },
    {
      id: ID.communityPost2,
      authorId: ID.userTika,
      title: "Tips persiapan turnamen untuk tim pemula",
      body: "Bagikan strategi latihan, pembagian peran, dan cara komunikasi tim yang efektif sebelum mengikuti turnamen pertama.",
      category: "TIPS" as const,
      imageUrl: null,
    },
    {
      id: ID.communityPost3,
      authorId: ID.userSyah,
      title: "Cari teman mabar Valorant akhir pekan",
      body: "Ada yang ingin bermain Valorant akhir pekan ini? Tinggalkan rank dan jam bermain kalian di komentar.",
      category: "DISKUSI" as const,
      imageUrl: null,
    },
  ];

  for (const post of postinganKomunitas) {
    await prisma.communityPost.upsert({
      where: { id: post.id },
      update: post,
      create: post,
    });
  }

  const komentarKomunitas = [
    {
      id: ID.communityComment1,
      postId: ID.communityPost1,
      authorId: ID.userTika,
      body: "Aku sedang memainkan Genshin Impact dan masih menikmati eksplorasinya.",
    },
    {
      id: ID.communityComment2,
      postId: ID.communityPost2,
      authorId: ID.userArman,
      body: "Latihan komunikasi singkat sebelum pertandingan sangat membantu tim kami.",
    },
  ];

  for (const komentar of komentarKomunitas) {
    await prisma.communityComment.upsert({
      where: { id: komentar.id },
      update: komentar,
      create: komentar,
    });
  }

  await prisma.communityPostLike.upsert({
    where: { postId_userId: { postId: ID.communityPost1, userId: ID.userTika } },
    update: {},
    create: { postId: ID.communityPost1, userId: ID.userTika },
  });

  await prisma.communityPostLike.upsert({
    where: { postId_userId: { postId: ID.communityPost2, userId: ID.userArman } },
    update: {},
    create: { postId: ID.communityPost2, userId: ID.userArman },
  });

  // ------------------------------------------------------------ ruang Discord
  const ruangDiscord = [
    {
      id: ID.discordRoom1,
      submittedBy: ID.userArman,
      name: "Valorant Indonesia Mabar",
      inviteUrl: "https://discord.gg/playora-valorant",
      description:
        "Server Discord untuk mencari tim Valorant, latihan scrim, dan berdiskusi strategi map. Aktif setiap malam.",
      gameId: ID.gameValorant,
      memberCount: 1250,
      status: "APPROVED" as const,
      reviewedBy: ID.admin,
      reviewedAt: new Date("2026-11-01T10:00:00Z"),
    },
    {
      id: ID.discordRoom2,
      submittedBy: ID.userTika,
      name: "MLBB Komunitas Nusantara",
      inviteUrl: "https://discord.gg/playora-mlbb",
      description:
        "Tempat berkumpul pemain Mobile Legends: cari duo, bahas meta terbaru, dan ikut turnamen komunitas mingguan.",
      gameId: ID.gameMlbb,
      memberCount: 860,
      status: "APPROVED" as const,
      reviewedBy: ID.admin,
      reviewedAt: new Date("2026-11-02T09:30:00Z"),
    },
    {
      id: ID.discordRoom3,
      submittedBy: ID.userSyah,
      name: "Genshin Teyvat Santai",
      inviteUrl: "https://discord.gg/playora-genshin",
      description:
        "Ruang santai pembahas Genshin Impact: bantuan boss, showcase build, dan diskusi pembaruan versi.",
      gameId: ID.gameGenshin,
      memberCount: 320,
      status: "PENDING" as const,
      reviewedBy: null,
      reviewedAt: null,
    },
  ];

  for (const ruang of ruangDiscord) {
    await prisma.discordRoom.upsert({
      where: { id: ruang.id },
      update: ruang,
      create: ruang,
    });
  }

  console.log("\nSeeding selesai.");
  console.log(`Akun contoh  : admin@playora.id / ${PASSWORD_CONTOH}`);
  console.log(`Akun pengguna: tika@playora.id, arman@playora.id, syah@playora.id / ${PASSWORD_CONTOH}`);
}

main()
  .catch((e) => {
    console.error("Seeding gagal:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
