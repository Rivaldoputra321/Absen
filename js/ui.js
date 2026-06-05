/* ════════════════════════════════════════
   AttendChain — UI Render & Navigation
════════════════════════════════════════ */

// ── METRICS ─────────────────────────────────────────────────
function updateMetrics() {
  let totalToken = 0, layakCount = 0;
  MATKUL_DB.forEach(mk => {
    const t = mk.tokenDapat || 0;
    totalToken += t;
    if (hitungLayak(t, mk.totalPertemuan, mk.syaratPersen).layak) layakCount++;
  });

  document.getElementById("m-token").textContent  = totalToken;
  document.getElementById("m-layak").textContent  = layakCount + "/" + MATKUL_DB.length;
  document.getElementById("badge-layak").textContent = layakCount + "/" + MATKUL_DB.length;

  const notLayak  = MATKUL_DB.length - layakCount;
  const batasMatkul = MATKUL_DB.filter(mk => {
    const { layak, minimum } = hitungLayak(mk.tokenDapat||0, mk.totalPertemuan, mk.syaratPersen);
    return !layak && (mk.tokenDapat||0) >= minimum - 3;
  }).length;
  const elBadge = document.getElementById("kartu-summary-badge");
  if (elBadge) elBadge.textContent = layakCount + " layak · " + batasMatkul + " batas";

  // Kartu ujian status
  const kartuIcon   = document.getElementById("kartu-icon");
  const kartuStatus = document.getElementById("kartu-status");
  const kartuPct    = document.getElementById("kartu-pct");
  if (kartuIcon) {
    kartuIcon.textContent = layakCount === MATKUL_DB.length ? "✅" : layakCount >= 6 ? "⚠️" : "❌";
  }
  if (kartuStatus) {
    if (layakCount === MATKUL_DB.length) {
      kartuStatus.textContent = "Layak Mengikuti Semua UAS";
      kartuStatus.className = "exam-status ok";
    } else if (layakCount >= 6) {
      kartuStatus.textContent = notLayak + " Matkul Belum Memenuhi Syarat";
      kartuStatus.className = "exam-status ok";
    } else {
      kartuStatus.textContent = "Banyak Matkul Tidak Memenuhi Syarat";
      kartuStatus.className = "exam-status no";
    }
  }
  if (kartuPct) {
    kartuPct.textContent = totalToken + " token · " + layakCount + " dari " + MATKUL_DB.length + " matkul layak UAS";
  }
}

// ── RENDER ALL ───────────────────────────────────────────────
function renderAll() {
  renderDashboard();
  renderKehadiran();
  renderKartu();
  renderTxList();
  renderMonitoring();
}

// ── DASHBOARD ───────────────────────────────────────────────
function renderDashboard() {
  renderEligSummary();
  renderDashSubjectList();
}

function renderEligSummary() {
  const el = document.getElementById("dash-eligibility-summary");
  if (!el) return;
  el.innerHTML = MATKUL_DB.map(mk => {
    const t = mk.tokenDapat || 0;
    const { layak, minimum, persen } = hitungLayak(t, mk.totalPertemuan, mk.syaratPersen);
    const color = layak ? "var(--green)" : t >= minimum-3 ? "var(--amber)" : "var(--red)";
    const icon  = layak ? "✅" : t >= minimum-3 ? "⚠️" : "❌";
    return `<div class="elig-row">
      <div class="elig-name">${mk.nama}</div>
      <div class="elig-count" style="color:${color}">${t}/${mk.totalPertemuan}</div>
      <div class="elig-pct">${persen}%</div>
      <span style="font-size:16px">${icon}</span>
    </div>`;
  }).join("") +
  `<div style="font-size:11px;color:var(--text3);font-family:var(--mono);text-align:right;margin-top:8px">
    Syarat: ≥ 75% per matkul = min. ${Math.ceil(16*75/100)} dari 16 pertemuan
  </div>`;
}

function renderDashSubjectList() {
  const el = document.getElementById("dash-subject-list");
  if (!el) return;
  el.innerHTML = MATKUL_DB.map(mk => {
    const t = mk.tokenDapat || 0;
    const { layak, minimum } = hitungLayak(t, mk.totalPertemuan, mk.syaratPersen);
    const { badge, text, prog } = eligClass(t, mk.totalPertemuan, mk.syaratPersen);
    const pct  = (t / mk.totalPertemuan) * 100;
    const bars = Array.from({length:11}, (_, i) => `<div class="mt ${i < t ? "ok" : ""}"></div>`).join("");
    const color = layak ? "var(--green)" : t >= minimum-3 ? "var(--amber)" : "var(--red)";
    return `<div class="subject-row">
      <div class="subject-info">
        <div class="subject-name">${mk.nama}<span class="subject-code">${mk.kode}</span></div>
        <div class="mini-tokens">${bars}</div>
        <div class="prog-bar"><div class="prog-fill ${prog}" style="width:${pct}%"></div></div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
        <div class="subject-count" style="color:${color}">${t}/${mk.totalPertemuan}</div>
        <span class="badge ${badge}" style="font-size:10px">${text}</span>
      </div>
    </div>`;
  }).join("");
}

