import json
import os
import random
from datetime import datetime
from collections import Counter

random.seed(20261218)

BASE_DIR = r"C:\Users\Administrator\Documents\E_BUSINESS"
DATA_DIR = os.path.join(BASE_DIR, "data")
JS_DIR = os.path.join(BASE_DIR, "js")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(JS_DIR, exist_ok=True)

# ---------------------------------------------------------
# 1. OFFICIAL PRODUCT CATALOG (10 iPhones + 3 Accessories)
# ---------------------------------------------------------
PRODUCTS = [
    {
        "id": "IP17P-256",
        "name": "iPhone 17 Pro (256 GB)",
        "shortName": "iPhone 17 Pro",
        "capacity": "256 GB",
        "price": 24000000,
        "category": "iphone",
        "segment": "pro",
        "segments": ["pro", "bundling"],
        "image": "assets/products/iphone-17-pro.jpg",
        "colors": ["Cosmic Orange", "Deep Blue", "Silver Titanium"],
        "badge": "Terlaris Kreator & Pro",
        "badgeType": "pro",
        "bundleDiscountPct": 6,
        "specs": ["Chip A19 Pro", "Rangka Titanium", "Apple Intelligence", "ProRes 4K 120fps", "USB-C 10Gbps"],
        "description": "Flagship termutakhir (A19 Pro, Titanium). Fokus pada eksekutif bisnis dan kreator konten profesional dengan Apple Intelligence.",
        "initialStock": 20,
        "stock": 6,
        "weeklyAbsorptionPct": 52,
        "clickSurgePct": 184,
        "fomoActive": True,
        "substitutions": ["IP16P-128", "IP15-256"],
    },
    {
        "id": "IPAIR-256",
        "name": "iPhone Air (256 GB)",
        "shortName": "iPhone Air",
        "capacity": "256 GB",
        "price": 21000000,
        "category": "iphone",
        "segment": "lifestyle",
        "segments": ["lifestyle", "bundling"],
        "image": "assets/products/iphone-air.jpg",
        "colors": ["Sky Blue", "Cloud White", "Light Gold", "Space Black"],
        "badge": "Favorit Lifestyle & Estetika",
        "badgeType": "lifestyle",
        "bundleDiscountPct": 6,
        "specs": ["Desain Ultra-Tipis 5,6 mm", "Chip A19", "Layar ProMotion 6,5\"", "Kamera Fusion 48MP"],
        "description": "Desain ultra-tipis revolusioner. Menargetkan segmen lifestyle dan fashion-forward yang mengutamakan estetika.",
        "initialStock": 18,
        "stock": 11,
        "weeklyAbsorptionPct": 28,
        "clickSurgePct": 92,
        "fomoActive": False,
        "substitutions": ["IP16-128", "IP15-256"],
    },
    {
        "id": "IP16P-128",
        "name": "iPhone 16 Pro (128 GB)",
        "shortName": "iPhone 16 Pro",
        "capacity": "128 GB",
        "price": 19000000,
        "category": "iphone",
        "segment": "pro",
        "segments": ["pro", "bundling"],
        "image": "assets/products/iphone-16-pro.jpg",
        "colors": ["Desert Titanium", "Natural Titanium", "Black Titanium", "White Titanium"],
        "badge": "Alternatif Serupa Pro • Bundling -8%",
        "badgeType": "pro",
        "bundleDiscountPct": 8,
        "specs": ["Chip A18 Pro", "Titanium Grade 5", "Perekaman ProRes 4K", "Camera Control"],
        "description": "Sweet spot pekerja kreatif dengan fitur Pro (perekaman ProRes 4K, Titanium) di harga yang lebih terjangkau.",
        "initialStock": 25,
        "stock": 17,
        "weeklyAbsorptionPct": 24,
        "clickSurgePct": 68,
        "fomoActive": False,
        "substitutions": ["IP17P-256", "IP15-256"],
    },
    {
        "id": "IP16-128",
        "name": "iPhone 16 (128 GB)",
        "shortName": "iPhone 16",
        "capacity": "128 GB",
        "price": 16000000,
        "category": "iphone",
        "segment": "lifestyle",
        "segments": ["lifestyle", "bundling"],
        "image": "assets/products/iphone-16.jpg",
        "colors": ["Ultramarine", "Teal", "Pink", "Black", "White"],
        "badge": "Upgrader Harian • Bundling -7%",
        "badgeType": "lifestyle",
        "bundleDiscountPct": 7,
        "specs": ["Chip A18", "Camera Control", "Action Button", "Kamera Fusion 48MP"],
        "description": "Model standar terkini dengan Camera Control & Action Button. Relevan untuk upgrader harian dan profesional urban.",
        "initialStock": 25,
        "stock": 18,
        "weeklyAbsorptionPct": 21,
        "clickSurgePct": 54,
        "fomoActive": False,
        "substitutions": ["IP15-256", "IP14-256"],
    },
    {
        "id": "IP15-256",
        "name": "iPhone 15 (256 GB)",
        "shortName": "iPhone 15",
        "capacity": "256 GB",
        "price": 14000000,
        "category": "iphone",
        "segment": "volume",
        "segments": ["volume", "lifestyle", "bundling"],
        "image": "assets/products/iphone-15.jpg",
        "colors": ["Blue", "Black", "Pink", "Green", "Yellow"],
        "badge": "Alternatif Serupa USB-C • Bundling -8%",
        "badgeType": "volume",
        "bundleDiscountPct": 8,
        "specs": ["Port USB-C", "Dynamic Island", "Kamera Utama 48MP", "Memori 256 GB"],
        "description": "Pionir transisi USB-C dan Dynamic Island. Kapasitas besar 256 GB menjadikannya favorit mahasiswa dan milenial.",
        "initialStock": 30,
        "stock": 21,
        "weeklyAbsorptionPct": 26,
        "clickSurgePct": 61,
        "fomoActive": False,
        "substitutions": ["IP16-128", "IP14-256"],
    },
    {
        "id": "IP13P-128",
        "name": "iPhone 13 Pro (128 GB)",
        "shortName": "iPhone 13 Pro",
        "capacity": "128 GB",
        "price": 14000000,
        "category": "iphone",
        "segment": "pro",
        "segments": ["pro", "bundling"],
        "image": "assets/products/iphone-13-pro.jpg",
        "colors": ["Sierra Blue", "Graphite", "Silver", "Alpine Green"],
        "badge": "Pro 120Hz • Bundling -8%",
        "badgeType": "pro",
        "bundleDiscountPct": 8,
        "specs": ["Sasis Stainless Steel", "ProMotion 120Hz", "Chip A15 Bionic", "3 Kamera Pro"],
        "description": "Sasis stainless steel dan layar ProMotion 120Hz membuatnya tetap diburu di kelas menengah atas dan kreator pemula.",
        "initialStock": 20,
        "stock": 14,
        "weeklyAbsorptionPct": 19,
        "clickSurgePct": 42,
        "fomoActive": False,
        "substitutions": ["IP16P-128", "IP15-256"],
    },
    {
        "id": "IP12PM-128",
        "name": "iPhone 12 Pro Max (128 GB)",
        "shortName": "iPhone 12 Pro Max",
        "capacity": "128 GB",
        "price": 13000000,
        "category": "iphone",
        "segment": "lifestyle",
        "segments": ["lifestyle", "pro", "bundling"],
        "image": "assets/products/iphone-12-pro-max.jpg",
        "colors": ["Pacific Blue", "Graphite", "Gold", "Silver"],
        "badge": "Layar 6,7\" Prestise • Bundling -9%",
        "badgeType": "lifestyle",
        "bundleDiscountPct": 9,
        "specs": ["Super Retina XDR 6,7\"", "Kamera Pro + LiDAR", "Chip A14 Bionic", "5G Ready"],
        "description": "Menawarkan layar 6,7 inci masif bagi konsumen yang membutuhkan media tampilan luas dengan kesan prestise.",
        "initialStock": 20,
        "stock": 15,
        "weeklyAbsorptionPct": 16,
        "clickSurgePct": 35,
        "fomoActive": False,
        "substitutions": ["IP14-256", "IP13P-128"],
    },
    {
        "id": "IP14-256",
        "name": "iPhone 14 (256 GB)",
        "shortName": "iPhone 14",
        "capacity": "256 GB",
        "price": 12000000,
        "category": "iphone",
        "segment": "volume",
        "segments": ["volume", "lifestyle", "bundling"],
        "image": "assets/products/iphone-14.jpg",
        "colors": ["Midnight", "Blue", "Starlight", "Purple"],
        "badge": "Pilihan Korporat & IT • Bundling -7%",
        "badgeType": "volume",
        "bundleDiscountPct": 7,
        "specs": ["Chip A15 Bionic", "Memori Besar 256 GB", "Crash Detection", "Baterai Seharian"],
        "description": "Investasi tangguh dengan baterai prima dan memori besar 256 GB, pilihan logis untuk produktivitas pekerja kantoran.",
        "initialStock": 26,
        "stock": 19,
        "weeklyAbsorptionPct": 22,
        "clickSurgePct": 48,
        "fomoActive": False,
        "substitutions": ["IP15-256", "IP13-128"],
    },
    {
        "id": "IP12-128",
        "name": "iPhone 12 (128 GB)",
        "shortName": "iPhone 12",
        "capacity": "128 GB",
        "price": 10000000,
        "category": "iphone",
        "segment": "volume",
        "segments": ["volume", "bundling"],
        "image": "assets/products/iphone-12.jpg",
        "colors": ["Blue", "Black", "White", "Green", "Purple"],
        "badge": "Entry-Level Resmi • Bundling -9%",
        "badgeType": "volume",
        "bundleDiscountPct": 9,
        "specs": ["Layar OLED 6,1\"", "Konektivitas 5G", "Desain Flat-Edge", "Chip A14 Bionic"],
        "description": "Batas aman entry-level (OLED & 5G). Diminati oleh pemula yang baru pertama kali masuk ke ekosistem Apple resmi.",
        "initialStock": 28,
        "stock": 20,
        "weeklyAbsorptionPct": 20,
        "clickSurgePct": 44,
        "fomoActive": False,
        "substitutions": ["IP13-128", "IP14-256"],
    },
    {
        "id": "IP13-128",
        "name": "iPhone 13 (128 GB)",
        "shortName": "iPhone 13",
        "capacity": "128 GB",
        "price": 9000000,
        "category": "iphone",
        "segment": "volume",
        "segments": ["volume", "bundling"],
        "image": "assets/products/iphone-13.jpg",
        "colors": ["Midnight", "Blue", "Starlight", "Pink", "Green"],
        "badge": "Volume Driver • Bundling -8%",
        "badgeType": "volume",
        "bundleDiscountPct": 8,
        "specs": ["Chip A15 Bionic", "Kamera Diagonal Ikonis", "Layar OLED Cerah", "Cicilan 0% Hemat"],
        "description": "Produk 'sejuta umat' (volume driver). Desain kamera diagonal ikonis dengan harga psikologis terbaik di kelasnya.",
        "initialStock": 35,
        "stock": 22,
        "weeklyAbsorptionPct": 31,
        "clickSurgePct": 78,
        "fomoActive": False,
        "substitutions": ["IP15-256", "IP12-128"],
    },
]

