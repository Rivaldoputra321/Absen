/* ════════════════════════════════════════
   AttendChain — Web3 / Blockchain Layer
════════════════════════════════════════ */

// ── STATE ───────────────────────────────────────────────────
let provider = null;
let signer   = null;
let contract = null;
let walletAddr   = null;
let isDemo       = true;
let isDosen      = false;
let currentMhs   = null;
let currentDosen = null;
let txLog        = [];
let activeContractAddr = CONTRACT_ADDRESS;

// ── METAMASK CONNECT ────────────────────────────────────────
async function connectMetaMask() {
  if (!window.ethereum) {
    showToast("MetaMask tidak ditemukan. Install dulu di chrome!", true);
    return false;
  }
  try {
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    walletAddr = accounts[0];
    provider   = new ethers.BrowserProvider(window.ethereum);
    signer     = await provider.getSigner();

    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);

    if (chainId !== NETWORK_CONFIG.chainId) {
      updateChainBar(false, "Salah jaringan! Mengganti ke " + NETWORK_CONFIG.chainName + "...");
      const ok = await switchToAmoy();
      if (!ok) return false;
      // reload provider setelah ganti chain
      provider = new ethers.BrowserProvider(window.ethereum);
      signer   = await provider.getSigner();
    }

    updateChainBar(true, NETWORK_CONFIG.chainName + " · " + shortenAddr(walletAddr));

    // Init contract jika address sudah dikonfigurasi
    if (activeContractAddr && !isZeroAddr(activeContractAddr)) {
      contract = new ethers.Contract(activeContractAddr, CONTRACT_ABI, signer);
    }

    isDemo = false;
    return true;
  } catch (e) {
    showToast("Gagal koneksi: " + (e.message || String(e)), true);
    return false;
  }
}

async function switchToAmoy() {
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: NETWORK_CONFIG.chainIdHex }]
    });
    return true;
  } catch (err) {
    if (err.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: NETWORK_CONFIG.chainIdHex,
            chainName: NETWORK_CONFIG.chainName,
            nativeCurrency: NETWORK_CONFIG.currency,
            rpcUrls: [NETWORK_CONFIG.rpcUrl],
            blockExplorerUrls: [NETWORK_CONFIG.blockExplorer]
          }]
        });
        return true;
      } catch (e2) {
        showToast("Gagal tambah jaringan Amoy", true);
        return false;
      }
    }
    showToast("Gagal ganti jaringan", true);
    return false;
  }
}

function updateContractAddress(addr) {
  activeContractAddr = addr.trim();
  document.getElementById("login-contract-preview").textContent =
    addr ? shortenAddr(addr) : "Belum dikonfigurasi";
  const scEl = document.getElementById("sc-addr-display");
  if (scEl) scEl.textContent = addr || "Belum dikonfigurasi";
  const caEl = document.getElementById("contract-addr-display");
  if (caEl) caEl.textContent = addr || "Belum diisi";

  if (signer && ethers.isAddress(addr)) {
    contract = new ethers.Contract(addr, CONTRACT_ABI, signer);
    isDemo = false;
  }
}

function isZeroAddr(addr) {
  return !addr || addr === "0x0000000000000000000000000000000000000000";
}

// ── LOGIN ───────────────────────────────────────────────────
async function doConnectMhs() {
  const idx = parseInt(document.getElementById("sel-mhs").value);
  if (isNaN(idx)) { showToast("Pilih mahasiswa dulu", true); return; }
  const ok = await connectMetaMask();
  if (ok) loginMhs(idx, true);
}

async function doConnectDosen() {
  const key = document.getElementById("sel-dosen").value;
  if (!key) { showToast("Pilih dosen dulu", true); return; }
  const ok = await connectMetaMask();
  if (ok) loginDosen(key, true);
}

function loginDemo(role) {
  if (role === "mhs") {
    const idx = parseInt(document.getElementById("sel-mhs").value);
    if (isNaN(idx)) { showToast("Pilih mahasiswa dulu", true); return; }
    loginMhs(idx, false);
  } else {
    const key = document.getElementById("sel-dosen").value;
    if (!key) { showToast("Pilih dosen dulu", true); return; }
    loginDosen(key, false);
  }
}

