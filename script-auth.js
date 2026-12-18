document.addEventListener("DOMContentLoaded", function () {
  if (window.iStoreUI) {
    iStoreUI.renderNavbar("login");
    iStoreUI.renderFooter();
  }

  const tabCustomerBtn = document.getElementById("tabCustomerBtn");
  const tabAdminBtn = document.getElementById("tabAdminBtn");
  const customerForm = document.getElementById("customerLoginForm");
  const adminForm = document.getElementById("adminLoginForm");

  function setPortalMode(mode) {
    const isAdminTab = mode === "admin";
    customerForm.classList.toggle("d-none", isAdminTab);
    adminForm.classList.toggle("d-none", !isAdminTab);
    tabCustomerBtn.classList.toggle("btn-midnight", !isAdminTab);
    tabCustomerBtn.classList.toggle("btn-outline-slate", isAdminTab);
    tabAdminBtn.classList.toggle("btn-midnight", isAdminTab);
    tabAdminBtn.classList.toggle("btn-outline-slate", !isAdminTab);
  }

  if (tabCustomerBtn && tabAdminBtn) {
    tabCustomerBtn.addEventListener("click", () => setPortalMode("customer"));
    tabAdminBtn.addEventListener("click", () => setPortalMode("admin"));
    const portalParam = new URLSearchParams(window.location.search).get("portal");
    setPortalMode(portalParam === "admin" ? "admin" : "customer");
  }

  // 1. CUSTOMER LOGIN (Strictly role: "customer" — never grants admin access)
  if (customerForm) {
    customerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("custUsername").value.trim();
      const password = document.getElementById("custPassword").value;

      // Built-in demo customer account
      if (username.toLowerCase() === "pembeli" && password === "123456") {
        iStoreDB.setCurrentUser({
          username: "pembeli",
          name: "Rizky Pratama",
          kota: "Banjarmasin",
          role: "customer",
        });
        iStoreUI.showToast("Masuk sebagai Pembeli berhasil!", "success");
        setTimeout(() => (window.location.href = "index.html"), 400);
        return;
      }

      const users = JSON.parse(localStorage.getItem("users")) || [];
      const user = users.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );

      if (user) {
        iStoreDB.setCurrentUser({
          username: user.username,
          name: user.username,
          kota: user.kota || "Banjarmasin",
          role: "customer",
        });
        iStoreUI.showToast("Login Pembeli berhasil!", "success");
        setTimeout(() => (window.location.href = "index.html"), 400);
      } else {
        iStoreUI.showToast("Username atau password pembeli salah. Coba demo: pembeli / 123456.", "danger");
      }
    });
  }

  // 2. INTERNAL ADMIN PORTAL LOGIN (Strictly verifies internal admin credentials)
  const ADMIN_ACCOUNTS = {
    admin: { pass: "admin123", name: "Muhammad Bayu Saputra", title: "Direktur Utama" },
    dimas: { pass: "admin123", name: "Dimas Pratama", title: "Manajer Keuangan" },
    sinta: { pass: "admin123", name: "Sinta Amalia", title: "Operasional & Layanan" },
    aldi: { pass: "admin123", name: "Aldi Ramadhan", title: "Operasional & Layanan" },
  };

  if (adminForm) {
    adminForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("adminUsername").value.trim().toLowerCase();
      const password = document.getElementById("adminPassword").value;

      const acct = ADMIN_ACCOUNTS[username];
      if (acct && acct.pass === password) {
        iStoreDB.setCurrentUser({
          username,
          name: acct.name,
          title: acct.title,
          role: "admin",
        });
        iStoreUI.showToast(`Selamat datang, ${acct.name} (${acct.title})! Membuka Dashboard Admin...`, "success");
        setTimeout(() => (window.location.href = "admin.html"), 450);
      } else {
        iStoreUI.showToast("Kredensial Admin tidak valid. Gunakan akun pengelola resmi (contoh: admin / admin123).", "danger");
      }
    });
  }
});
