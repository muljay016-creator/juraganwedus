# JURAGAN versi FIREBASE: panduan lengkap (Firebase + Vercel)

Isi folder:
- index.html      : website publik
- admin.html      : dashboard admin (buka di /admin.html)
- config.js       : HANYA 2 bagian yang diisi: kunci Firebase dan tempat media
- firebase-db.js  : penghubung ke Firebase (jangan diubah)
- firestore.rules : aturan keamanan database (ditempel di Firebase Console)
- storage.rules   : aturan keamanan Storage (hanya jika memakai Firebase Storage)
- migrasi.html    : alat sementara memindahkan data lama dari Supabase
- vercel.json     : pengaturan Vercel
Catatan: file schema*.sql milik Supabase TIDAK dipakai lagi.

## A. BUAT PROJECT FIREBASE
1. Buka https://console.firebase.google.com > "Create a project" (atau "Add project"). Nama: juragan. Google Analytics boleh dimatikan.
2. Di halaman project klik ikon web "</>" (Add app > Web). Nama app: juragan-web. Jangan centang Firebase Hosting (kita pakai Vercel).
3. Muncul kode "firebaseConfig". Salin nilai apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId ke file config.js bagian FIREBASE.

## B. AKTIFKAN LOGIN (AUTHENTICATION)
1. Menu Build > Authentication > Get started > tab "Sign-in method" > pilih Email/Password > aktifkan > Save.
2. Tab "Settings" > "User actions" > MATIKAN "Enable create (sign-up)" supaya orang lain tidak bisa mendaftar sendiri. Akun hanya dibuat oleh pemilik.
3. Tab "Users" > "Add user": isi email dan password pemilik. SALIN "User UID" akun itu (kode panjang).
4. Tab "Settings" > "Authorized domains" > Add domain: isi alamat Vercel Anda (misal juragan-web.vercel.app) setelah langkah H.

## C. BUAT DATABASE (FIRESTORE)
1. Menu Build > Firestore Database > "Create database".
2. Lokasi: asia-southeast2 (Jakarta). Pilih "Start in production mode". Create.
3. Tab "Rules": hapus isinya, salin SELURUH isi firestore.rules, tempel, klik "Publish".

## D. DAFTARKAN PEMILIK
1. Firestore Database > tab "Data" > "Start collection" > Collection ID: users > Next.
2. Document ID: tempel UID dari langkah B3 (jangan pakai Auto-ID).
3. Tambah 3 field:
   - nama   (string)  : Pemilik
   - role   (string)  : owner
   - active (boolean) : true
4. Save. Tanpa dokumen ini akun tidak bisa masuk admin.

## E. TEMPAT FOTO & VIDEO (pilih satu)
### Pilihan 1: Cloudinary (gratis, tanpa kartu kredit, disarankan)
1. Daftar di https://cloudinary.com (paket gratis). Dari Dashboard salin "Cloud name".
2. Settings (ikon roda gigi) > Upload > "Upload presets" > Add upload preset: Signing mode = "Unsigned". Save, lalu salin nama preset.
3. Di config.js isi: MEDIA.mode = "cloudinary", cloudName, uploadPreset.
### Pilihan 2: Firebase Storage (WAJIB paket Blaze / berbayar sesuai pemakaian)
1. Upgrade project ke paket Blaze (perlu kartu/billing). Pasang peringatan anggaran di Google Cloud > Billing > Budgets.
2. Build > Storage > Get started. Untuk kuota gratis pilih lokasi US-CENTRAL1, US-EAST1, atau US-WEST1.
3. Tab "Rules": tempel isi storage.rules > Publish.
4. Di config.js isi MEDIA.mode = "firebase" (storageBucket harus sesuai nama bucket).

## F. ISI config.js
Lihat langkah A3 dan E. Simpan.

## G. MIGRASI DATA DARI SUPABASE (lewati jika mulai dari nol)
1. Buka migrasi.html di alamat website Anda (setelah langkah H) atau di komputer sendiri (klik dua kali file).
2. Login dengan akun pemilik (langkah B3).
3. Di Supabase > SQL Editor jalankan per tabel: select json_agg(t) from products t;
   Salin isi sel hasilnya (teks diawali "[") ke kolom produk. Ulangi untuk: settings, categories, highlights, product_media, packages, testimonials, gallery, faqs, sales, stock_history.
