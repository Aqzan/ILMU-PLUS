# ILMU+

Portal pendidikan Islam interaktif untuk remaja berusia 13–19 tahun.

## Status pembangunan
- **Fasa 1:** Homepage dan identiti visual responsif.
- **Fasa 2:** 18 pelajaran contoh merentasi enam kategori, penapis, paparan nota dan kemajuan tempatan.
- **Fasa 3:** Prototaip pengurusan kandungan tempatan serta skema Supabase dengan Row Level Security.

## Teknologi semasa
- HTML, CSS dan JavaScript vanilla.
- localStorage untuk kemajuan tanpa akaun dan draf admin demo.
- Supabase SQL schema disediakan tetapi belum disambungkan kepada projek.
- PWA manifest asas.

## Jalankan
Buka `index.html` atau gunakan Live Server. Pengurusan kandungan demo berada di `admin.html`.

## Admin demo — penting
`admin.html` bukan sistem admin production. Draf disimpan hanya dalam localStorage pelayar semasa. Sesiapa yang membuka halaman boleh menggunakannya; perubahan tidak diterbitkan kepada semua pelawat. Eksport/import JSON disediakan untuk memindahkan draf.

## Supabase
1. Cipta projek Supabase.
2. Jalankan `supabase/schema.sql` dalam SQL Editor.
3. Daftarkan akaun admin yang dipercayai.
4. Jalankan arahan bootstrap admin di hujung SQL menggunakan e-mel admin sebenar.
5. Sambungkan frontend melalui Supabase Auth dan anon/publishable key sahaja.
6. Jangan sekali-kali letakkan service_role key di frontend.
7. Untuk kuiz, gunakan Edge Function untuk menghantar pilihan jawapan tanpa mendedahkan medan `is_correct`, kemudian sahkan jawapan di server.

## Deploy
Boleh deploy sebagai laman statik ke Cloudflare Pages atau GitHub Pages. Build command kosong; output directory root.

## Integriti kandungan
Kandungan pembelajaran yang ada ialah bahan pengenalan contoh, bukan fatwa. Semak semua dalil, teks Arab, terjemahan, status hadis dan huraian dengan sumber berautoriti serta penyemak agama berkelayakan sebelum penerbitan rasmi.