// ── KEHADIRAN ────────────────────────────────────────────────
function renderKehadiran() {
  const el = document.getElementById("full-subject-list");
  if (!el) return;
  el.innerHTML = MATKUL_DB.map(mk => {
    const t = mk.tokenDapat || 0;
    const { layak, minimum } = hitungLayak(t, mk.totalPertemuan, mk.syaratPersen);
    const { badge, text, prog } = eligClass(t, mk.totalPertemuan, mk.syaratPersen);
    const pct  = (t / mk.totalPertemuan) * 100;
    const bars = Array.from({length:16}, (_, i) => `<div class="mt ${i < t ? "ok" : ""}"></div>`).join("");
    const color = layak ? "var(--green)" : t >= minimum-3 ? "var(--amber)" : "var(--red)";
    return `<div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${mk.nama}</div>
          <div style="font-size:11px;color:var(--text3);font-family:var(--mono)">${mk.kode}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-family:var(--mono);font-size:14px;font-weight:700;color:${color}">${t}/${mk.totalPertemuan}</span>
          <span class="badge ${badge}">${text}</span>
        </div>
      </div>
      <div class="card-body">
        <div class="mini-tokens" style="gap:4px;margin-bottom:10px">${bars}</div>
        <div class="prog-bar" style="height:6px"><div class="prog-fill ${prog}" style="width:${pct}%;height:100%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:6px;font-family:var(--mono)">
          <span>${t} hadir · ${mk.totalPertemuan - t} absen · min. ${minimum} untuk layak</span>
          <span>${Math.round(pct)}% dari syarat 75%</span>
        </div>
      </div>
    </div>`;
  }).join("");
}

// ── KARTU UJIAN ──────────────────────────────────────────────
function renderKartu() {
  const el = document.getElementById("exam-subject-list");
  if (!el) return;
  el.innerHTML = MATKUL_DB.map(mk => {
    const t = mk.tokenDapat || 0;
    const { layak, minimum } = hitungLayak(t, mk.totalPertemuan, mk.syaratPersen);
    const { badge, text } = eligClass(t, mk.totalPertemuan, mk.syaratPersen);
    const icons = { "Layak":"✅", "Batas":"⚠️", "Tidak":"❌" };
    const color = layak ? "var(--green)" : t >= minimum-3 ? "var(--amber)" : "var(--red)";
    return `<div class="exam-subject-row">
      <div class="exam-sub-name">${mk.nama} <span style="font-size:10px;color:var(--text3);font-family:var(--mono)">${mk.kode}</span></div>
      <div class="exam-sub-count" style="color:${color}">${t}/${mk.totalPertemuan}</div>
      <div style="font-family:var(--mono);font-size:10px;color:var(--text3);min-width:60px">min. ${minimum}</div>
      <span class="badge ${badge}">${icons[text]||""} ${text}</span>
    </div>`;
  }).join("");

  const scEl = document.getElementById("sc-addr-display");
  if (scEl) scEl.textContent = !isZeroAddr(activeContractAddr) ? activeContractAddr : "Belum dikonfigurasi";
}

// ── DOSEN PANEL ──────────────────────────────────────────────
function loadDosenPanel() {
  const kode  = document.getElementById("matkul-select").value;
  const panel = document.getElementById("dosen-panel");
  if (!kode) { panel.style.display = "none"; return; }

  const mk   = MATKUL_DB.find(m => m.kode === kode);
  const prtm = document.getElementById("input-pertemuan").value || "–";

  panel.style.display = "block";
  document.getElementById("dosen-matkul-name").textContent   = mk ? mk.nama : kode;
  document.getElementById("dosen-matkul-detail").textContent = "Kode: " + kode + " · Pertemuan: " + prtm;
  document.getElementById("dosen-initials").textContent      = mk ? mk.initials : "--";
  document.getElementById("jumlah-mhs-badge").textContent    = MAHASISWA_DB.length + " orang";
  document.getElementById("badge-pertemuan").textContent     = "Pertemuan " + prtm;

  document.getElementById("mhs-list").innerHTML = MAHASISWA_DB.map((m, i) => {
    const av = initials(m.name);
    return `<div class="mhs-item" id="mhs-row-${i}">
      <div class="mhs-av">${av}</div>
      <div class="mhs-info">
        <div class="mhs-name">${m.name}</div>
        <div class="mhs-nim">${m.nim}</div>
      </div>
      <span id="status-${i}">${m.hadir
        ? '<span class="badge badge-green">Hadir</span>'
        : '<span class="badge" style="background:var(--bg4);color:var(--text3);border:1px solid var(--border)">Tidak hadir</span>'
      }</span>
      <button class="btn-token" id="btn-${i}" onclick="giveToken(${i})" ${!m.hadir ? "disabled" : ""}>
        ${m.hadir ? "Beri Token" : "–"}
      </button>
    </div>`;
  }).join("");
}

