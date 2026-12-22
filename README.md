# SHELLORA — From the Sea, For the Earth

Paket web responsif dengan desain mengikuti screenshot SHELLORA: splash hijau kebiruan, beranda, kartu cara kerja, nilai tukar, navigasi bawah, dan tombol bantuan. Fitur tambahan: informasi produk, pembelian, penukaran kerang, login username/password, login Google (opsional), riwayat, dashboard admin, dan chatbot.

## Isi folder
- `index.html`, `style.css`, `app.js`: frontend.
- `config.js`: URL Web App Apps Script dan Google OAuth Client ID.
- `google-apps-script/Code.gs`: backend dan penyimpanan Google Sheets.
- `api/chat.js`: endpoint chatbot OpenAI untuk Vercel.

## 1. Siapkan Google Sheets dan Apps Script
1. Buat Google Spreadsheet baru. Salin ID dari URL: bagian di antara `/d/` dan `/edit`.
2. Buka **Extensions → Apps Script** dari spreadsheet tersebut.
3. Ganti isi `Code.gs` dengan file `google-apps-script/Code.gs` dari ZIP ini.
4. Isi `SPREADSHEET_ID` dengan ID spreadsheet.
5. Isi `GOOGLE_CLIENT_ID` jika ingin login Google. Jika belum menyiapkan Google OAuth, biarkan placeholder dan gunakan login username/password.
6. Ganti `email-admin-anda@gmail.com` pada `ADMIN_EMAILS` dengan email Google admin yang benar. Jangan mengandalkan tombol admin di frontend; peran admin ditentukan backend.
7. Klik Save. Jalankan fungsi `doGet` sekali jika diminta otorisasi, lalu izinkan akses yang diperlukan.
8. Klik **Deploy → New deployment → Web app**. Pilih **Execute as: Me** dan **Who has access: Anyone**, lalu Deploy. Salin URL Web App yang berakhiran `/exec`.
9. Setiap kali mengubah Apps Script, buat **Deploy → Manage deployments → Edit → New version → Deploy** agar perubahan aktif.

## 2. Hubungkan frontend ke Apps Script
1. Buka `config.js` di GitHub.
2. Isi `API_URL` dengan URL `/exec` dari Apps Script.
3. Jika login Google sudah disiapkan, isi `GOOGLE_CLIENT_ID`. Jika belum, biarkan placeholder.
4. Commit perubahan.

## 3. Atur chatbot di Vercel
1. Di Vercel, buka project → **Settings → Environment Variables**.
2. Tambahkan `OPENAI_API_KEY` dengan secret API key dari OpenAI Platform. Jangan pernah menaruh key ini di `config.js`, GitHub, atau frontend.
3. (Opsional) Tambahkan `OPENAI_MODEL` dengan nilai `gpt-4o-mini`.
4. Pilih Production (dan Preview bila diperlukan), Save, lalu lakukan Redeploy.

## 4. Deploy ke Vercel
1. Import repository GitHub ini ke Vercel.
2. Root Directory tetap `./` dan Framework Preset `Other`.
3. Tidak perlu Build Command atau Output Directory khusus untuk situs statis ini.
4. Tambahkan Environment Variables chatbot seperti langkah 3.
5. Klik Deploy. Setelah deploy, buka domain Vercel.

## 5. Buat akun admin
1. Buka aplikasi dan daftar akun dengan username serta password.
2. Untuk menjadikan akun tersebut admin, buka Google Sheets → tab `Users` (dibuat otomatis setelah permintaan pertama) dan ubah kolom `role` untuk akun tersebut menjadi `admin`.
3. Keluar lalu masuk kembali. Dashboard admin akan muncul melalui menu akun/riwayat. Admin dan pengguna memakai satu aplikasi, tetapi akses admin diperiksa di backend.

## Catatan penting sebelum digunakan sungguhan
- Ganti harga dan rasio tukar di bagian atas `Code.gs` sesuai keputusan bisnis Shellora. Nilai awal pada beranda hanya contoh tampilan.
- Pastikan admin memverifikasi pesanan dan pembayaran secara manual. Paket ini belum memproses pembayaran otomatis atau pengiriman otomatis.
- Google Apps Script Web App dengan akses Anyone menerima request publik; endpoint tetap memvalidasi sesi dan role admin. Gunakan password kuat, batasi admin, dan tinjau keamanan sebelum menyimpan data pelanggan sungguhan.
- Login Google memerlukan OAuth Client ID tipe Web dan konfigurasi Authorized JavaScript origins untuk domain Vercel kamu.
- Jangan membagikan API key OpenAI, password, token, atau akses admin kepada orang lain.
