# Öne Çık: profil sayfası uygulama planı

Onaylanan tasarım: https://claude.ai/artifact/ArDE8KBQQXZLRbHMAUzySV (4 ekran).
Sitenin canlı paketinden (15 Aralık 2026) çıkarılan mevcut yapı aşağıda; yeni bir backend gerekmiyor.

## Sitede zaten olanlar

| Ne | Nerede |
|---|---|
| Öne çıkma durumu | `profiles.featured_until` (tarih); `ft(profile)` = `featured_until >= bugün (Europe/Istanbul)` |
| Paketler, fiyat, kontenjan | `rpc("hizmet_paketler")` → `paketler[tur="one_cik"]` (30 gün 249 ₺, 90 gün 599 ₺), `oneCikAcik`, `kontenjan {dolu, toplam, bos}` |
| Kullanıcının talepleri | `rpc("hizmet_taleplerim")` → `liste[].durum` ("beklemede"…), `oneCikmaBitis` |
| Hook | `eu()` → `{ paket, benim }` |
| Kart stili | `.ikart--one-cikan`, `.ikart-etiket--one-cikan` (turuncu çerçeve + etiket) |
| Şeffaflık metni | `S0` = "Öne çıkan profil: içerik üreticisi bu profili öne çıkarma paketiyle üst sırada gösteriyor" |
| Satın alma sayfası | `/dashboard/influencer/one-cik` |
| Benzer öneri kutusu | `hz-vitrin--inf` bileşeni (panelde); `lp({yer})` liste içi öneri |

## Yapılacaklar (her biri ayrı commit, geri alınabilir)

1. **Profil başlığı (ekran 1):** Profil sayfasında `ft(influencer)` doğruysa başlık kartına `profil-kart--one-cikan` sınıfı:
   - turuncu çerçeve (`.ikart--one-cikan` gölgesinin aynısı) ve üstte 6 px amber→turuncu şerit,
   - avatar etrafında 4 px amber→turuncu halka,
   - isim yanında "Öne çıkan" etiketi (amber zemin, `#431407` yazı; beyaz yazı kontrastı yetmiyor),
   - kartın altında `#fff7ed` zeminli şeffaflık satırı: "Bu profil, içerik üreticisinin Öne Çık paketiyle listelerde üst sırada gösteriliyor."
2. **Benzer içerik üreticileri:** Öne çıkanlar başta sıralanır ve kartlarında `ikart--one-cikan` kullanılır.
3. **Influencer'a öneri (ekran 2 ve 3):** Yeni `ProfilOneCikOnerisi` bileşeni, profil başlığının hemen altında. Ancak şu koşulların hepsi sağlanırsa gösterilir:
   - bakan kişinin rolü `influencer`,
   - bakılan profil `ft()` (öne çıkıyor) ve bakanın kendi profili değil,
   - `paket.oneCikAcik`,
   - bakan kişi öne çıkmıyor (`!ft(benimProfil)`),
   - `one_cik` paketlerinden birinde durumu "beklemede" olan bir talebi yok,
   - `localStorage["oneCikOneriGizle"]` tarihi geçmiş (try/catch ile okunur).

   İçerik:
   - Başlık "{Ad} gibi sen de markaların ilk gördüğü profillerden ol".
   - 30 ve 90 gün seçim kartları. Fiyatlar `paketler`den gelir; günlük fiyat ve "%X avantajlı" rozeti mevcut `oj()` hesabıyla bulunur.
   - "Öne Çık" düğmesi `/dashboard/influencer/one-cik?paket=<kod>` adresine gider.
   - Kontenjan "{toplam} kişilik kontenjanda {bos} yer boş" diye yazılır; `bos = 0` ise düğme "Sıraya gir" olur.
   - Bakanın kendi kartının öne çıkmış hâlinin önizlemesi gösterilir.
   - "Şimdi değil" 7 gün gizler.
   - Mobilde (640 px altı) aynı içerik, ekranın altında kapatılabilir bir bara dönüşür (kapatma düğmesi 44 px, `aria-label`).
4. **Profil sahibi (ekran 4):** Kendi profiline bakan ve `ft()` doğru olan kullanıcıya üstte "Profilin {oneCikmaBitis}'e kadar öne çıkıyor" satırı ve "Süreyi uzat" bağlantısı. Bu satır yalnızca profil sahibine gösterilir.
5. **Ölçüm (öneri):** Öneri kutusunun gösterilme, tıklanma ve kapatılma sayıları sayılır, böylece 2–3 hafta sonra işe yarayıp yaramadığı görülür. Kişisel veri tutulmaz.

## Kurallar

- Marka ve misafir satış mesajı görmez; onlar için yalnızca etiket ve şeffaflık satırı gösterilir.
- Başkasının öne çıkma bitiş tarihi gösterilmez.
- "3 kat görüntülenme" gibi ölçülmemiş iddia yazılmaz.
- SSR/prerender çıktısında etiket ve şeffaflık satırı da bulunur; öneri kutusu yalnızca istemcide, giriş yapılmışsa görünür.