4. Klik "Impor semua ke Firestore". Hijau "v" berarti berhasil.
5. Foto lama tetap memakai alamat Supabase Storage. Biarkan project Supabase aktif sampai foto diunggah ulang lewat Admin (Produk > Ubah > Unggah).
6. Setelah selesai, HAPUS migrasi.html dari GitHub.
Akun admin lama tidak ikut dipindah. Buat ulang di Admin > Pengguna & Izin (langkah I).

## H. GITHUB DAN VERCEL
1. GitHub: unggah index.html, admin.html, config.js, firebase-db.js, vercel.json (dan migrasi.html sementara).
2. Vercel: Add New > Project > impor repositori > Framework Preset: Other > Deploy. Jika sebelumnya sudah ada project dari versi Supabase, cukup timpa file di repositori yang sama.
3. Salin alamat Vercel ke Firebase > Authentication > Settings > Authorized domains (langkah B4).

## I. TAMBAH ADMIN
1. Firebase > Authentication > Users > Add user (email dan password admin). Salin UID.
2. Buka /admin.html login sebagai pemilik > menu "Pengguna & Izin": tempel UID, isi nama, peran Admin, centang izin per modul > Simpan.
3. Pemilik otomatis punya semua izin. Hapus pengguna = akun tidak bisa masuk admin lagi.

## J. ISI WEBSITE
Login /admin.html > Pengaturan (nomor WhatsApp, alamat, warna, teks, skrip pesan) > Produk (tambah, unggah foto/video) > Paket, Testimoni, Galeri, FAQ.

## K. UJI
1. Website tampil dan produk muncul. Klik kambing membuka foto/video. Tombol WhatsApp membuka nomor yang benar.
2. Admin > Stok & Penjualan: catat transaksi Berhasil, stok berkurang dan tercatat di Riwayat. Batalkan, stok kembali.
3. Login sebagai admin biasa: hanya menu yang diizinkan yang muncul.

## KEAMANAN (wajib dibaca)
- Kunci apiKey Firebase memang tampil di website. Keamanan data dijaga oleh Firestore Rules, bukan oleh kunci itu.
- Batasi kunci: Google Cloud Console > APIs & Services > Credentials > Browser key > Application restrictions: HTTP referrers > isi domain Vercel Anda (https://NAMA.vercel.app/*) dan domain sendiri bila ada.
- Pendaftaran mandiri harus MATI (langkah B2).
- Jika memakai Cloudinary, siapa pun yang tahu preset unsigned bisa mengunggah ke akun Anda. Jangan bagikan preset. Pantau kuota di dashboard Cloudinary.
- Stok diubah lewat transaksi database (atomik) dan tidak bisa negatif. Aturan tidak bisa memaksa setiap perubahan stok disertai riwayat, jadi jangan beri izin Stok kepada orang yang tidak dipercaya.

## BIAYA & KUOTA
- Firestore paket gratis (Spark) memiliki kuota harian baca/tulis dan penyimpanan 1 GiB. Cek angka terbaru di https://firebase.google.com/pricing.
- Website menyimpan data publik di browser pengunjung selama 2 menit untuk menghemat kuota baca. Perubahan di admin bisa butuh sampai 2 menit untuk terlihat.
- Jika kuota habis, website menampilkan katalog kosong sampai kuota reset keesokan hari.

## MASALAH UMUM
- "Missing or insufficient permissions": Firestore Rules belum di-Publish, atau dokumen users/UID belum dibuat, atau role bukan owner.
- Admin hanya menampilkan "Ringkasan": role di dokumen users bukan "owner" dan izin belum diisi.
- auth/invalid-credential: email/password salah. auth/unauthorized-domain: tambahkan domain di Authorized domains.
- Muncul tautan "requires an index" di Console (F12): klik tautannya lalu Create index.
- Unggah gagal "Cloudinary belum diatur": isi cloudName dan uploadPreset di config.js.
- Produk tidak tampil: pastikan statusnya "aktif" dan Rules sudah dipasang.
