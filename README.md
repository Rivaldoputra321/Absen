# AttendChain 🔗
**Sistem Absensi Berbasis Blockchain — Kelas 2A Teknik Informatika UHAMKA**

> Mahasiswa: Fikri Fadhil Muhamad · NIM: 2503015011  
> Pembimbing: Dr. Dan Mugisidi, S.T., M.Si.

---

## Struktur Project

```
attendchain/
├── index.html              ← Halaman utama
├── css/
│   └── style.css           ← Semua styling
├── js/
│   ├── config.js           ← Contract address & ABI ← EDIT INI
│   ├── data.js             ← Data mahasiswa, matkul, helper
│   ├── web3.js             ← Koneksi MetaMask & transaksi
│   └── ui.js               ← Render UI & navigasi
├── contracts/
│   └── AttendChain.sol     ← Smart contract Solidity
└── README.md
```

---

## Setup Cepat

### 1. Deploy Contract
1. Buka https://remix.ethereum.org
2. Upload `contracts/AttendChain.sol`
3. Compile dengan Solidity 0.8.20
4. Environment → **Injected Provider - MetaMask**
5. Deploy dengan `_trustedForwarder = 0x0000000000000000000000000000000000000000`
6. Copy contract address hasil deploy

### 2. Isi Contract Address
Buka `js/config.js`, ganti baris ini:
```js
const CONTRACT_ADDRESS = "0x_PASTE_CONTRACT_ADDRESS_KAMU_DI_SINI";
```

### 3. Upload ke GitHub Pages
1. Push semua file ke repository GitHub
2. Settings → Pages → Source: main branch / root
3. Website live di `https://username.github.io/attendchain`

---

## Cara Pakai

**Login Dosen:**
- Pilih tab Dosen → pilih nama → Hubungkan MetaMask
- Di Panel Dosen: isi Contract Address + pilih matkul + nomor pertemuan
- Klik **Beri Token** per mahasiswa atau **Kirim ke Semua yang Hadir**

**Login Mahasiswa:**
- Pilih tab Mahasiswa → pilih nama → Hubungkan MetaMask
- Dashboard menampilkan token per matkul dan status kelayakan UAS

**Mode Demo:**
- Klik "Mode Demo" tanpa MetaMask untuk preview tampilan

---

## Logika Eligibility (Benar)

```
Setiap matkul dihitung INDEPENDEN:

TIF202 - Jaringan Komputer: 11/16 hadir = 68.75% → TIDAK LAYAK
TIF204 - Basis Data:        13/16 hadir = 81.25% → LAYAK

Syarat: tokenDapat >= ceil(totalPertemuan × 75 / 100) = 12
Tidak ada penggabungan token antar matkul.
```

---

## Network
- **Testnet:** Polygon Amoy (Chain ID: 80002)
- **RPC:** https://rpc-amoy.polygon.technology/
- **Faucet:** https://faucet.polygon.technology/
- **Explorer:** https://amoy.polygonscan.com
