/* ════════════════════════════════════════
   AttendChain — Contract Config & ABI
   Ganti CONTRACT_ADDRESS setelah deploy!
════════════════════════════════════════ */

// ── GANTI INI SETELAH DEPLOY DI REMIX ──────────────────────
// Paste contract address hasil deploy kamu di sini
const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

// Polygon Amoy Testnet
const NETWORK_CONFIG = {
  chainId: 80002,
  chainIdHex: "0x13882",
  chainName: "Polygon Amoy Testnet",
  rpcUrl: "https://rpc-amoy.polygon.technology/",
  blockExplorer: "https://amoy.polygonscan.com",
  currency: { name: "POL", symbol: "POL", decimals: 18 }
};

// ── ABI Smart Contract AttendChain ─────────────────────────
const CONTRACT_ABI = [
  // Read functions
  {
    "inputs": [
      {"internalType": "address", "name": "_addr", "type": "address"},
      {"internalType": "string",  "name": "_kodeMatkul", "type": "string"}
    ],
    "name": "getToken",
    "outputs": [{"internalType": "uint16", "name": "", "type": "uint16"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_addr", "type": "address"},
      {"internalType": "string",  "name": "_kodeMatkul", "type": "string"}
    ],
    "name": "cekLayakUAS",
    "outputs": [
      {"internalType": "bool",   "name": "layak",        "type": "bool"},
      {"internalType": "uint16", "name": "tokenDapat",   "type": "uint16"},
      {"internalType": "uint16", "name": "tokenMinimum", "type": "uint16"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_addr", "type": "address"}],
    "name": "cekSemuaLayakUAS",
    "outputs": [
      {"internalType": "bytes32[]", "name": "kodeMatkul",  "type": "bytes32[]"},
      {"internalType": "bool[]",    "name": "layakList",   "type": "bool[]"},
      {"internalType": "uint16[]",  "name": "tokenList",   "type": "uint16[]"},
      {"internalType": "uint16[]",  "name": "minimumList", "type": "uint16[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "string", "name": "_kode", "type": "string"}],
    "name": "getMatkul",
    "outputs": [
      {"internalType": "string", "name": "nama",           "type": "string"},
      {"internalType": "uint16", "name": "totalPertemuan", "type": "uint16"},
      {"internalType": "uint16", "name": "syaratPersen",   "type": "uint16"},
      {"internalType": "bool",   "name": "aktif",          "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "jumlahMatkul",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "dosenTerdaftar",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  // Write functions
  {
    "inputs": [
      {"internalType": "address", "name": "_mahasiswaAddr", "type": "address"},
      {"internalType": "string",  "name": "_kodeMatkul",    "type": "string"},
      {"internalType": "uint16",  "name": "_nomorPertemuan","type": "uint16"}
    ],
    "name": "beriToken",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address[]","name": "_addrs",          "type": "address[]"},
      {"internalType": "string",   "name": "_kodeMatkul",     "type": "string"},
      {"internalType": "uint16",   "name": "_nomorPertemuan", "type": "uint16"}
    ],
    "name": "beriTokenBatch",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_addr", "type": "address"},
      {"internalType": "string",  "name": "_nama", "type": "string"}
    ],
    "name": "tambahDosen",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "string",  "name": "_kode",           "type": "string"},
      {"internalType": "string",  "name": "_nama",           "type": "string"},
      {"internalType": "uint16",  "name": "_totalPertemuan", "type": "uint16"},
      {"internalType": "uint16",  "name": "_syaratPersen",   "type": "uint16"}
    ],
    "name": "tambahMatkul",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_addr", "type": "address"},
      {"internalType": "string",  "name": "_nama", "type": "string"}
    ],
    "name": "daftarMahasiswa",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  // Events
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true,  "internalType": "address", "name": "mahasiswaAddr", "type": "address"},
      {"indexed": true,  "internalType": "bytes32", "name": "kodeMatkul",    "type": "bytes32"},
      {"indexed": false, "internalType": "uint16",  "name": "pertemuan",     "type": "uint16"},
      {"indexed": false, "internalType": "address", "name": "dosen",         "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp",     "type": "uint256"}
    ],
    "name": "TokenDiberikan",
    "type": "event"
  }
];