ACCESSORIES = [
    {
        "id": "ACC-ADP20W",
        "name": "Adaptor USB-C 20W Original Apple",
        "shortName": "Adaptor USB-C 20W",
        "price": 450000,
        "category": "accessory",
        "image": "assets/products/adaptor-20w.jpg",
        "description": "Pengisi daya resmi Apple 20W USB-C Power Delivery. Aman untuk kesehatan baterai jangka panjang.",
        "stock": 65,
        "bundleStat": "68% pembeli iPhone baru menambahkan Adaptor 20W Original",
    },
    {
        "id": "ACC-MAGSAFE",
        "name": "Paket Proteksi MagSafe Clear Case + Tempered Glass",
        "shortName": "Paket Proteksi MagSafe",
        "price": 690000,
        "category": "accessory",
        "image": "assets/products/magsafe-case.jpg",
        "description": "Perlindungan lengkap MagSafe Clear Case resmi anti-menguning plus Tempered Glass 9H presisi.",
        "stock": 54,
        "bundleStat": "71% pembeli Seri Pro menambahkan Paket Proteksi MagSafe",
    },
    {
        "id": "ACC-AIRPODS4",
        "name": "Apple AirPods 4 (USB-C Resmi)",
        "shortName": "AirPods 4",
        "price": 2499000,
        "category": "accessory",
        "image": "assets/products/airpods-4.jpg",
        "description": "Audio spasial dengan chip H2, pengisian USB-C, integrasi instan ke seluruh ekosistem Apple.",
        "stock": 28,
        "bundleStat": "42% kreator & eksekutif melengkapi unit dengan AirPods 4",
    },
]

