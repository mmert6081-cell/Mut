import { test } from "node:test";
import assert from "node:assert/strict";
import { kampanyaAyristir, profilAyristir } from "../scripts/veri-guncelle.mjs";

const NAV = '<nav class="on-alt"><p><b>Platform</b> · <a href="/x">Influencer\'lar</a> · 5 B takipçi örneği</p></nav>';

test("kampanya: yeni meta satırı ayrı alanlara bölünür, nav okunmaz", () => {
  const html = `<div id="root"><main class="on"><h1>Kasım ayı mum workshop </h1><p>Marka: esinti mum design · Kategori: Eğitim · Son başvuru: 30 Kasım 2026 · Bütçe: 3.000 ₺</p><p>Atölyede mum workshop</p><h2>Aranan içerik üreticisi</h2><p>Ümraniye İstanbul<br>Saat 15:00</p><h2>Teslim edilecekler</h2><ul><li>1 Reels</li><li>3 Hikâye (konum etiketiyle)</li></ul><h2>Nasıl başvurulur?</h2><p>Kaydolun</p></main>${NAV}</div>`;
  const k = kampanyaAyristir("k1", html);
  assert.equal(k.baslik, "Kasım ayı mum workshop");
  assert.equal(k.marka, "esinti mum design");
  assert.equal(k.kategori, "Eğitim");
  assert.equal(k.son_basvuru, "30 Kasım 2026");
  assert.equal(k.butce, "3.000 ₺");
  assert.deepEqual(k.teslimatlar, ["1 Reels", "3 Hikâye (konum etiketiyle)"]);
  assert.match(k.aciklama, /^Atölyede mum workshop\nAranan: Ümraniye İstanbul/);
  assert.doesNotMatch(k.aciklama, /Kaydolun|Platform/);
});

test("kampanya: eski biçim (meta satırı yok) hâlâ çalışır", () => {
  const k = kampanyaAyristir("k2", '<div id="root"><main class="on"><h1>Lokum</h1><p>Ertokuş Efendi</p><p>Açıklama</p></main></div>');
  assert.equal(k.marka, "Ertokuş Efendi");
  assert.equal(k.kategori, null);
  assert.equal(k.aciklama, "Açıklama");
});

test("profil: alt menüdeki 'takipçi' metni profil satırı sanılmaz", () => {
  const html = `<div id="root"><main class="on"><h1>Ayşe</h1><p>@ayse</p><p>Yemek &amp; Mutfak · İzmir · 12 B takipçi · instagram</p><h2>Fiyatlar</h2><ul><li>Reels: 2.000 ₺</li></ul></main>${NAV}</div>`;
  const p = profilAyristir("p1", html);
  assert.equal(p.takipci, 12000);
  assert.equal(p.sehir, "İzmir");
  assert.deepEqual(p.fiyatlar, { Reels: 2000 });
});