function loginMhs(idx, withWallet) {
  currentMhs = MAHASISWA_DB[idx];
  isDemo     = !withWallet;
  isDosen    = false;

  const av = initials(currentMhs.name);
  document.getElementById("role-avatar").textContent = av;
  document.getElementById("role-avatar").className   = "role-avatar";
  document.getElementById("role-name").textContent   = currentMhs.name.split(" ").slice(0,2).join(" ");
  document.getElementById("role-nim").textContent    = currentMhs.nim;
  document.getElementById("wallet-addr").textContent = withWallet && walletAddr ? shortenAddr(walletAddr) : "Demo Mode";
  document.getElementById("wallet-net").textContent  = withWallet ? NETWORK_CONFIG.chainName : "Tidak terhubung";
  document.getElementById("sb-net").textContent      = withWallet ? "Amoy Testnet" : "Demo Mode";
  document.getElementById("dash-greeting").textContent = "Selamat datang, " + currentMhs.name.split(" ")[0] + " 👋";
  document.getElementById("kartu-name").textContent  = currentMhs.name;
  document.getElementById("kartu-nim").textContent   = "NIM: " + currentMhs.nim + " · Teknik Informatika · Semester 2";
  document.getElementById("nav-mhs-section").style.display   = "";
  document.getElementById("nav-dosen-section").style.display = "none";

  const banner = document.getElementById("demo-banner");
  if (banner) banner.style.display = isDemo ? "flex" : "none";

  launchApp();
}

function loginDosen(key, withWallet) {
  currentDosen = DOSEN_DB[key];
  isDemo       = !withWallet;
  isDosen      = true;

  document.getElementById("role-avatar").textContent = currentDosen.initials;
  document.getElementById("role-avatar").className   = "role-avatar dosen";
  document.getElementById("role-name").textContent   = currentDosen.name.replace("Dr. ","").replace("Prof. ","").split(" ").slice(0,2).join(" ");
  document.getElementById("role-nim").textContent    = "Dosen";
  document.getElementById("wallet-addr").textContent = withWallet && walletAddr ? shortenAddr(walletAddr) : "Demo Mode";
  document.getElementById("wallet-net").textContent  = withWallet ? NETWORK_CONFIG.chainName : "Tidak terhubung";
  document.getElementById("sb-net").textContent      = withWallet ? "Amoy Testnet" : "Demo Mode";
  document.getElementById("nav-mhs-section").style.display   = "none";
  document.getElementById("nav-dosen-section").style.display = "";
  document.getElementById("dosen-subtitle").textContent = "Selamat datang, " + currentDosen.name;

  const banner = document.getElementById("demo-banner");
  if (banner) banner.style.display = isDemo ? "flex" : "none";

  launchApp();
  navigate("dosen");
}

function doLogout() {
  provider = null; signer = null; contract = null;
  walletAddr = null; isDemo = true; isDosen = false;
  currentMhs = null; currentDosen = null;
  document.getElementById("main-layout").style.display = "none";
  document.getElementById("login-screen").style.display = "flex";
  document.getElementById("matkul-select").value = "";
  document.getElementById("dosen-panel").style.display = "none";
  navigate("dashboard");
  updateChainBar(false, "Belum terhubung ke MetaMask");
}

function launchApp() {
  document.getElementById("login-screen").style.display = "none";
  document.getElementById("main-layout").style.display  = "flex";
  loadAllData();
}

// ── LOAD DATA ───────────────────────────────────────────────
async function loadAllData() {
  await loadTokenData();
  renderAll();
}

async function loadTokenData() {
  if (contract && walletAddr && !isDemo) {
    try {
      showToast("Mengambil data dari blockchain...");
      for (let i = 0; i < MATKUL_DB.length; i++) {
        const token = await contract.getToken(walletAddr, MATKUL_DB[i].kode);
        MATKUL_DB[i].tokenDapat = Number(token);
      }
      document.getElementById("tx-status").textContent = "On-Chain ✓";
      listenEvents();
    } catch (e) {
      console.warn("Fallback ke demo:", e.message);
      loadDemoTokens();
    }
  } else {
    loadDemoTokens();
  }
  updateMetrics();
}

function loadDemoTokens() {
  MATKUL_DB.forEach((mk, i) => { mk.tokenDapat = DEMO_TOKENS[i]; });
}

async function refreshChainData() {
  if (!contract || !walletAddr || isDemo) {
    showToast("Tidak ada koneksi blockchain aktif", true);
    return;
  }
  showToast("Memuat ulang data dari blockchain...");
  await loadAllData();
}