TEAM = [
    {
        "name": "Muhammad Bayu Saputra",
        "role": "Direktur Utama",
        "nim": "11203462310111",
        "focus": "Visi strategis E-Business, Supply Chain, dan keputusan berbasis analitik CRM & ERP.",
    },
    {
        "name": "Rina Kusuma",
        "role": "Sekretaris",
        "focus": "Korespondensi resmi, jadwal manajemen, dokumentasi bisnis, dan koordinasi operasional.",
    },
    {
        "name": "Dimas Pratama",
        "role": "Manajer Keuangan",
        "focus": "Pengelolaan modal kerja (Rp 8–12 M), efisiensi HPP, dan rekonsiliasi fiskal.",
    },
    {
        "name": "Sinta Amalia",
        "role": "Operasional & Layanan",
        "focus": "Inbound logistics, pengemasan premium, verifikasi CEIR, dan layanan purna jual (<2 jam).",
    },
    {
        "name": "Aldi Ramadhan",
        "role": "Operasional & Layanan",
        "focus": "Order fulfillment, pelacakan kurir asuransi GPS, Pick-up gerai Banjarmasin, & klaim DOA.",
    },
]

# ---------------------------------------------------------
# 2. 100 UNIQUE INDONESIAN CUSTOMERS (58 Pria, 42 Wanita)
# ---------------------------------------------------------
MALE_NAMES = [
    "Aditya Pratama", "Rizky Hidayat", "Budi Santoso", "Fajar Nugroho", "Dimas Mahendra",
    "Arif Rahman", "Hendra Wijaya", "Bagas Saputra", "Reza Kurniawan", "Ilham Ramadhan",
    "Bayu Setiawan", "Raka Firmansyah", "Gilang Permana", "Yoga Prasetyo", "Naufal Hakim",
    "Farhan Maulana", "Andi Syahputra", "Taufik Ismail", "Wahyu Utomo", "Dedi Gunawan",
    "Iqbal Fauzi", "Satria Wibowo", "Rendi Hermawan", "Alvin Chandra", "Kevin Tanuwijaya",
    "Hafizh Alfarizi", "Zaki Mubarak", "Darmawan Putra", "Galih Kusuma", "Eko Suryanto",
    "Agung Laksono", "Bambang Sudrajat", "Yusuf Effendi", "Faisal Akbar", "Rizal Ansori",
    "Surya Darma", "Lukmanul Hakim", "Niko Halim", "Vino Bastian Putra", "Candra Lesmana",
    "Rian Hidayatullah", "Arief Budiman", "Irwan Setiadi", "Maulana Malik", "Fikri Azhari",
    "Danang Pradana", "Robby Hartono", "Stefanus Wijaya", "Joko Prasetya", "Heryanto Salim",
    "Kurnia Sandi", "Muhammad Rafi", "Ahmad Fauzan", "Syarifudin Noor", "M. Ridwan Kamilin",
    "Rahmatullah", "Fadli Zonanda", "Indra Lesmana",
]

