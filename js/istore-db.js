/**
 * iStore Borneo — Unified E-Business Data, CRM RFM, ERP & FOMO OCTAVE Allegro Engine
 * Sinkron 100% dengan Laporan Akhir Bab I–IV (Single Source of Truth)
 */
(function (window) {
  "use strict";

  const STORAGE_KEYS = {
    VERSION: "istore_db_version",
    PRODUCTS: "istore_products",
    ACCESSORIES: "istore_accessories",
    CUSTOMERS: "istore_customers",
    TRANSACTIONS: "istore_transactions",
    CART: "istore_cart",
    FOMO: "istore_fomo_config",
    CAMPAIGN_LOGS: "istore_crm_campaigns",
    LAST_INVOICE: "istore_last_invoice_id",
    VOUCHER_APPLIED: "istore_voucher_applied",
    USER_SESSION: "istore_user_session",
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatRupiah(amount) {
    const n = Math.round(Number(amount) || 0);
    return "Rp " + n.toLocaleString("id-ID");
  }

  function formatCompactRupiah(amount) {
    const n = Number(amount) || 0;
    if (n >= 1e9) return "Rp " + (n / 1e9).toFixed(2).replace(".", ",") + " M";
    if (n >= 1e6) return "Rp " + (n / 1e6).toFixed(1).replace(".", ",") + " jt";
    return formatRupiah(n);
  }

  function formatDateWITA(isoString) {
    if (!isoString) return "-";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    // Parse WITA (+08:00) consistently
    const utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
    const wita = new Date(utcMs + 8 * 3600000);
    const dd = String(wita.getDate()).padStart(2, "0");
    const mm = months[wita.getMonth()];
    const yyyy = wita.getFullYear();
    const hh = String(wita.getHours()).padStart(2, "0");
    const mi = String(wita.getMinutes()).padStart(2, "0");
    return `${dd} ${mm} ${yyyy}, ${hh}:${mi} WITA`;
  }

  function initDB(forceReset = false) {
    const seed = window.ISTORE_SEED_DATA;
    if (!seed) {
      console.error("ISTORE_SEED_DATA tidak ditemukan. Pastikan js/seed-data.js dimuat sebelum js/istore-db.js");
      return;
    }
    const storedVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
    const hasTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (forceReset || storedVersion !== seed.version || !hasTx) {
      localStorage.setItem(STORAGE_KEYS.VERSION, seed.version);
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(clone(seed.products)));
      localStorage.setItem(STORAGE_KEYS.ACCESSORIES, JSON.stringify(clone(seed.accessories)));
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(clone(seed.customers)));
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(clone(seed.transactions)));
      localStorage.setItem(STORAGE_KEYS.FOMO, JSON.stringify(clone(seed.fomoConfig)));
      if (!localStorage.getItem(STORAGE_KEYS.CAMPAIGN_LOGS) || forceReset) {
        localStorage.setItem(
          STORAGE_KEYS.CAMPAIGN_LOGS,
          JSON.stringify([
            {
              id: "CMP-001",
              segment: "Pelanggan Lama Aktif (High RFM / VIP)",
              channel: "WhatsApp Business VIP",
              message: "Prioritas Pre-Order iPhone 17 Pro + Voucher BORNEO10",
              sentCount: 24,
              sentAt: "2026-11-28T10:15:00+08:00",
            },
            {
              id: "CMP-002",
              segment: "Pelanggan Pasif / At-Risk (>60 Hari)",
              channel: "Email & WhatsApp Otomatis",
              message: "Reaktivasi Ekosistem Apple: Diskon 10% MagSafe & Adaptor (BORNEO10)",
              sentCount: 19,
              sentAt: "2026-11-29T19:00:00+08:00",
            },
          ])
        );
      }
      if (forceReset) {
        localStorage.removeItem(STORAGE_KEYS.CART);
        localStorage.removeItem(STORAGE_KEYS.VOUCHER_APPLIED);
      }
    }
  }

  function getCompany() {
    return window.ISTORE_SEED_DATA ? window.ISTORE_SEED_DATA.company : {};
  }

  function getProducts() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
  }

  function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  function getProductById(id) {
    return getProducts().find((p) => p.id === id) || null;
  }

  function getAccessories() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACCESSORIES)) || [];
  }

  function saveAccessories(accessories) {
    localStorage.setItem(STORAGE_KEYS.ACCESSORIES, JSON.stringify(accessories));
  }

  function getCustomers() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) || [];
  }

  function saveCustomers(customers) {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }

  function getTransactions() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
  }

  function saveTransactions(txs) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txs));
  }

  function getTransactionByInvoice(invoiceId) {
    return getTransactions().find((t) => t.invoice_id === invoiceId) || null;
  }

  function getFomoConfig() {
    initDB();
    return (
      JSON.parse(localStorage.getItem(STORAGE_KEYS.FOMO)) || {
        mitigationEnabled: false,
        maxUnitPerAccount: 2,
        weeklyStockThresholdPct: 40,
        clickSurgeThresholdPct: 150,
        monitoredSkuId: "IP17P-256",
        substituteSkuIds: ["IP16P-128", "IP15-256"],
      }
    );
  }

  function saveFomoConfig(cfg) {
    localStorage.setItem(STORAGE_KEYS.FOMO, JSON.stringify(cfg));
    return cfg;
  }

  function isProductFomoAlert(product) {
    const cfg = getFomoConfig();
    if (!product) return false;
    return (
      product.weeklyAbsorptionPct > cfg.weeklyStockThresholdPct ||
      product.clickSurgePct > cfg.clickSurgeThresholdPct ||
      product.fomoActive === true
    );
  }

  function isFomoMitigationActiveFor(productId) {
    const cfg = getFomoConfig();
    if (!cfg.mitigationEnabled) return false;
    const prod = getProductById(productId);
    return isProductFomoAlert(prod);
  }

  // ---------------------------------------------------------
  // REVIEWS & RATINGS (Computed live from transactions)
  // ---------------------------------------------------------
  function getProductReviews(productId) {
    const txs = getTransactions();
    return txs
      .filter((t) => t.primary_product_id === productId && t.rating != null && t.review_text)
      .map((t) => ({
        invoice_id: t.invoice_id,
        customer_name: t.customer_name,
        city: t.city,
        occupation: t.occupation,
        rating: t.rating,
        review_text: t.review_text,
        imei_ceir: t.imei_ceir,
        created_at: t.created_at,
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  function getProductRatingStats(productId) {
    const reviews = getProductReviews(productId);
    if (reviews.length === 0) return { avg: 4.9, count: 0 };
    const sum = reviews.reduce((s, r) => s + Number(r.rating), 0);
    return { avg: sum / reviews.length, count: reviews.length };
  }

  function addVerifiedReview(invoiceId, rating, reviewText) {
    const txs = getTransactions();
    const idx = txs.findIndex((t) => t.invoice_id === invoiceId);
    if (idx === -1) return { ok: false, error: "Nomor invoice tidak ditemukan." };
    txs[idx].rating = Number(rating);
    txs[idx].review_text = reviewText.trim();
    saveTransactions(txs);
    return { ok: true, transaction: txs[idx] };
  }

  // ---------------------------------------------------------
  // IMEI CEIR VERIFICATION
  // ---------------------------------------------------------
  function verifyImei(query) {
    const clean = (query || "").trim().toUpperCase();
    if (!clean) return null;
    const txs = getTransactions();
    const found = txs.find(
      (t) =>
        (t.imei_ceir && t.imei_ceir.toUpperCase() === clean) ||
        (t.invoice_id && t.invoice_id.toUpperCase() === clean)
    );
    if (found) {
      return {
        valid: true,
        source: "CEIR Kemenperin & Database Resmi iStore Borneo",
        imei: found.imei_ceir,
        invoice_id: found.invoice_id,
        product: found.primary_product_name,
        owner: found.customer_name,
        city: found.city,
        purchase_date: formatDateWITA(found.created_at),
        warranty_status: "Aktif — Garansi Resmi Apple Indonesia (1 Tahun) + Proteksi DOA Instan",
      };
    }
    // Accept valid 15-digit Apple TAC format starting with 35 as registered demo check
    if (/^35\d{13}$/.test(clean)) {
      return {
        valid: true,
        source: "CEIR Kemenperin (Apple Authorized Distributor Indonesia)",
        imei: clean,
        invoice_id: "Terdaftar Resmi",
        product: "Perangkat iPhone Resmi Apple Indonesia",
        owner: "Unit Stok Resmi iStore Borneo",
        city: "Banjarmasin HQ",
        purchase_date: "Terverifikasi Batch Distribusi 2026",
        warranty_status: "IMEI Aman Anti-Blokir — Garansi Resmi Aktif saat Aktivasi",
      };
    }
    return {
      valid: false,
      imei: clean,
      message: "IMEI tidak terdaftar dalam database CEIR iStore Borneo. Waspadai perangkat tidak resmi (black market).",
    };
  }

  // ---------------------------------------------------------
  // CART & BUNDLING ENGINE
  // ---------------------------------------------------------
  function getCart() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || [];
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("istore:cart-updated", { detail: { cart } }));
  }

  function getCartCount() {
    return getCart().reduce((s, item) => s + (item.qty || 1), 0);
  }

  function addToCart(itemId, color = null, qty = 1) {
    const prod = getProductById(itemId);
    const acc = getAccessories().find((a) => a.id === itemId);
    const source = prod || acc;
    if (!source) return { ok: false, message: "Produk tidak ditemukan." };

    const cart = getCart();
    const chosenColor = color || (prod ? prod.colors[0] : "Original Apple");

    // Check stock & FOMO purchase limit (max 1-2 units per account)
    const currentTotalForSku = cart
      .filter((c) => c.id === source.id)
      .reduce((s, c) => s + c.qty, 0);

    if (prod && isFomoMitigationActiveFor(prod.id)) {
      const maxLimit = getFomoConfig().maxUnitPerAccount || 2;
      if (currentTotalForSku + qty > maxLimit) {
        return {
          ok: false,
          fomoBlocked: true,
          message: `Mitigasi FOMO OCTAVE Allegro Aktif: Pembelian ${prod.name} dibatasi maksimal ${maxLimit} unit per akun terverifikasi. Pertimbangkan alternatif serupa (iPhone 16 Pro / iPhone 15 Bundling -8%).`,
        };
      }
    }

    if (currentTotalForSku + qty > source.stock) {
      return {
        ok: false,
        message: `Stok ERP tersedia untuk ${source.name} hanya ${source.stock} unit.`,
      };
    }

    const existing = cart.find((c) => c.id === source.id && c.color === chosenColor);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: source.id,
        name: source.name,
        color: chosenColor,
        qty: qty,
        price: source.price,
        category: source.category,
        image: source.image,
      });
    }
    saveCart(cart);
    return { ok: true, cart, message: `${source.name} berhasil ditambahkan ke keranjang.` };
  }

  function updateCartQty(index, delta) {
    const cart = getCart();
    if (!cart[index]) return { ok: false };
    const item = cart[index];
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      cart.splice(index, 1);
      saveCart(cart);
      return { ok: true, cart };
    }
    if (item.category === "iphone" && isFomoMitigationActiveFor(item.id)) {
      const maxLimit = getFomoConfig().maxUnitPerAccount || 2;
      const otherSameSku = cart
        .filter((c, i) => i !== index && c.id === item.id)
        .reduce((s, c) => s + c.qty, 0);
      if (otherSameSku + nextQty > maxLimit) {
        return {
          ok: false,
          message: `Batas Mitigasi FOMO aktif: maksimal ${maxLimit} unit ${item.name} per akun.`,
        };
      }
    }
    const source = getProductById(item.id) || getAccessories().find((a) => a.id === item.id);
    if (source && nextQty > source.stock) {
      return { ok: false, message: `Stok ERP tersisa ${source.stock} unit.` };
    }
    item.qty = nextQty;
    saveCart(cart);
    return { ok: true, cart };
  }

  function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
  }

  function calculateCartTotals(voucherCode = "") {
    const cart = getCart();
    const hasIphone = cart.some((c) => c.category === "iphone");
    const accessories = cart.filter((c) => c.category === "accessory");
    const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const accSubtotal = accessories.reduce((s, c) => s + c.price * c.qty, 0);

    // Bundling discount 6%-9% automatically when combining iPhone + accessory
    let bundleDiscountPct = 0;
    let bundleDiscount = 0;
    if (hasIphone && accessories.length > 0) {
      const totalAccCount = accessories.reduce((s, c) => s + c.qty, 0);
      bundleDiscountPct = totalAccCount >= 2 ? 9 : 8; // 8% for 1 accessory, 9% for 2+
      bundleDiscount = Math.round((accSubtotal * bundleDiscountPct) / 100 / 1000) * 1000;
    }

    // Optional BORNEO10 repeat-order voucher (Rp 200.000 off or 10% on accessories)
    let voucherDiscount = 0;
    const cleanVoucher = (voucherCode || "").trim().toUpperCase();
    if (cleanVoucher === "BORNEO10" && subtotal > 0) {
      voucherDiscount = accSubtotal > 0 ? Math.max(150000, Math.round((accSubtotal * 0.1) / 1000) * 1000) : 200000;
    }

    const totalDiscount = bundleDiscount + voucherDiscount;
    const grandTotal = Math.max(0, subtotal - totalDiscount);
    const monthlyInstallment12 = Math.round(grandTotal / 12);

    return {
      cart,
      hasIphone,
      hasBundling: hasIphone && accessories.length > 0,
      subtotal,
      accSubtotal,
      bundleDiscountPct,
      bundleDiscount,
      voucherCode: voucherDiscount > 0 ? "BORNEO10" : "",
      voucherDiscount,
      totalDiscount,
      grandTotal,
      monthlyInstallment12,
    };
  }

  // ---------------------------------------------------------
  // COMPLETE CHECKOUT -> CREATE TRANSACTION + DEDUCT ERP STOCK
  // ---------------------------------------------------------
  function completeCheckout(formData) {
    const totals = calculateCartTotals(formData.voucherCode || "");
    if (totals.cart.length === 0) {
      return { ok: false, message: "Keranjang belanja kosong." };
    }

    // Re-validate ERP stock & FOMO limits before committing
    const products = getProducts();
    const accessories = getAccessories();
    const cfg = getFomoConfig();

    for (const item of totals.cart) {
      if (item.category === "iphone") {
        const p = products.find((x) => x.id === item.id);
        if (!p || p.stock < item.qty) {
          return { ok: false, message: `Stok ERP untuk ${item.name} tidak mencukupi.` };
        }
        if (cfg.mitigationEnabled && isProductFomoAlert(p) && item.qty > (cfg.maxUnitPerAccount || 2)) {
          return {
            ok: false,
            message: `Batas Mitigasi FOMO aktif: maks. ${cfg.maxUnitPerAccount} unit untuk ${p.name}.`,
          };
        }
      } else {
        const a = accessories.find((x) => x.id === item.id);
        if (!a || a.stock < item.qty) {
          return { ok: false, message: `Stok aksesoris ${item.name} tidak mencukupi.` };
        }
      }
    }

    // Deduct stock from ERP
    for (const item of totals.cart) {
      if (item.category === "iphone") {
        const p = products.find((x) => x.id === item.id);
        p.stock = Math.max(0, p.stock - item.qty);
        // Recalculate weekly absorption dynamically
        if (p.initialStock > 0) {
          const absorbed = Math.min(95, Math.round(((p.initialStock - p.stock) / p.initialStock) * 75));
          p.weeklyAbsorptionPct = Math.max(p.weeklyAbsorptionPct, absorbed);
        }
      } else {
        const a = accessories.find((x) => x.id === item.id);
        a.stock = Math.max(0, a.stock - item.qty);
      }
    }
    saveProducts(products);
    saveAccessories(accessories);

    // Match or create customer in CRM
    const customers = getCustomers();
    const txs = getTransactions();
    const existingCust = customers.find(
      (c) =>
        c.name.toLowerCase() === (formData.customer_name || "").trim().toLowerCase() ||
        (formData.email && c.email.toLowerCase() === formData.email.trim().toLowerCase())
    );

    const ageNum = Number(formData.age) || 28;
    const ageGroup =
      ageNum <= 24 ? "18–24 thn (Gen Z)" : ageNum <= 34 ? "25–34 thn (Milenial)" : "35–60 thn (Dewasa)";

    const city = (formData.city || "Banjarmasin").trim();
    const region = inferRegion(city);

    let customerId;
    let customerType = "Pelanggan Baru";
    if (existingCust) {
      customerId = existingCust.customer_id;
      customerType = "Pelanggan Lama";
    } else {
      customerId = `CRM-${String(customers.length + 1).padStart(3, "0")}`;
      customers.push({
        customer_id: customerId,
        name: formData.customer_name.trim(),
        gender: formData.gender || "Laki-laki",
        age: ageNum,
        age_group: ageGroup,
        occupation: formData.occupation || "Kreatif & Hiburan",
        sub_role: formData.occupation || "Pelanggan Digital",
        region,
        city,
        email: formData.email || `${customerId.toLowerCase()}@email.id`,
        phone: formData.phone || "081200000000",
      });
      saveCustomers(customers);
    }

    // Generate next invoice number
    const maxSeq = txs.reduce((m, t) => {
      const match = (t.invoice_id || "").match(/(\d+)$/);
      return match ? Math.max(m, parseInt(match[1], 10)) : m;
    }, 1000);
    const invoiceId = `INV-ISB-2026-${maxSeq + 1}`;

    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const wita = new Date(utcMs + 8 * 3600000);
    // Keep within 2026 calendar for seamless chart integration
    const isoWita = `${wita.getFullYear()}-${String(wita.getMonth() + 1).padStart(2, "0")}-${String(
      wita.getDate()
    ).padStart(2, "0")}T${String(wita.getHours()).padStart(2, "0")}:${String(wita.getMinutes()).padStart(
      2,
      "0"
    )}:${String(wita.getSeconds()).padStart(2, "0")}+08:00`;

    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const mainItem = totals.cart.find((c) => c.category === "iphone") || totals.cart[0];
    const randImei = `35391210${String(maxSeq + 1).padStart(6, "0")}${Math.floor(Math.random() * 10)}`;

    const shippingMap = {
      "Banjarmasin & Banjarbaru": 75000,
      Jabodetabek: 125000,
      "Jawa Barat": 135000,
      "Kota Besar Lain": 150000,
    };
    const shippingFeeOrig = shippingMap[region] || 125000;
    const isFreeShipping = formData.free_shipping !== false; // default O2O & Kurir GPS gratis ongkir
    const freeShipSubsidy = isFreeShipping ? shippingFeeOrig : 0;
    const shippingFeePaid = shippingFeeOrig - freeShipSubsidy;
    const finalNetPayment = totals.grandTotal + shippingFeePaid;
    const discountPct = totals.subtotal > 0 ? Number(((totals.totalDiscount / totals.subtotal) * 100).toFixed(2)) : 0;
    const promoCategory =
      totals.totalDiscount > 0 && freeShipSubsidy > 0
        ? "Kombinasi Diskon + Gratis Ongkir"
        : totals.totalDiscount > 0
        ? "Diskon Saja"
        : freeShipSubsidy > 0
        ? "Gratis Ongkir Saja"
        : "Harga Normal (Tanpa Promo)";
    const normGender = normalizeGender(formData.gender);

    const newTx = {
      invoice_id: invoiceId,
      customer_id: customerId,
      customer_name: formData.customer_name.trim(),
      gender: normGender,
      age: ageNum,
      age_group: ageGroup,
      occupation: formData.occupation || "Kreatif & Hiburan",
      sub_role: formData.occupation || "Pelanggan Digital",
      region,
      city,
      address: formData.address || (formData.delivery_method === "Pick-up Gerai Banjarmasin" ? "Ambil di Gerai iStore Borneo Banjarmasin" : city),
      email: formData.email || "",
      phone: formData.phone || "",
      items: clone(totals.cart),
      primary_product_id: mainItem.id,
      primary_product_name: mainItem.name,
      product_name: mainItem.name,
      qty: mainItem.qty || 1,
      unit_price: mainItem.price || 0,
      has_bundling: totals.hasBundling,
      subtotal: totals.subtotal,
      discount: totals.totalDiscount,
      discount_amount: totals.totalDiscount,
      discount_percent: discountPct,
      shipping_fee_original: shippingFeeOrig,
      free_shipping_subsidy: freeShipSubsidy,
      shipping_fee_paid: shippingFeePaid,
      promo_category: promoCategory,
      net_payment: finalNetPayment,
      total_amount: finalNetPayment,
      payment_method: formData.payment_method || "Virtual Account (VA)",
      delivery_method: formData.delivery_method || "Pick-up Gerai Banjarmasin",
      imei_ceir: randImei,
      status: "LUNAS",
      customer_type: customerType,
      voucher_code: "BORNEO10",
      applied_voucher: totals.voucherCode,
      rating: null,
      review_text: "",
      created_at: isoWita,
      hour_wita: wita.getHours(),
      month_key: `${wita.getFullYear()}-${String(wita.getMonth() + 1).padStart(2, "0")}`,
      month_label: `${months[wita.getMonth()]} ${wita.getFullYear()}`,
    };

    txs.push(newTx);
    saveTransactions(txs);
    localStorage.setItem(STORAGE_KEYS.LAST_INVOICE, invoiceId);
    clearCart();

    return { ok: true, transaction: newTx };
  }

  function normalizeGender(g) {
    const s = String(g || "").toLowerCase();
    if (s.includes("wanita") || s.includes("perempuan") || s === "p" || s === "f") return "Wanita";
    return "Pria";
  }

  function inferRegion(city) {
    const c = (city || "").toLowerCase();
    if (c.includes("banjarmasin") || c.includes("banjarbaru") || c.includes("martapura") || c.includes("kalimantan")) {
      return "Banjarmasin & Banjarbaru";
    }
    if (
      c.includes("jakarta") ||
      c.includes("depok") ||
      c.includes("tangerang") ||
      c.includes("bekasi") ||
      c.includes("bogor")
    ) {
      return "Jabodetabek";
    }
    if (c.includes("bandung") || c.includes("garut") || c.includes("tasikmalaya") || c.includes("cimahi")) {
      return "Jawa Barat";
    }
    return "Kota Besar Lain";
  }

  // ---------------------------------------------------------
  // DYNAMIC ADMIN ANALYTICS (100% Computed from Transactions)
  // ---------------------------------------------------------
  function computeAnalytics() {
    const txs = getTransactions();
    const customers = getCustomers();
    const products = getProducts();
    const totalTx = txs.length;
    const totalOmzet = txs.reduce((s, t) => s + (Number(t.total_amount) || 0), 0);
    const avgAov = totalTx > 0 ? Math.round(totalOmzet / totalTx) : 0;

    const returningTx = txs.filter((t) => t.customer_type === "Pelanggan Lama").length;
    const newTx = totalTx - returningTx;
    const retentionPct = totalTx > 0 ? Number(((returningTx / totalTx) * 100).toFixed(1)) : 0;
    const acquisitionPct = totalTx > 0 ? Number(((newTx / totalTx) * 100).toFixed(1)) : 0;

    // Distributions
    const countBy = (key) => {
      const map = {};
      txs.forEach((t) => {
        const val = t[key] || "Lainnya";
        map[val] = (map[val] || 0) + 1;
      });
      return map;
    };

    const genderDist = countBy("gender");
    const ageDist = countBy("age_group");
    const occDist = countBy("occupation");
    const regionDist = countBy("region");

    // AOV per occupation segment
    const occOrder = [
      "Akademisi / Mahasiswa & Umum",
      "Korporat & IT",
      "Kreatif & Hiburan",
      "Pengusaha & Investor",
    ];
    const aovBySegment = occOrder.map((occ) => {
      const list = txs.filter((t) => t.occupation === occ);
      const sum = list.reduce((s, t) => s + t.total_amount, 0);
      return {
        segment: occ,
        count: list.length,
        aov: list.length > 0 ? Math.round(sum / list.length) : 0,
      };
    });

    // Peak Hours WITA buckets
    const hourBuckets = {
      "09.00–11.00": 0,
      "11.00–14.00 (Siang)": 0,
      "14.00–19.00": 0,
      "19.00–22.00 (Puncak)": 0,
      "22.00–24.00": 0,
    };
    txs.forEach((t) => {
      const h = Number(t.hour_wita);
      if (h >= 19 && h < 22) hourBuckets["19.00–22.00 (Puncak)"]++;
      else if (h >= 11 && h < 14) hourBuckets["11.00–14.00 (Siang)"]++;
      else if (h >= 9 && h < 11) hourBuckets["09.00–11.00"]++;
      else if (h >= 14 && h < 19) hourBuckets["14.00–19.00"]++;
      else hourBuckets["22.00–24.00"]++;
    });

    // Monthly Trend (Jun–Nov 2026 + Dec if live checkout happens!)
    const monthKeys = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
    const monthNames = {
      "2026-06": "Jun 2026",
      "2026-07": "Jul 2026",
      "2026-08": "Agu 2026",
      "2026-09": "Sep 2026",
      "2026-10": "Okt 2026",
      "2026-11": "Nov 2026",
      "2026-12": "Des 2026",
    };
    if (txs.some((t) => t.month_key === "2026-12")) {
      monthKeys.push("2026-12");
    }
    const monthlyTrend = monthKeys.map((mk) => {
      const list = txs.filter((t) => t.month_key === mk);
      const lama = list.filter((t) => t.customer_type === "Pelanggan Lama").length;
      const baru = list.length - lama;
      const omzet = list.reduce((s, t) => s + t.total_amount, 0);
      return { month_key: mk, label: monthNames[mk] || mk, lama, baru, total: list.length, omzet };
    });

    // RFM Customer Segmentation (Reference date = 2026-12-16)
    const refDate = new Date("2026-12-16T23:59:59+08:00");
    const custTxMap = {};
    txs.forEach((t) => {
      if (!custTxMap[t.customer_id]) custTxMap[t.customer_id] = [];
      custTxMap[t.customer_id].push(t);
    });

    const rfmProfiles = customers.map((c) => {
      const list = (custTxMap[c.customer_id] || []).sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
      const freq = list.length;
      const monetary = list.reduce((s, t) => s + t.total_amount, 0);
      const lastTx = list[0];
      const recencyDays = lastTx
        ? Math.max(0, Math.floor((refDate - new Date(lastTx.created_at)) / (1000 * 3600 * 24)))
        : 999;

      let rfmSegment = "Prospek / Baru";
      if ((freq >= 2 && monetary >= 20000000) || (monetary >= 24000000 && recencyDays <= 60)) {
        rfmSegment = "High RFM / VIP";
      } else if (recencyDays > 60) {
        rfmSegment = "Pasif / At-Risk (>60 Hari)";
      }

      return {
        ...c,
        frequency: freq,
        monetary,
        recencyDays,
        lastPurchaseDate: lastTx ? lastTx.created_at : null,
        lastProduct: lastTx ? lastTx.primary_product_name : "-",
        rfmSegment,
      };
    });

    const rfmCounts = {
      "High RFM / VIP": rfmProfiles.filter((p) => p.rfmSegment === "High RFM / VIP").length,
      "Pasif / At-Risk (>60 Hari)": rfmProfiles.filter((p) => p.rfmSegment === "Pasif / At-Risk (>60 Hari)").length,
      "Prospek / Baru": rfmProfiles.filter((p) => p.rfmSegment === "Prospek / Baru").length,
    };

    // SKU sales count from live transactions
    const skuSales = {};
    txs.forEach((t) => {
      t.items.forEach((it) => {
        if (it.category === "iphone") {
          skuSales[it.id] = (skuSales[it.id] || 0) + (it.qty || 1);
        }
      });
    });

    const erpProducts = products.map((p) => ({
      ...p,
      soldInDataset: skuSales[p.id] || 0,
      fomoStatus: isProductFomoAlert(p) ? "WASPADA" : "NORMAL",
    }));

    // ---------------------------------------------------------
    // ADVANCED ANALYTICS (Single Source of Truth with Bab IV 4.6)
    // ---------------------------------------------------------
    const totalUnitsAll = txs.reduce((s, t) => s + (Number(t.qty) || 1), 0);
    const totalGrossAll = txs.reduce((s, t) => s + (Number(t.subtotal) || 0), 0);
    const totalDiscountAll = txs.reduce((s, t) => s + (Number(t.discount_amount ?? t.discount) || 0), 0);
    const totalShipOrigAll = txs.reduce((s, t) => s + (Number(t.shipping_fee_original) || 0), 0);
    const totalFreeShipSubAll = txs.reduce((s, t) => s + (Number(t.free_shipping_subsidy) || 0), 0);
    const totalNetAll = txs.reduce((s, t) => s + (Number(t.net_payment ?? t.total_amount) || 0), 0);

    // 1. Nota Pembayaran per Produk (10 Lini iPhone)
    const prodRecapMap = {};
    products.forEach((p) => {
      prodRecapMap[p.id] = {
        id: p.id,
        name: p.name,
        shortName: p.shortName || p.name,
        image: p.image,
        unitPrice: p.price,
        segment: p.segment,
        txCount: 0,
        unitsSold: 0,
        grossSubtotal: 0,
        totalDiscount: 0,
        totalFreeShippingSubsidy: 0,
        netPayment: 0,
        invoices: [],
      };
    });

    txs.forEach((t) => {
      const pid = t.primary_product_id;
      if (!prodRecapMap[pid]) return;
      const rec = prodRecapMap[pid];
      rec.txCount += 1;
      rec.unitsSold += Number(t.qty) || 1;
      rec.grossSubtotal += Number(t.subtotal) || 0;
      rec.totalDiscount += Number(t.discount_amount ?? t.discount) || 0;
      rec.totalFreeShippingSubsidy += Number(t.free_shipping_subsidy) || 0;
      rec.netPayment += Number(t.net_payment ?? t.total_amount) || 0;
      rec.invoices.push(t);
    });

    const productPaymentRecap = Object.values(prodRecapMap)
      .map((r) => ({
        ...r,
        unitSharePct: totalUnitsAll > 0 ? Number(((r.unitsSold / totalUnitsAll) * 100).toFixed(1)) : 0,
        paymentSharePct: totalNetAll > 0 ? Number(((r.netPayment / totalNetAll) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.netPayment - a.netPayment);

    // 2. Peringkat Produk Terlaris (Ranking Penjualan by Units Sold)
    const productSalesRanking = productPaymentRecap
      .slice()
      .sort((a, b) => b.unitsSold - a.unitsSold || b.netPayment - a.netPayment)
      .map((r, idx) => ({ ...r, rank: idx + 1, isTop3: idx < 3 }));

    // 3. Automatic Analysis Narrative for Grafik Pembayaran per Produk
    const topRev = productPaymentRecap[0];
    const secondRev = productPaymentRecap[1];
    const topVol = productSalesRanking[0];
    const secondVol = productSalesRanking[1];
    const paymentAnalysis = {
      topRevenueProduct: topRev,
      secondRevenueProduct: secondRev,
      topVolumeProduct: topVol,
      secondVolumeProduct: secondVol,
      top2RevenueSharePct: Number((((topRev.netPayment + secondRev.netPayment) / (totalNetAll || 1)) * 100).toFixed(1)),
      top3VolumeSharePct: Number(
        (
          ((productSalesRanking[0].unitsSold +
            productSalesRanking[1].unitsSold +
            productSalesRanking[2].unitsSold) /
            (totalUnitsAll || 1)) *
          100
        ).toFixed(1)
      ),
    };

    // 4. Perhitungan & Perbandingan Diskon vs. Gratis Ongkir (4 Skema)
    const promoOrder = [
      "Kombinasi Diskon + Gratis Ongkir",
      "Diskon Saja",
      "Gratis Ongkir Saja",
      "Harga Normal (Tanpa Promo)",
    ];
    const promoComparison = promoOrder.map((cat) => {
      const list = txs.filter((t) => {
        if (t.promo_category) return t.promo_category === cat;
        const d = Number(t.discount_amount ?? t.discount) || 0;
        const f = Number(t.free_shipping_subsidy) || 0;
        const inferred =
          d > 0 && f > 0
            ? "Kombinasi Diskon + Gratis Ongkir"
            : d > 0
            ? "Diskon Saja"
            : f > 0
            ? "Gratis Ongkir Saja"
            : "Harga Normal (Tanpa Promo)";
        return inferred === cat;
      });
      const txCount = list.length;
      const totalDisc = list.reduce((s, t) => s + (Number(t.discount_amount ?? t.discount) || 0), 0);
      const totalShipSub = list.reduce((s, t) => s + (Number(t.free_shipping_subsidy) || 0), 0);
      const totalPromoCost = totalDisc + totalShipSub;
      const netRev = list.reduce((s, t) => s + (Number(t.net_payment ?? t.total_amount) || 0), 0);
      const aov = txCount > 0 ? Math.round(netRev / txCount) : 0;
      const promoRatioPct = netRev > 0 ? Number(((totalPromoCost / netRev) * 100).toFixed(2)) : 0;
      const estNetMarginPct = Number((10 - promoRatioPct).toFixed(2));
      return {
        category: cat,
        txCount,
        txSharePct: totalTx > 0 ? Number(((txCount / totalTx) * 100).toFixed(1)) : 0,
        aov,
        totalDiscount: totalDisc,
        totalShippingSubsidy: totalShipSub,
        totalPromoCost,
        netRevenue: netRev,
        promoRatioPct,
        estNetMarginPct,
      };
    });

    // 5. Perhitungan Transaksi per Gender Terpisah (Pria & Wanita)
    function computeGenderBlock(genderLabel) {
      const list = txs.filter((t) => normalizeGender(t.gender) === genderLabel);
      const txCount = list.length;
      const unitsSold = list.reduce((s, t) => s + (Number(t.qty) || 1), 0);
      const grossSubtotal = list.reduce((s, t) => s + (Number(t.subtotal) || 0), 0);
      const totalDiscount = list.reduce((s, t) => s + (Number(t.discount_amount ?? t.discount) || 0), 0);
      const totalFreeShippingSubsidy = list.reduce((s, t) => s + (Number(t.free_shipping_subsidy) || 0), 0);
      const netPayment = list.reduce((s, t) => s + (Number(t.net_payment ?? t.total_amount) || 0), 0);
      const aov = txCount > 0 ? Math.round(netPayment / txCount) : 0;

      // Dominant payment method
      const payCounts = {};
      list.forEach((t) => {
        const pm = t.payment_method || "Virtual Account (VA)";
        payCounts[pm] = (payCounts[pm] || 0) + 1;
      });
      const topPayEntry = Object.entries(payCounts).sort((a, b) => b[1] - a[1])[0] || ["-", 0];

      // Top 3 products for this gender
      const gProd = {};
      list.forEach((t) => {
        const pn = t.product_name || t.primary_product_name;
        if (!gProd[pn]) gProd[pn] = { name: pn, unitsSold: 0, txCount: 0, netPayment: 0 };
        gProd[pn].unitsSold += Number(t.qty) || 1;
        gProd[pn].txCount += 1;
        gProd[pn].netPayment += Number(t.net_payment ?? t.total_amount) || 0;
      });
      const top3Products = Object.values(gProd)
        .sort((a, b) => b.unitsSold - a.unitsSold || b.netPayment - a.netPayment)
        .slice(0, 3);

      return {
        gender: genderLabel,
        txCount,
        txSharePct: totalTx > 0 ? Number(((txCount / totalTx) * 100).toFixed(1)) : 0,
        unitsSold,
        grossSubtotal,
        totalDiscount,
        totalFreeShippingSubsidy,
        netPayment,
        aov,
        dominantPaymentMethod: `${topPayEntry[0]} (${topPayEntry[1]} nota)`,
        top3Products,
      };
    }

    const genderSeparate = {
      pria: computeGenderBlock("Pria"),
      wanita: computeGenderBlock("Wanita"),
    };

    return {
      totalTx,
      totalCustomers: customers.length,
      totalUnitsAll,
      totalGrossAll,
      totalDiscountAll,
      totalShipOrigAll,
      totalFreeShipSubAll,
      totalOmzet,
      avgAov,
      returningTx,
      newTx,
      retentionPct,
      acquisitionPct,
      genderDist,
      ageDist,
      occDist,
      regionDist,
      aovBySegment,
      hourBuckets,
      monthlyTrend,
      rfmProfiles,
      rfmCounts,
      erpProducts,
      productPaymentRecap,
      productSalesRanking,
      paymentAnalysis,
      promoComparison,
      genderSeparate,
    };
  }

  function sendCrmCampaign(segment, channel, message, targetCount) {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.CAMPAIGN_LOGS)) || [];
    const entry = {
      id: `CMP-${String(logs.length + 1).padStart(3, "0")}`,
      segment,
      channel,
      message,
      sentCount: targetCount,
      sentAt: new Date().toISOString(),
    };
    logs.unshift(entry);
    localStorage.setItem(STORAGE_KEYS.CAMPAIGN_LOGS, JSON.stringify(logs));
    return entry;
  }

  function getCampaignLogs() {
    initDB();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CAMPAIGN_LOGS)) || [];
  }

  // Auth helpers (Role-Based Access Control: customer vs admin)
  function getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_SESSION);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.username) {
          return {
            ...parsed,
            role: parsed.role === "admin" ? "admin" : "customer",
          };
        }
      } catch (e) {}
    }
    const legacyName = localStorage.getItem("currentUser");
    if (localStorage.getItem("isLoggedIn") === "true" && legacyName) {
      // Legacy user sessions are strictly treated as regular customers (never admin)
      return { username: legacyName, name: legacyName, role: "customer" };
    }
    return null;
  }

  function isAdmin() {
    const user = getCurrentUser();
    return Boolean(user && user.role === "admin");
  }

  function setCurrentUser(userObj) {
    const safeObj = {
      ...userObj,
      role: userObj.role === "admin" ? "admin" : "customer",
    };
    localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(safeObj));
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("currentUser", safeObj.name || safeObj.username);
  }

  function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
  }

  // Initialize DB immediately upon script load
  initDB();

  window.iStoreDB = {
    initDB,
    resetDB: () => initDB(true),
    formatRupiah,
    formatCompactRupiah,
    formatDateWITA,
    getCompany,
    getProducts,
    saveProducts,
    getProductById,
    getAccessories,
    getCustomers,
    getTransactions,
    getTransactionByInvoice,
    getFomoConfig,
    saveFomoConfig,
    isProductFomoAlert,
    isFomoMitigationActiveFor,
    getProductReviews,
    getProductRatingStats,
    addVerifiedReview,
    verifyImei,
    getCart,
    getCartCount,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    calculateCartTotals,
    completeCheckout,
    computeAnalytics,
    sendCrmCampaign,
    getCampaignLogs,
    getCurrentUser,
    isAdmin,
    setCurrentUser,
    logoutUser,
    STORAGE_KEYS,
  };
})(window);