// ── BERI TOKEN (DOSEN) ──────────────────────────────────────
async function giveToken(i) {
  const btn  = document.getElementById("btn-" + i);
  const mhs  = MAHASISWA_DB[i];
  const kode = document.getElementById("matkul-select").value;
  const prtm = parseInt(document.getElementById("input-pertemuan").value);

  if (!kode) { showToast("Pilih matkul dulu", true); return; }
  if (!prtm || prtm < 1 || prtm > 16) { showToast("Nomor pertemuan tidak valid (1-16)", true); return; }

  btn.innerHTML = '<div class="loading-spin"></div>';
  btn.classList.add("loading"); btn.disabled = true;

  if (contract && signer && !isDemo) {
    try {
      const addr = mhs.addr || walletAddr;
      const tx = await contract.beriToken(addr, kode, prtm);
      showToast("Menunggu konfirmasi blockchain...");
      const receipt = await tx.wait();
      btn.textContent = "✓ Terkirim";
      btn.classList.replace("loading", "given");
      const txUrl = NETWORK_CONFIG.blockExplorer + "/tx/" + tx.hash;
      showToast("Token on-chain untuk " + mhs.name + " ✓");
      txLog.unshift({
        type: "in",
        label: "Token — " + kode + " · " + mhs.name,
        meta: shortenAddr(tx.hash) + " · Blok #" + receipt.blockNumber + " · Gas: 0 POL (dosen)",
        amt: "+1 TKN",
        url: txUrl
      });
      renderTxList();
    } catch (e) {
      btn.textContent = "Beri Token";
      btn.classList.remove("loading"); btn.disabled = false;
      const msg = e.reason || e.data?.message || e.message || "Error";
      showToast("Gagal: " + msg, true);
    }
  } else {
    // Demo mode
    setTimeout(() => {
      btn.textContent = "✓ Demo";
      btn.classList.replace("loading", "given");
      showToast("Demo: Token untuk " + mhs.name + " (tidak on-chain)");
      txLog.unshift({
        type: "in",
        label: "Demo Token — " + kode + " · " + mhs.name,
        meta: "Demo Mode · Gas: 0 POL",
        amt: "+1 TKN"
      });
      renderTxList();
    }, 700);
  }
}

async function giveAllTokens() {
  const kode = document.getElementById("matkul-select").value;
  const prtm = parseInt(document.getElementById("input-pertemuan").value);
  if (!kode) { showToast("Pilih matkul dulu", true); return; }

  const btn = document.getElementById("btn-give-all");
  btn.disabled = true;
  const hadirList = MAHASISWA_DB.map((m,i) => ({m,i})).filter(x => x.m.hadir);

  if (contract && signer && !isDemo) {
    try {
      const addrs = hadirList.map(x => x.m.addr || walletAddr);
      showToast("Batch TX ke " + addrs.length + " mahasiswa...");
      const tx = await contract.beriTokenBatch(addrs, kode, prtm);
      await tx.wait();
      hadirList.forEach(x => {
        const b = document.getElementById("btn-" + x.i);
        if (b) { b.textContent = "✓ Terkirim"; b.classList.add("given"); b.disabled = true; }
      });
      showToast("Batch berhasil! " + hadirList.length + " mahasiswa · " + shortenAddr(tx.hash));
    } catch(e) {
      showToast("Batch gagal: " + (e.reason || e.message), true);
    }
  } else {
    let delay = 0;
    hadirList.forEach(x => {
      setTimeout(() => {
        const b = document.getElementById("btn-" + x.i);
        if (b && !b.disabled) giveToken(x.i);
      }, delay);
      delay += 100;
    });
    setTimeout(() => showToast("Demo: " + hadirList.length + " token dikirim"), delay + 200);
  }
  setTimeout(() => { btn.disabled = false; }, 2000);
}

// ── LISTEN EVENTS ────────────────────────────────────────────
function listenEvents() {
  if (!contract) return;
  contract.on("TokenDiberikan", (addr, kodeMatkul, pertemuan, dosen, timestamp) => {
    const ts = new Date(Number(timestamp) * 1000).toLocaleString("id-ID");
    txLog.unshift({
      type: "in",
      label: "Token Diterima · Pertemuan " + pertemuan,
      meta: shortenAddr(addr) + " · " + ts + " · Gas: 0 POL",
      amt: "+1 TKN"
    });
    renderTxList();
    loadTokenData();
  });
}

// ── INIT METAMASK LISTENERS ─────────────────────────────────
function initMetaMaskListeners() {
  if (!window.ethereum) return;
  window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
    if (accounts.length > 0) {
      walletAddr = accounts[0];
      updateChainBar(true, "Wallet terdeteksi · " + shortenAddr(walletAddr));
    }
  }).catch(() => {});

  window.ethereum.on("accountsChanged", accs => {
    walletAddr = accs[0] || null;
    if (!walletAddr && document.getElementById("main-layout").style.display !== "none") {
      doLogout();
    }
  });
  window.ethereum.on("chainChanged", () => window.location.reload());
}