FEMALE_NAMES = [
    "Nadia Putri", "Siti Rahmawati", "Aulia Azzahra", "Dinda Maharani", "Putri Wulandari",
    "Riska Amelia", "Anisa Fitriani", "Dewi Lestari", "Citra Kirana Sari", "Nabila Syifa",
    "Maya Sari", "Intan Permata", "Tiara Andini Putri", "Shinta Dewi", "Rani Oktaviani",
    "Bella Safira", "Clarissa Tan", "Hana Kartika", "Vania Kusumawati", "Larasati Ningrum",
    "Fitria Nurhaliza", "Sabrina Alatas", "Jessica Widjaja", "Mutia Rahma", "Salsabila Azka",
    "Karina Melati", "Gita Savitri", "Yulia Puspita", "Widya Astuti", "Novianti Anggraini",
    "Ayu Wandira", "Melisa Hartono", "Ratna Kumalasari", "Fanny Oktavia", "Dyah Ayu Pratiwi",
    "Eka Febrianti", "Puspita Ningtyas", "Rahma Aulia", "Tasya Kamila Sari", "Zaskia Adya",
    "Lia Maulida", "Noor Halimah",
]

assert len(MALE_NAMES) == 58 and len(FEMALE_NAMES) == 42

CITIES_BY_REGION = {
    "Banjarmasin & Banjarbaru": ["Banjarmasin", "Banjarmasin", "Banjarmasin", "Banjarbaru"],
    "Jabodetabek": ["Jakarta Selatan", "Jakarta Pusat", "Jakarta Timur", "Jakarta Barat", "Depok", "Tangerang", "Bekasi", "Bogor"],
    "Jawa Barat": ["Bandung", "Bandung", "Garut", "Tasikmalaya"],
    "Kota Besar Lain": ["Surabaya", "Malang", "Yogyakarta", "Balikpapan", "Denpasar", "Medan", "Makassar", "Palembang"],
}

SUB_ROLES = {
    "Kreatif & Hiburan": ["Content Creator", "Fotografer Komersial", "Desainer Grafis", "Video Editor", "Musisi & Produser", "Sutradara Independen", "Art Director"],
    "Akademisi / Mahasiswa & Umum": ["Mahasiswa Sistem Informasi", "Mahasiswa Kedokteran", "Mahasiswa Ekonomi", "Dosen Universitas", "Peneliti Muda", "Atlet & Pelatih"],
    "Korporat & IT": ["Software Engineer", "UI/UX Designer", "Manajer Keuangan", "Konsultan Bisnis", "Analis Data", "Product Manager", "Pegawai Swasta"],
    "Pengusaha & Investor": ["Pengusaha Kuliner", "Pemilik Agensi Digital", "Investor Properti", "Pengusaha Fashion", "Direktur CV", "Trader & Konsultan"],
}

occ_pool_100 = (
    ["Kreatif & Hiburan"] * 35 +
    ["Akademisi / Mahasiswa & Umum"] * 26 +
    ["Korporat & IT"] * 21 +
    ["Pengusaha & Investor"] * 18
)
random.shuffle(occ_pool_100)

region_pool_100 = (
    ["Banjarmasin & Banjarbaru"] * 32 +
    ["Jabodetabek"] * 46 +
    ["Jawa Barat"] * 9 +
    ["Kota Besar Lain"] * 13
)
random.shuffle(region_pool_100)

customers = []
all_people = [(n, "Pria") for n in MALE_NAMES] + [(n, "Wanita") for n in FEMALE_NAMES]
random.shuffle(all_people)

occ_indices = {k: [] for k in SUB_ROLES}
for i in range(100):
    occ_indices[occ_pool_100[i]].append(i)

age_group_assign = [None] * 100
genz_cands = occ_indices["Akademisi / Mahasiswa & Umum"][:19] + occ_indices["Kreatif & Hiburan"][:5]
for idx in genz_cands:
    age_group_assign[idx] = "18–24 thn (Gen Z)"

dewasa_cands = (
    occ_indices["Pengusaha & Investor"][:14] +
    occ_indices["Korporat & IT"][:7] +
    occ_indices["Kreatif & Hiburan"][5:9] +
    occ_indices["Akademisi / Mahasiswa & Umum"][19:22]
)
for idx in dewasa_cands:
    age_group_assign[idx] = "35–60 thn (Dewasa)"

for i in range(100):
    if age_group_assign[i] is None:
        age_group_assign[i] = "25–34 thn (Milenial)"

for i in range(100):
    name, gender = all_people[i]
    occ = occ_pool_100[i]
    reg = region_pool_100[i]
    city = random.choice(CITIES_BY_REGION[reg])
    ag = age_group_assign[i]
    if ag == "18–24 thn (Gen Z)":
        age = random.randint(19, 24)
    elif ag == "25–34 thn (Milenial)":
        age = random.randint(25, 34)
    else:
        age = random.randint(35, 58)

    slug = name.lower().replace(" ", ".").replace("..", ".")
    email = f"{slug}@email.id"
    phone = f"08{random.choice(['12','13','21','22','52','53','78','95','96'])}{random.randint(10000000, 99999999)}"
    customers.append({
        "customer_id": f"CRM-{i+1:03d}",
        "name": name,
        "gender": gender,
        "age": age,
        "age_group": ag,
        "occupation": occ,
        "sub_role": random.choice(SUB_ROLES[occ]),
        "region": reg,
        "city": city,
        "email": email,
        "phone": phone,
    })

