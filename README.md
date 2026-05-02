# 📄 Quotation Maker Pro

Sistem Pembuatan Sebut Harga Profesional untuk Perniagaan Malaysia

## ✨ Ciri-ciri Utama

### 🏢 Maklumat Syarikat
- ✅ Muat naik logo syarikat
- ✅ Nama, alamat, dan butiran hubungan
- ✅ No. pendaftaran syarikat (SSM)
- ✅ No. cukai (SST/Tax ID)
- ✅ Laman web dan emel

### 👤 Maklumat Pelanggan
- ✅ Nama pelanggan/syarikat
- ✅ Alamat lengkap
- ✅ Butiran hubungan

### 📋 Butiran Sebut Harga
- ✅ Nombor sebut harga automatik
- ✅ Tarikh dan tempoh sah
- ✅ Terma pembayaran (pilihan)
  - Tunai
  - 7/14/30/60 Hari
  - 50% Deposit

### 📦 Pengurusan Item
- ✅ Tambah/ buang item tanpa had
- ✅ Kuantiti dan harga seunit
- ✅ Pengiraan automatik
- ✅ Diskaun (%) 
- ✅ Cukai SST (%)

### 💾 Fungsi Simpanan
- ✅ Simpan sebagai JSON
- ✅ Muat semula sebut harga
- ✅ Pratonton sebelum cetak
- ✅ Cetak ke PDF
- ✅ Cetak terus

## 🚀 Cara Menggunakan

### Kaedah 1: Buka Terus dalam Browser
1. Buka folder `D:\QuotationMaker`
2. Double-click fail `index.html`
3. Aplikasi akan dibuka dalam browser default

### Kaedah 2: Guna Python Server (Disyorkan)
```bash
cd D:\QuotationMaker
python -m http.server 8080
```
Kemudian buka: http://localhost:8080

### Kaedah 3: Guna Live Server (VS Code)
1. Install extension "Live Server" di VS Code
2. Buka folder `D:\QuotationMaker`
3. Right-click `index.html` → "Open with Live Server"

## 📖 Panduan Mengisi

### 1. Maklumat Syarikat
- **Logo**: Klik "Choose File" dan pilih imej logo (PNG/JPG)
- **Nama Syarikat**: Nama penuh syarikat (contoh: ABC Trading Sdn Bhd)
- **Alamat**: Alamat lengkap termasuk poskod
- **No. Telefon**: Nombor telefon untuk dihubungi
- **Emel**: Alamat emel rasmi
- **No. Pendaftaran**: Nombor pendaftaran SSM (12 digit)
- **No. Cukai**: Nombor SST jika ada

### 2. Maklumat Pelanggan
- Isi butiran pelanggan dengan lengkap
- Pastikan alamat tepat untuk penghantaran

### 3. Item/Perkhidmatan
- Klik "+ Tambah Item" untuk tambah baris baru
- Masukkan keterangan, kuantiti, dan harga
- Jumlah dikira automatik

### 4. Diskaun & Cukai
- **Diskaun**: Masukkan peratusan (0-100%)
- **Cukai**: Default 6% (SST), boleh diubah

### 5. Terma & Syarat
- Terma standard sudah diisi automatik
- Boleh edit mengikut keperluan

## 🎯 Standard Sebut Harga Profesional

Berdasarkan amalan perniagaan di Malaysia, sebut harga yang sah perlu mengandungi:

### ✅ Elemen Wajib Ada
1. **Tajuk Dokumen** - "SEBUT HARGA" / "QUOTATION"
2. **Nombor Rujukan** - Unik untuk setiap dokumen
3. **Tarikh** - Tarikh dikeluarkan
4. **Tempoh Sah** - Berapa lama sebut harga berkuat kuasa
5. **Maklumat Penjual** - Nama, alamat, no. pendaftaran
6. **Maklumat Pembeli** - Nama dan alamat pelanggan
7. **Senarai Item** - Keterangan, kuantiti, harga
8. **Jumlah Keseluruhan** - Termasuk cukai jika berkaitan
9. **Terma Pembayaran** - Cara dan tempoh pembayaran
10. **Terma & Syarat** - Syarat-syarat penting
11. **Tandatangan** - Ruang untuk cop dan tandatangan

### 💡 Tips Profesional
- Gunakan nombor rujukan yang sistematik (QT-2026-001)
- Nyatakan tempoh sah dengan jelas (biasanya 14-30 hari)
- Terma pembayaran harus jelas (7 hari, 30 hari, dll)
- Sertakan masa penghantaran jika berkaitan
- Simpan salinan untuk rekod

## 🔧 Shortcut Keyboard

| Shortcut | Fungsi |
|----------|--------|
| `Ctrl + S` | Simpan sebut harga |
| `Ctrl + P` | Cetak/PDF |
| `Esc` | Tutup pratonton |

## 📁 Struktur Folder

```
D:\QuotationMaker/
├── index.html          # Halaman utama
├── styles.css          # Gaya dan reka bentuk
├── script.js           # Logik aplikasi
├── README.md           # Dokumentasi ini
└── uploads/            # Folder untuk logo (optional)
```

## 🎨 Ciri Tambahan

### Auto-Generate Nombor Sebut Harga
Format: `QT-YYYYMM-XXX`
- QT = Quotation
- YYYYMM = Tahun & Bulan
- XXX = Nombor rawak (001-999)

### Simpan & Muat Semula
- Fail disimpan dalam format JSON
- Boleh diedit kemudian
- Sesuai untuk template berulang

### Responsive Design
- Boleh digunakan di desktop, tablet, mobile
- Layout automatik menyesuaikan skrin

## ⚠️ Nota Penting

1. **Logo**: Saiz optimum 200x100 pixel untuk hasil terbaik
2. **Browser**: Disyorkan guna Chrome, Edge, atau Firefox
3. **PDF**: Untuk PDF berkualiti tinggi, guna "Save as PDF" dalam dialog cetak
4. **Data**: Simpan fail JSON sebagai backup

## 🆘 Troubleshooting

### Logo tidak muncul
- Pastikan format imej PNG atau JPG
- Saiz fail tidak melebihi 5MB

### Tidak boleh cetak
- Pastikan popup blocker dilumpuhkan
- Cuba guna browser lain

### Data hilang selepas refresh
- Sentiasa simpan fail JSON sebelum tutup
- Load semula fail JSON untuk teruskan

## 📞 Sokongan

Jika ada masalah atau cadangan penambahbaikan, sila hubungi pembangun.

---

**Dibuat dengan ❤️ untuk Perniagaan Malaysia**

© 2026 Quotation Maker Pro. Semua hak terpelihara.
