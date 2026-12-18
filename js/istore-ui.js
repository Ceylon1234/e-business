/**
 * iStore Borneo — Shared Navigation, Footer, IMEI CEIR Modal & Toast Utility
 */
(function (window) {
  "use strict";

  function showToast(message, type = "info") {
    let container = document.getElementById("istoreToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "istoreToastContainer";
      container.className = "istore-toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `istore-toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3600);
  }

  function renderNavbar(activePage = "home") {
    const mount = document.getElementById("istoreNavbar");
    if (!mount) return;
    const cartCount = window.iStoreDB ? window.iStoreDB.getCartCount() : 0;
    const user = window.iStoreDB ? window.iStoreDB.getCurrentUser() : null;
    const isAdmin = window.iStoreDB ? window.iStoreDB.isAdmin() : false;

    // Navigasi publik khusus Pembeli — menu Admin tidak ditampilkan ke pembeli biasa
    const links = [
      { id: "home", label: "Beranda", href: "index.html" },
      { id: "katalog", label: "Katalog Produk", href: "katalog.html" },
      { id: "checkout", label: "Checkout", href: "pembayaran.html" },
      { id: "nota", label: "Nota Digital", href: "sukses.html" },
      { id: "riwayat", label: "Riwayat", href: "riwayat.html" },
      { id: "about", label: "Tentang Kami", href: "about.html" },
    ];

    const navItemsHtml = links
      .map(
        (l) => `
        <li class="nav-item">
          <a class="nav-link istore-nav-link ${activePage === l.id ? "active" : ""}" href="${l.href}">
            ${l.label}
          </a>
        </li>`
      )
      .join("");

    const userHtml = user
      ? `<div class="dropdown">
           <button class="btn btn-sm btn-outline-light dropdown-toggle rounded-3 d-inline-flex align-items-center gap-1" data-bs-toggle="dropdown">
             <span>${user.name || user.username}</span>
             <span class="badge ${isAdmin ? "bg-warning text-dark" : "bg-secondary"}" style="font-size:0.64rem;">
               ${isAdmin ? "ADMIN" : "Pembeli"}
             </span>
           </button>
           <ul class="dropdown-menu dropdown-menu-end shadow-sm">
             <li><span class="dropdown-item-text small text-muted">Masuk sebagai <strong>${isAdmin ? (user.title || "Admin Internal") : "Pembeli"}</strong></span></li>
             <li><hr class="dropdown-divider"></li>
             <li><a class="dropdown-item" href="riwayat.html">Riwayat Transaksi</a></li>
             <li><a class="dropdown-item" href="sukses.html">Nota Digital Saya</a></li>
             ${isAdmin ? `<li><hr class="dropdown-divider"></li><li><a class="dropdown-item fw-semibold text-primary" href="admin.html">🛡 Buka Dashboard Admin CRM &amp; ERP</a></li>` : ""}
             <li><hr class="dropdown-divider"></li>
             <li><button class="dropdown-item text-danger" id="globalLogoutBtn">Logout</button></li>
           </ul>
         </div>`
      : `<a href="login.html" class="btn btn-sm btn-outline-light rounded-3 px-3">Masuk</a>`;

    mount.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-dark istore-navbar py-2">
        <div class="container">
          <a class="istore-brand" href="index.html">
            <span class="istore-brand-mark">iB</span>
            <span>
              iStore Borneo
              <small>Authenticity & Experience</small>
            </span>
          </a>
          <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#istoreNavCollapse">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="istoreNavCollapse">
            <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-1">
              ${navItemsHtml}
            </ul>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="btn btn-sm btn-outline-info rounded-3 px-3 fw-semibold" onclick="iStoreUI.openImeiModal()">
                Cek IMEI
              </button>
              <a href="pembayaran.html" class="btn btn-sm btn-accent position-relative px-3">
                Keranjang
                <span id="navCartBadge" class="badge bg-white text-primary ms-1 rounded-pill">${cartCount}</span>
              </a>
              ${userHtml}
            </div>
          </div>
        </div>
      </nav>
    `;

    const logoutBtn = document.getElementById("globalLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        window.iStoreDB.logoutUser();
        showToast("Anda berhasil logout.", "info");
        setTimeout(() => window.location.reload(), 400);
      });
    }

    ensureImeiModal();
  }

  function updateCartBadge() {
    const badge = document.getElementById("navCartBadge");
    if (badge && window.iStoreDB) {
      badge.textContent = window.iStoreDB.getCartCount();
    }
  }

  function renderFooter() {
    const mount = document.getElementById("istoreFooter");
    if (!mount) return;
    const company = window.iStoreDB ? window.iStoreDB.getCompany() : {};
    const team = company.team || [];

    mount.innerHTML = `
      <footer class="istore-footer pt-5 pb-4 mt-5 no-print">
        <div class="container">
          <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
            <div class="col-lg-4">
              <div class="d-flex align-items-center gap-2 mb-3">
                <span class="istore-brand-mark">iB</span>
                <div>
                  <div class="fw-bold text-white fs-5 lh-1">iStore Borneo</div>
                  <small class="text-secondary">Authenticity and Experience</small>
                </div>
              </div>
              <p class="small text-secondary mb-3">
                Apple Authorized Experience dengan model Online-to-Offline (O2O) berbasis di Banjarmasin sejak 2023. 
                100% produk bergaransi resmi Apple Indonesia dengan IMEI terdaftar CEIR Kemenperin.
              </p>
              <div class="small text-secondary">
                <div><strong>HQ & Gerai Pick-up:</strong> ${company.hq || "Jl. A. Yani Km. 4,5, Banjarmasin"}</div>
                <div><strong>WhatsApp Business:</strong> ${company.phone || "(+62) 895-6053-48119"}</div>
                <div><strong>Email:</strong> ${company.email || "halo@istoreborneo.id"}</div>
              </div>
            </div>
            <div class="col-lg-3 col-md-6">
              <h6 class="text-white fw-bold mb-3">Navigasi E-Business</h6>
              <ul class="list-unstyled small d-flex flex-column gap-2">
                <li><a href="index.html">Beranda & Segmentasi O2O</a></li>
                <li><a href="katalog.html">Katalog 10 Lini iPhone Resmi</a></li>
                <li><a href="pembayaran.html">Keranjang & Checkout Bundling</a></li>
                <li><a href="sukses.html">Nota Digital Resmi & Voucher BORNEO10</a></li>
                <li><a href="about.html">Profil Perusahaan & Tim Pengelola</a></li>
                <li><a href="${window.iStoreDB && window.iStoreDB.isAdmin() ? "admin.html" : "login.html?portal=admin"}" class="text-info">Portal Internal Admin (Khusus Pengelola)</a></li>
              </ul>
            </div>
            <div class="col-lg-5 col-md-6">
              <h6 class="text-white fw-bold mb-3">Struktur Tim Pengelola (Bab I)</h6>
              <div class="row g-2 small">
                ${team
                  .map(
                    (m) => `
                  <div class="col-sm-6">
                    <div class="p-2 rounded-3" style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.07);">
                      <div class="text-white fw-semibold">${m.name}</div>
                      <div class="text-info" style="font-size:0.74rem;">${m.role}</div>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="d-flex flex-wrap justify-content-between align-items-center pt-3 small text-secondary gap-2">
            <div>© 2026 iStore Borneo — Program Studi Sistem Informasi, Universitas Sari Mulia Banjarmasin.</div>
            <div class="d-flex gap-3">
              <span>CEIR Kemenperin Verified</span>
              <span>•</span>
              <span>Service Recovery &lt; 2 Jam</span>
              <span>•</span>
              <span>Garansi DOA Instan</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function ensureImeiModal() {
    if (document.getElementById("globalImeiModal")) return;
    const div = document.createElement("div");
    div.innerHTML = `
      <div class="modal fade" id="globalImeiModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
            <div class="modal-header text-white border-0" style="background:#1C222B;">
              <div>
                <h5 class="modal-title fw-bold mb-0">Verifikasi IMEI CEIR Kemenperin</h5>
                <small class="text-secondary">Cek keaslian IMEI 15-digit atau nomor Nota Digital iStore Borneo</small>
              </div>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <form id="globalImeiForm" class="d-flex gap-2 mb-3">
                <input type="text" id="globalImeiInput" class="form-control" placeholder="Masukkan IMEI 15-digit atau INV-ISB-2026-1001" required />
                <button type="submit" class="btn btn-accent px-4">Cek</button>
              </form>
              <div class="small text-muted mb-3">
                Contoh cepat:
                <button type="button" class="btn btn-link btn-sm p-0 ms-1 text-decoration-none" id="imeiSampleBtn">INV-ISB-2026-1001</button>
              </div>
              <div id="globalImeiResult"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);

    const form = document.getElementById("globalImeiForm");
    const input = document.getElementById("globalImeiInput");
    const resultDiv = document.getElementById("globalImeiResult");

    document.getElementById("imeiSampleBtn").addEventListener("click", () => {
      const txs = window.iStoreDB.getTransactions();
      const sample = txs[txs.length - 1] || txs[0];
      input.value = sample ? sample.imei_ceir : "353912100010015";
      form.dispatchEvent(new Event("submit"));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = window.iStoreDB.verifyImei(input.value);
      if (!res) return;
      if (res.valid) {
        resultDiv.innerHTML = `
          <div class="p-3 rounded-3" style="background:#ECFDF5;border:1px solid #A7F3D0;">
            <div class="d-flex align-items-center gap-2 fw-bold text-success mb-2">
              <span>✓ IMEI TERDAFTAR RESMI CEIR KEMENPERIN</span>
            </div>
            <div class="small text-dark d-flex flex-column gap-1">
              <div><strong>IMEI:</strong> <code>${res.imei}</code></div>
              <div><strong>No. Nota:</strong> ${res.invoice_id}</div>
              <div><strong>Perangkat:</strong> ${res.product}</div>
              <div><strong>Pemilik / Lokasi:</strong> ${res.owner} (${res.city})</div>
              <div><strong>Status Garansi:</strong> ${res.warranty_status}</div>
            </div>
          </div>
        `;
      } else {
        resultDiv.innerHTML = `
          <div class="p-3 rounded-3" style="background:#FEF2F2;border:1px solid #FECACA;">
            <div class="fw-bold text-danger mb-1">✕ IMEI Tidak Terdaftar</div>
            <div class="small text-danger">${res.message}</div>
          </div>
        `;
      }
    });
  }

  function openImeiModal(prefillValue = "") {
    ensureImeiModal();
    const input = document.getElementById("globalImeiInput");
    const resultDiv = document.getElementById("globalImeiResult");
    resultDiv.innerHTML = "";
    if (prefillValue) {
      input.value = prefillValue;
    } else {
      input.value = "";
    }
    const modal = new bootstrap.Modal(document.getElementById("globalImeiModal"));
    modal.show();
    if (prefillValue) {
      setTimeout(() => {
        document.getElementById("globalImeiForm").dispatchEvent(new Event("submit"));
      }, 180);
    }
  }

  window.addEventListener("istore:cart-updated", updateCartBadge);

  window.iStoreUI = {
    renderNavbar,
    renderFooter,
    updateCartBadge,
    showToast,
    openImeiModal,
  };
})(window);