# ---------------------------------------------------------
# 3. 120 REALISTIC TRANSACTIONS (Jun–Nov 2026) WITH FULL
#    DISCOUNT, FREE SHIPPING, & GENDER-SEPARATED METRICS
# ---------------------------------------------------------
repeat_customers = []
male_c = [c for c in customers if c["gender"] == "Pria"]
female_c = [c for c in customers if c["gender"] == "Wanita"]

target_rep_occ = {"Kreatif & Hiburan": 7, "Korporat & IT": 5, "Pengusaha & Investor": 4, "Akademisi / Mahasiswa & Umum": 4}
picked_ids = set()

for occ, needed in target_rep_occ.items():
    m_cands = [c for c in male_c if c["occupation"] == occ and c["customer_id"] not in picked_ids]
    f_cands = [c for c in female_c if c["occupation"] == occ and c["customer_id"] not in picked_ids]
    m_cands.sort(key=lambda x: 0 if x["region"] == "Jawa Barat" else (1 if x["region"] == "Banjarmasin & Banjarbaru" else 2))
    f_cands.sort(key=lambda x: 0 if x["region"] == "Jabodetabek" else 1)
    f_take = 1
    m_take = needed - f_take
    for c in m_cands[:m_take]:
        repeat_customers.append(c)
        picked_ids.add(c["customer_id"])
    for c in f_cands[:f_take]:
        repeat_customers.append(c)
        picked_ids.add(c["customer_id"])

assert len(repeat_customers) == 20

MONTH_COUNTS = [(6, 15), (7, 17), (8, 19), (9, 21), (10, 23), (11, 25)]
hour_slots = ["peak_evening"] * 47 + ["peak_noon"] * 20 + ["other"] * 53
random.shuffle(hour_slots)

def sample_hour_min(slot):
    if slot == "peak_evening":
        return random.choice([19, 19, 20, 20, 20, 21, 21]), random.randint(0, 59)
    elif slot == "peak_noon":
        return random.choice([11, 12, 12, 13, 13]), random.randint(0, 59)
    return random.choice([9, 10, 14, 15, 16, 17, 18, 22]), random.randint(0, 59)

PROD_MAP = {p["id"]: p for p in PRODUCTS}
ACC_MAP = {a["id"]: a for a in ACCESSORIES}

# Assign explicit promo scheme slots across the 120 transactions for rich, realistic comparison:
# - Kombinasi Diskon + Gratis Ongkir: 42 txns (35.0%) — highest AOV (bundling + free shipping)
# - Gratis Ongkir Saja:               34 txns (28.3%) — high efficiency, minimal margin erosion
# - Diskon Saja (Ongkir Berbayar):    24 txns (20.0%) — bundling/voucher discount, paid insured courier
# - Harga Normal (Tanpa Promo):       20 txns (16.7%) — baseline control
promo_slots = (
    ["Kombinasi Diskon + Gratis Ongkir"] * 42 +
    ["Gratis Ongkir Saja"] * 34 +
    ["Diskon Saja"] * 24 +
    ["Harga Normal (Tanpa Promo)"] * 20
)
random.shuffle(promo_slots)

# Base shipping fee by region (asuransi + kurir GPS / layanan logistik O2O)
SHIPPING_BY_REGION = {
    "Banjarmasin & Banjarbaru": 75000,
    "Jabodetabek": 125000,
    "Jawa Barat": 135000,
    "Kota Besar Lain": 150000,
}

