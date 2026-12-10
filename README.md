# ILMU+

Portal pendidikan Islam interaktif untuk remaja berusia 13–19 tahun.

## Status pembangunan
- **Fasa 1:** Homepage dan identiti visual responsif.
- **Fasa 2:** 18 pelajaran contoh merentasi enam kategori, penapis, paparan nota dan kemajuan tempatan.
- **Fasa 3:** Prototaip pengurusan kandungan tempatan serta skema Supabase dengan Row Level Security.

## Teknologi semasa
- HTML, CSS dan JavaScript vanilla.
- localStorage untuk kemajuan pelawat tanpa akaun dan draf admin demo.
- Supabase Auth untuk daftar/log masuk serta penyegerakan kemajuan akaun (aktif selepas SQL schema dijalankan).
- `supabase-client.js` mengandungi Project URL dan publishable key; key ini memang untuk frontend, tetapi semua akses data tetap mesti dikawal oleh RLS.
- PWA manifest asas.

## Jalankan
Buka `index.html` atau gunakan Live Server. Pengurusan kandungan demo berada di `admin.html`.

## Admin demo — penting
`admin.html` bukan sistem admin production. Draf disimpan hanya dalam localStorage pelayar semasa. Sesiapa yang membuka halaman boleh menggunakannya; perubahan tidak diterbitkan kepada semua pelawat. Eksport/import JSON disediakan untuk memindahkan draf.

## Supabase
1. Projek Supabase disambungkan dalam `supabase-client.js` menggunakan Project URL dan publishable key.
2. Buka Supabase Dashboard → SQL Editor → New query.
3. Salin keseluruhan kandungan `supabase/schema.sql` dari repo ini, tampal ke SQL Editor dan klik Run.
4. Daftar akaun melalui butang **Log masuk** di portal. Jika pengesahan e-mel diaktifkan, sahkan e-mel sebelum log masuk.
5. Kemajuan pelajaran akaun akan disegerakkan ke jadual `lesson_progress`; pelawat tanpa akaun masih menggunakan localStorage.
6. Admin dashboard masih prototaip localStorage dan BELUM disambungkan ke Supabase Auth/database. Jangan gunakan untuk operasi admin sebenar.
7. Jangan sekali-kali letakkan Secret Key / service_role key di frontend.
8. Untuk kuiz, gunakan Edge Function untuk menghantar pilihan jawapan tanpa mendedahkan medan `is_correct`, kemudian sahkan jawapan di server.

## Deploy
Boleh deploy sebagai laman statik ke Cloudflare Pages atau GitHub Pages. Build command kosong; output directory root.

## Integriti kandungan
Kandungan pembelajaran yang ada ialah bahan pengenalan contoh, bukan fatwa. Semak semua dalil, teks Arab, terjemahan, status hadis dan huraian dengan sumber berautoriti serta penyemak agama berkelayakan sebelum penerbitan rasmi.
