/* ════════════════════════════════════════
   AttendChain — Data: Mahasiswa, Matkul, Dosen
   Kelas 2A Teknik Informatika UHAMKA
════════════════════════════════════════ */

// ── DATA MAHASISWA KELAS 2A ─────────────────────────────────
// Field addr: isi dengan wallet address mahasiswa setelah registrasi
const MAHASISWA_DB = [
  { nim:"2503015002", name:"Muhammad Balldan Muslim",            addr:null, hadir:true  },
  { nim:"2503015006", name:"Vidky Oktavian Ramadan",             addr:null, hadir:true  },
  { nim:"2503015011", name:"Fikri Fadhil Muhamad",               addr:null, hadir:true  },
  { nim:"2503015014", name:"Rizkyana Yusran",                    addr:null, hadir:true  },
  { nim:"2503015017", name:"Muchamad Zein",                      addr:null, hadir:false },
  { nim:"2503015021", name:"Regissya Anfieldasari Fahma Abidin", addr:null, hadir:true  },
  { nim:"2503015025", name:"Ahmad Fauzi Trismawan",              addr:null, hadir:true  },
  { nim:"2503015029", name:"Hadiyan Ali Rizal",                  addr:null, hadir:true  },
  { nim:"2503015032", name:"Jelita Eka Putri Rahmadhani",        addr:null, hadir:false },
  { nim:"2503015035", name:"Hafids Arkan Wahid",                 addr:null, hadir:true  },
  { nim:"2503015039", name:"Abdul Robi Zakaria",                 addr:null, hadir:true  },
  { nim:"2503015042", name:"Arya Prasetya Alamsyah",             addr:null, hadir:true  },
  { nim:"2503015045", name:"Muhammad Arif",                      addr:null, hadir:false },
  { nim:"2503015048", name:"Ahmad Faizal Oktavian",              addr:null, hadir:true  },
  { nim:"2503015052", name:"Agung Prakoso",                      addr:null, hadir:true  },
  { nim:"2503015057", name:"Muhammad Asyadien Daffa",            addr:null, hadir:true  },
  { nim:"2503015060", name:"I Dewa Putu Adhitya",                addr:null, hadir:true  },
  { nim:"2503015063", name:"Muhammad Rafi Maliki",               addr:null, hadir:false },
  { nim:"2503015066", name:"Nayla Nur Rahmah",                   addr:null, hadir:true  },
  { nim:"2503015070", name:"Nabil Ahmad Khahlil Gibran",         addr:null, hadir:true  },
  { nim:"2503015073", name:"Fariz Rizki Aunurrachman",           addr:null, hadir:true  },
  { nim:"2503015077", name:"Muhammad Ridho Alfaatih",            addr:null, hadir:true  },
  { nim:"2503015081", name:"Muhammad Zaidan Zelda",              addr:null, hadir:true  },
  { nim:"2503015084", name:"Varell Jovierlando",                 addr:null, hadir:false },
  { nim:"2503015087", name:"Raflino Octa Ramadhana",             addr:null, hadir:true  },
  { nim:"2503015091", name:"Giffari Zakaria Izzani",             addr:null, hadir:true  },
  { nim:"2503015094", name:"Rivaldo Putra Laksana",              addr:null, hadir:true  },
];

// ── DATA MATA KULIAH ────────────────────────────────────────
// Eligibility dihitung PER MATKUL secara independen
// Syarat: tokenDapat >= ceil(totalPertemuan * syaratPersen / 100)
// Contoh: ceil(16 * 75 / 100) = 12 token minimum
const MATKUL_DB = [
  { kode:"TIF201", nama:"Aljabar Linear",            totalPertemuan:16, syaratPersen:75, initials:"AL" },
  { kode:"TIF202", nama:"Jaringan Komputer",          totalPertemuan:16, syaratPersen:75, initials:"JK" },
  { kode:"TIF203", nama:"Pemrograman (PBO)",          totalPertemuan:16, syaratPersen:75, initials:"PB" },
  { kode:"TIF204", nama:"Basis Data",                 totalPertemuan:16, syaratPersen:75, initials:"BD" },
  { kode:"TIF205", nama:"Komunikasi Data",            totalPertemuan:16, syaratPersen:75, initials:"KD" },
  { kode:"TIF206", nama:"Matematika Diskrit",         totalPertemuan:16, syaratPersen:75, initials:"MD" },
  { kode:"TIF207", nama:"Sistem Operasi",             totalPertemuan:16, syaratPersen:75, initials:"SO" },
  { kode:"TIF208", nama:"Algoritma & Pemrograman",    totalPertemuan:16, syaratPersen:75, initials:"AP" },
  { kode:"MK201",  nama:"Etika Profesi",              totalPertemuan:16, syaratPersen:75, initials:"ET" },
];

// Demo token data (dipakai saat mode demo / belum ada contract)
const DEMO_TOKENS = [10, 11, 9, 11, 8, 10, 9, 11, 8];

// ── DATA DOSEN ──────────────────────────────────────────────
const DOSEN_DB = {
  mugisidi: { name:"Dr. Dan Mugisidi, S.T., M.Si.", role:"Dosen Pembimbing",         initials:"DM" },
  fauzi:    { name:"Dr. Ahmad Fauzi",               role:"Aljabar Linear · TIF201",  initials:"AF" },
  rahayu:   { name:"Dr. Siti Rahayu",               role:"Jaringan Komputer · TIF202",initials:"SR" },
  hartono:  { name:"Prof. Budi Hartono",             role:"PBO · TIF203",             initials:"BH" },
  susanti:  { name:"Dr. Laila Susanti",              role:"Basis Data · TIF204",      initials:"LS" },
  puspita:  { name:"Dr. Dian Puspita",               role:"Komunikasi Data · TIF205", initials:"DP" },
  hidayat:  { name:"Dr. Rahmat Hidayat",             role:"Matematika Diskrit · TIF206",initials:"RH"},
};

// ── HELPER: ELIGIBILITY PER MATKUL ─────────────────────────
// LOGIKA BENAR: setiap matkul dihitung INDEPENDEN, bukan gabungan
function hitungLayak(tokenDapat, totalPertemuan, syaratPersen) {
  const minimum = Math.ceil(totalPertemuan * syaratPersen / 100);
  return {
    layak: tokenDapat >= minimum,
    minimum,
    tokenDapat,
    persen: Math.round(tokenDapat / totalPertemuan * 100)
  };
}

function eligClass(tokenDapat, totalPertemuan, syaratPersen) {
  const { layak, minimum } = hitungLayak(tokenDapat, totalPertemuan, syaratPersen);
  if (layak)                      return { badge:"badge-green", text:"Layak",  prog:""       };
  if (tokenDapat >= minimum - 3)  return { badge:"badge-amber", text:"Batas",  prog:"warn"   };
  return                                 { badge:"badge-red",   text:"Tidak",  prog:"danger" };
}

function shortenAddr(addr) {
  if (!addr || addr.length < 10) return addr || "–";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

function initials(name) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}