def pick_basket(customer, promo_mode, is_repeat=False):
    occ = customer["occupation"]
    gender = customer["gender"]

    # SKU selection calibrated so:
    # - Volume Driver #1 = iPhone 13 (128 GB), #2 = iPhone 15 (256 GB), #3 = iPhone 16 Pro (128 GB)
    # - High-Ticket Revenue Leader = iPhone 17 Pro (256 GB) / iPhone 16 Pro (128 GB)
    # - Male favors Seri Pro (17 Pro, 16 Pro, 13 Pro), Female favors Lifestyle & Estetika (iPhone Air, 16, 15, 13)
    if occ == "Akademisi / Mahasiswa & Umum":
        if gender == "Wanita":
            sku = random.choices(["IP13-128", "IP15-256", "IP12-128", "IP14-256"], weights=[58, 22, 12, 8])[0]
        else:
            sku = random.choices(["IP13-128", "IP12-128", "IP15-256", "IP14-256"], weights=[52, 22, 18, 8])[0]
    elif occ == "Korporat & IT":
        if gender == "Wanita":
            sku = random.choices(["IP16-128", "IP15-256", "IP14-256", "IP13-128", "IP12-128"], weights=[26, 28, 22, 16, 8])[0]
        else:
            sku = random.choices(["IP14-256", "IP16-128", "IP15-256", "IP16P-128", "IP13P-128", "IP12PM-128"], weights=[22, 20, 20, 14, 12, 12])[0]
    elif occ == "Kreatif & Hiburan":
        if gender == "Wanita":
            sku = random.choices(["IPAIR-256", "IP16-128", "IP15-256", "IP13-128", "IP14-256"], weights=[32, 26, 22, 12, 8])[0]
        else:
            sku = random.choices(["IP16P-128", "IP17P-256", "IP15-256", "IP13P-128", "IP12PM-128", "IP16-128"], weights=[30, 26, 16, 12, 10, 6])[0]
    else:  # Pengusaha & Investor
        if gender == "Wanita":
            sku = random.choices(["IPAIR-256", "IP17P-256", "IP16P-128", "IP16-128"], weights=[44, 24, 20, 12])[0]
        else:
            sku = random.choices(["IP17P-256", "IP16P-128", "IPAIR-256", "IP12PM-128"], weights=[56, 22, 14, 8])[0]

    main_p = PROD_MAP[sku]
    color = random.choice(main_p["colors"])
    qty = 1
    # Occasional 2-unit purchase for Pengusaha/Eksekutif (personal + family/corporate, per Bab IV Tabel 4.2)
    if occ == "Pengusaha & Investor" and promo_mode == "Kombinasi Diskon + Gratis Ongkir" and random.random() < 0.22:
        qty = 2

    items = [{
        "id": main_p["id"],
        "name": main_p["name"],
        "color": color,
        "qty": qty,
        "price": main_p["price"],
        "category": "iphone",
        "image": main_p["image"],
    }]

    acc_ids = []
    wants_discount = promo_mode in ("Diskon Saja", "Kombinasi Diskon + Gratis Ongkir")
    if wants_discount:
        # Bundling / voucher transactions frequently attach accessories -> higher AOV
        if occ in ("Kreatif & Hiburan", "Pengusaha & Investor"):
            acc_ids.append("ACC-MAGSAFE")
            if random.random() < 0.58:
                acc_ids.append("ACC-ADP20W")
            if random.random() < 0.25:
                acc_ids.append("ACC-AIRPODS4")
        else:
            acc_ids.append(random.choice(["ACC-ADP20W", "ACC-MAGSAFE"]))
            if random.random() < 0.35:
                other = "ACC-MAGSAFE" if acc_ids[0] == "ACC-ADP20W" else "ACC-ADP20W"
                acc_ids.append(other)
    else:
        # Non-discount transactions rarely attach accessories
        if random.random() < 0.18:
            acc_ids.append("ACC-ADP20W")

    acc_total = 0
    for aid in acc_ids:
        a = ACC_MAP[aid]
        items.append({
            "id": a["id"],
            "name": a["name"],
            "color": "Original Apple",
            "qty": 1,
            "price": a["price"],
            "category": "accessory",
            "image": a["image"],
        })
        acc_total += a["price"]

    unit_subtotal = main_p["price"] * qty
    subtotal = unit_subtotal + acc_total

    # Compute exact discount amount (only when promo_mode has discount)
    discount_amount = 0
    if wants_discount:
        # Bundling discount (6-9% on accessories) + promo/voucher campaign (2-4% of unit or BORNEO10 Rp 250k)
        pct_bundle = main_p.get("bundleDiscountPct", 8)
        bundle_disc = int(round((acc_total * pct_bundle / 100.0) / 1000) * 1000)
        promo_disc = 350000 if is_repeat else random.choice([200000, 250000, 300000, 400000])
        discount_amount = bundle_disc + promo_disc

    discount_percent = round((discount_amount / subtotal) * 100, 2) if subtotal > 0 else 0.0

    # Shipping & Free Shipping Subsidy
    shipping_fee_original = SHIPPING_BY_REGION.get(customer["region"], 125000)
    is_free_shipping = promo_mode in ("Gratis Ongkir Saja", "Kombinasi Diskon + Gratis Ongkir")
    free_shipping_subsidy = shipping_fee_original if is_free_shipping else 0
    shipping_fee_paid = shipping_fee_original - free_shipping_subsidy

    net_payment = subtotal - discount_amount + shipping_fee_paid

    return {
        "items": items,
        "main_p": main_p,
        "qty": qty,
        "unit_price": main_p["price"],
        "subtotal": subtotal,
        "discount_amount": discount_amount,
        "discount_percent": discount_percent,
        "shipping_fee_original": shipping_fee_original,
        "free_shipping_subsidy": free_shipping_subsidy,
        "shipping_fee_paid": shipping_fee_paid,
        "net_payment": net_payment,
    }

REVIEW_TEMPLATES = {
    "pro": [
        "Unit {product} diterima segel utuh, IMEI langsung terverifikasi di CEIR Kemenperin! Performa ProRes 4K sangat mulus untuk kerja produksi.",
        "Pelayanan iStore Borneo luar biasa cepat. Pilih Pick-up gerai Banjarmasin, dicek bareng staf Sinta & Aldi sampai tuntas. Worth every penny!",
        "Paket bundling MagSafe + Adaptor 20W bikin hemat dan langsung siap pakai. Pengiriman asuransi GPS akurat dan super aman.",
        "Awalnya ragu beli iPhone 20 jutaan online, tapi transparansi nota digital & garansi DOA instan iStore Borneo bikin tenang 100%.",
        "Kualitas kamera dan titaniumnya juara. Voucher BORNEO10 langsung saya simpan buat beli AirPods bulan depan!",
    ],
    "lifestyle": [
        "Warnanya cantik banget dan bobotnya super ringan! Pengemasan premium iStore Borneo rapi sekali, IMEI resmi terdaftar Kemenperin.",
        "Suka banget sama layanan O2O-nya. Cek stok real-time di web, bayar lewat QRIS, sore langsung ambil di gerai Banjarmasin tanpa antre.",
        "Harga jujur sudah termasuk PPN dan garansi resmi 1 tahun, tanpa biaya tersembunyi. Pengiriman ke {city} pakai kurir asuransi GPS cepat sampai.",
        "Ulasan pembeli terverifikasi di web benar-benar akurat. Unit mulus, baterai 100%, dapet bonus edukasi fitur iOS dari tim layanan.",
    ],
    "volume": [
        "Cicilan 0% di iStore Borneo sangat membantu mahasiswa seperti saya. Akhirnya punya {product} resmi anti blokir IMEI!",
        "Harga paling masuk akal untuk produk resmi bergaransi. Bundling Adaptor 20W Original-nya sangat berguna buat harian.",
        "Transaksi malam jam 20 WITA lewat VA langsung terkonfirmasi otomatis, besoknya unit langsung dikirim pakai kurir berasuransi.",
        "Baterai awet banget untuk kerja dan kuliah. Nota digital lengkap dengan IMEI CEIR bikin nyaman kalau suatu saat mau trade-in.",
    ],
}