// ── TX LIST ──────────────────────────────────────────────────
function renderTxList() {
  const el = document.getElementById("tx-list");
  if (!el) return;

  const data = txLog.length > 0 ? txLog : [
    { type:"in",  label:"Token Diterima — Jaringan Komputer", meta:"Demo · Pertemuan 10 · Gas: 0 POL", amt:"+1 TKN" },
    { type:"in",  label:"Token Diterima — Basis Data",        meta:"Demo · Pertemuan 10 · Gas: 0 POL", amt:"+1 TKN" },
    { type:"in",  label:"Token Diterima — Algoritma",         meta:"Demo · Pertemuan 10 · Gas: 0 POL", amt:"+1 TKN" },
    { type:"out", label:"Verifikasi Kartu UAS",               meta:"Demo · Gasless Relay",              amt:"Verif"  },
  ];

  el.innerHTML = data.map(tx => `
    <div class="tx-row" ${tx.url ? `onclick="window.open('${tx.url}','_blank')" style="cursor:pointer"` : ""}>
      <div class="tx-icon ${tx.type}"><i class="ti ti-${tx.type === "in" ? "arrow-down" : "external-link"}"></i></div>
      <div class="tx-info">
        <div class="tx-label">${tx.label}</div>
        <div class="tx-meta">${tx.meta}</div>
      </div>
      <div class="tx-amt ${tx.type === "in" ? "plus" : "neutral"}">${tx.amt}</div>
    </div>`).join("");
}

// ── MONITORING ───────────────────────────────────────────────
function renderMonitoring() {
  const data = MATKUL_DB.map(mk => {
    const pct   = 82 + Math.floor(Math.random() * 15);
    const hadir = Math.round(27 * pct / 100);
    return { name: mk.nama, pct, hadir, total: 27 };
  });

  const totalToken = data.reduce((s, m) => s + m.hadir * 11, 0);
  const avg = Math.round(data.reduce((s,m) => s + m.pct, 0) / data.length);
  const risk = data.filter(m => m.pct < 75).length;

  document.getElementById("m-total-token").textContent = totalToken.toLocaleString("id-ID");
  document.getElementById("m-avg").textContent  = avg + "%";
  document.getElementById("m-risk").textContent = risk;

  document.getElementById("monitor-list").innerHTML = data.map(m => {
    const color = m.pct >= 90 ? "var(--green)" : m.pct >= 75 ? "var(--amber)" : "var(--red)";
    return `<div style="padding:12px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">
        <div style="flex:1;font-size:13px;font-weight:500">${m.name}</div>
        <div style="font-family:var(--mono);font-size:12px;color:var(--text2)">${m.hadir}/${m.total}</div>
        <div style="font-family:var(--mono);font-size:13px;font-weight:700;color:${color};min-width:36px;text-align:right">${m.pct}%</div>
      </div>
      <div class="prog-bar" style="height:5px">
        <div class="prog-fill" style="width:${m.pct}%;height:100%;background:${color}"></div>
      </div>
    </div>`;
  }).join("");
}

// ── CHAIN BAR ────────────────────────────────────────────────
function updateChainBar(connected, label) {
  const dot = document.getElementById("chain-dot");
  const lbl = document.getElementById("chain-label");
  if (!dot || !lbl) return;
  dot.className = "chain-dot " + (connected ? "connected" : "wrong");
  lbl.innerHTML = connected
    ? "Terhubung ke <span>" + label + "</span>"
    : label;
}

// ── NAVIGATION ───────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard:  "Dashboard",
  kehadiran:  "Rekap Kehadiran",
  kartu:      "Kartu Ujian",
  dosen:      "Panel Dosen",
  monitoring: "Monitoring Kelas 2A",
  riwayat:    "Riwayat Transaksi",
};

function navigate(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  const pageEl = document.getElementById("page-" + page);
  if (pageEl) pageEl.classList.add("active");
  const navEl = document.getElementById("nav-" + page);
  if (navEl) navEl.classList.add("active");
  document.getElementById("topbar-title").textContent = PAGE_TITLES[page] || page;
  if (window.innerWidth <= 768) closeSidebar();
  window.scrollTo(0, 0);
}

function switchTab(tab) {
  document.getElementById("tab-mhs").classList.toggle("active",   tab === "mhs");
  document.getElementById("tab-dosen").classList.toggle("active", tab === "dosen");
  document.getElementById("form-mhs").style.display   = tab === "mhs"   ? "block" : "none";
  document.getElementById("form-dosen").style.display = tab === "dosen" ? "block" : "none";
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("open");
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("overlay").classList.remove("open");
}

// ── TOAST ────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, isError = false) {
  const el   = document.getElementById("toast");
  const icon = document.getElementById("toast-icon");
  document.getElementById("toast-msg").textContent = msg;
  if (icon) icon.className = isError ? "ti ti-alert-circle" : "ti ti-check";
  el.className = "toast" + (isError ? " error" : "");
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), isError ? 5000 : 3500);
}

function printCard() {
  showToast("Membuka dialog cetak...");
  setTimeout(() => window.print(), 500);
}