def gen_imei(seq):
    tac = random.choice(["35391210", "35678911", "35402115", "35901822", "35284719"])
    return f"{tac}{seq:06d}{random.randint(0,9)}"

date_list = []
for m, cnt in MONTH_COUNTS:
    days_in_m = 30 if m in (6, 9, 11) else 31
    for _ in range(cnt):
        date_list.append((m, random.randint(1, days_in_m)))
date_list.sort()

base_custs = customers.copy()
random.shuffle(base_custs)
rep_id_set = {c["customer_id"] for c in repeat_customers}
early_custs = [c for c in base_custs if c["customer_id"] in rep_id_set]
other_custs = [c for c in base_custs if c["customer_id"] not in rep_id_set]

slot_assignments = [None] * 120
for pos, c in zip(sorted(random.sample(range(0, 58), 20)), early_custs):
    slot_assignments[pos] = (c, False)
for pos, c in zip(sorted(random.sample(range(65, 120), 20)), repeat_customers):
    slot_assignments[pos] = (c, True)
rem_pos = [i for i in range(120) if slot_assignments[i] is None]
for pos, c in zip(rem_pos, other_custs):
    slot_assignments[pos] = (c, False)

base_indices = [i for i in range(120) if not slot_assignments[i][1]]
returning_base_indices = set(random.sample(base_indices, 57))

transactions = []
for idx in range(120):
    cust, is_repeat = slot_assignments[idx]
    m, d = date_list[idx]
    h, mn = sample_hour_min(hour_slots[idx])
    dt = datetime(2026, m, d, h, mn, random.randint(10, 55))
    promo_mode = promo_slots[idx]

    b = pick_basket(cust, promo_mode, is_repeat=is_repeat)
    main_p = b["main_p"]

    if cust["occupation"] == "Akademisi / Mahasiswa & Umum":
        payment = random.choices(["Cicilan 0% (12 Bln)", "QRIS", "Virtual Account (VA)"], weights=[52, 28, 20])[0]
    elif cust["occupation"] == "Pengusaha & Investor":
        payment = random.choices(["Virtual Account (VA)", "Cicilan 0% (6 Bln)", "QRIS"], weights=[55, 30, 15])[0]
    else:
        payment = random.choices(["Virtual Account (VA)", "QRIS", "Cicilan 0% (12 Bln)"], weights=[42, 30, 28])[0]

    # Delivery method aligned with free shipping / region
    if cust["region"] == "Banjarmasin & Banjarbaru" and b["free_shipping_subsidy"] > 0:
        delivery = random.choices(["Pick-up Gerai Banjarmasin", "Kurir Asuransi GPS"], weights=[74, 26])[0]
    elif cust["region"] == "Banjarmasin & Banjarbaru":
        delivery = "Kurir Asuransi GPS"
    else:
        delivery = "Kurir Asuransi GPS"

    has_review = random.random() < 0.78
    if has_review:
        rating = 5 if random.random() < 0.88 else 4
        review_text = random.choice(REVIEW_TEMPLATES[main_p["segment"]]).format(product=main_p["name"], city=cust["city"])
    else:
        rating = None
        review_text = ""

    is_returning = is_repeat or (idx in returning_base_indices)

    tx = {
        "invoice_id": f"INV-ISB-2026-{1001 + idx}",
        "customer_id": cust["customer_id"],
        "customer_name": cust["name"],
        "gender": cust["gender"],  # "Pria" / "Wanita"
        "age": cust["age"],
        "age_group": cust["age_group"],
        "occupation": cust["occupation"],
        "sub_role": cust["sub_role"],
        "region": cust["region"],
        "city": cust["city"],
        "email": cust["email"],
        "phone": cust["phone"],
        "items": b["items"],
        "primary_product_id": main_p["id"],
        "primary_product_name": main_p["name"],
        "product_name": main_p["name"],
        "qty": b["qty"],
        "unit_price": b["unit_price"],
        "has_bundling": len(b["items"]) > 1,
        "subtotal": b["subtotal"],
        "discount": b["discount_amount"],
        "discount_amount": b["discount_amount"],
        "discount_percent": b["discount_percent"],
        "shipping_fee_original": b["shipping_fee_original"],
        "free_shipping_subsidy": b["free_shipping_subsidy"],
        "shipping_fee_paid": b["shipping_fee_paid"],
        "promo_category": promo_mode,
        "net_payment": b["net_payment"],
        "total_amount": b["net_payment"],
        "payment_method": payment,
        "delivery_method": delivery,
        "imei_ceir": gen_imei(1000 + idx),
        "status": "LUNAS",
        "customer_type": "Pelanggan Lama" if is_returning else "Pelanggan Baru",
        "voucher_code": "BORNEO10",
        "rating": rating,
        "review_text": review_text,
        "created_at": dt.strftime("%Y-%m-%dT%H:%M:%S+08:00"),
        "hour_wita": h,
        "month_key": dt.strftime("%Y-%m"),
        "month_label": ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][m] + " 2026",
    }
    transactions.append(tx)

# ---------------------------------------------------------
# 4. VERIFY ALL METRICS & DISTRIBUTIONS
# ---------------------------------------------------------
N = len(transactions)
print(f"=== SEED VERIFICATION ({N} Transactions, {len(customers)} Unique Customers) ===")
print("Gender:", {k: f"{v} ({v/N*100:.1f}%)" for k, v in Counter(t["gender"] for t in transactions).items()})
print("Age Group:", {k: f"{v} ({v/N*100:.1f}%)" for k, v in Counter(t["age_group"] for t in transactions).items()})
print("Occupation:", {k: f"{v} ({v/N*100:.1f}%)" for k, v in Counter(t["occupation"] for t in transactions).items()})
print("Promo Categories:", dict(Counter(t["promo_category"] for t in transactions)))

total_units = sum(t["qty"] for t in transactions)
total_sub = sum(t["subtotal"] for t in transactions)
total_disc = sum(t["discount_amount"] for t in transactions)
total_ship_orig = sum(t["shipping_fee_original"] for t in transactions)
total_ship_sub = sum(t["free_shipping_subsidy"] for t in transactions)
total_net = sum(t["net_payment"] for t in transactions)
print(f"Total Units: {total_units} | Subtotal: Rp {total_sub:,.0f} | Disc: Rp {total_disc:,.0f} | FreeShipSub: Rp {total_ship_sub:,.0f} | Net: Rp {total_net:,.0f}")

# Check SKU ranking by qty and by net_payment
by_prod = {}
for t in transactions:
    pn = t["product_name"]
    if pn not in by_prod:
        by_prod[pn] = {"tx": 0, "qty": 0, "net": 0}
    by_prod[pn]["tx"] += 1
    by_prod[pn]["qty"] += t["qty"]
    by_prod[pn]["net"] += t["net_payment"]

print("\nRanking by Units Sold:")
for i, (pn, s) in enumerate(sorted(by_prod.items(), key=lambda x: (-x[1]["qty"], -x[1]["net"])), 1):
    print(f"  #{i:2d} {pn:28s} | {s['qty']:2d} unit ({s['tx']:2d} nota) | Net: Rp {s['net']:>13,.0f}")

print("\nRanking by Net Payment:")
for i, (pn, s) in enumerate(sorted(by_prod.items(), key=lambda x: -x[1]["net"]), 1):
    print(f"  #{i:2d} {pn:28s} | Net: Rp {s['net']:>13,.0f} ({s['qty']:2d} unit)")

for g in ["Pria", "Wanita"]:
    gl = [t for t in transactions if t["gender"] == g]
    gn = sum(t["net_payment"] for t in gl)
    print(f"\nGender {g}: {len(gl)} txns | {sum(t['qty'] for t in gl)} units | Net: Rp {gn:,.0f} | AOV: Rp {gn/len(gl):,.0f}")

# ---------------------------------------------------------
# 5. WRITE JSON + BROWSER JS BUNDLE
# ---------------------------------------------------------
payload = {
    "version": "2026.12.2",
    "generated_at": "2026-12-18T09:00:00+08:00",
    "company": {
        "name": "iStore Borneo",
        "tagline": "Authenticity and Experience",
        "subtitle": "Apple Authorized Experience | Model O2O Banjarmasin",
        "founded": 2023,
        "hq": "Jl. A. Yani Km. 4,5, Banjarmasin, Kalimantan Selatan",
        "phone": "(+62) 895-6053-48119",
        "whatsapp": "62895605348119",
        "email": "halo@istoreborneo.id",
        "annualReportOmzet": 15147000000,
        "annualReportUnits": 1242,
        "workingCapitalRange": "Rp 8 Miliar – Rp 12 Miliar",
        "grossMarginPct": 10,
        "team": TEAM,
    },
    "products": PRODUCTS,
    "accessories": ACCESSORIES,
    "customers": customers,
    "transactions": transactions,
    "fomoConfig": {
        "mitigationEnabled": False,
        "maxUnitPerAccount": 2,
        "weeklyStockThresholdPct": 40,
        "clickSurgeThresholdPct": 150,
        "monitoredSkuId": "IP17P-256",
        "substituteSkuIds": ["IP16P-128", "IP15-256"],
    },
}

json_path = os.path.join(DATA_DIR, "seed-transactions.json")
with open(json_path, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)

js_path = os.path.join(JS_DIR, "seed-data.js")
with open(js_path, "w", encoding="utf-8") as f:
    f.write("// Auto-generated by scripts/generate_seed.py — iStore Borneo E-Business Seed Dataset (v2026.12.2)\n")
    f.write("window.ISTORE_SEED_DATA = ")
    json.dump(payload, f, ensure_ascii=False)
    f.write(";\n")

print(f"\nSaved JSON to: {json_path}")
print(f"Saved JS to:   {js_path}")
