import { test } from "node:test";
import assert from "node:assert/strict";
import { uyumKontrol } from "../src/uyum.js";

const kurallar = (r) => r.bulgular.map((b) => b.kural);

test("uygun metin: başta Reklam ibaresi + marka", () => {
  const r = uyumKontrol({ metin: "Reklam | @ertokusefendi Kahvenin yanına lokum yakışır, misafirlerime ikram ettim ☕", reklam_veren: "Ertokuş Efendi" });
  assert.equal(r.sonuc, "uygun");
  assert.equal(r.puan, 100);
});

test("ibare yok -> riskli", () => {
  const r = uyumKontrol({ metin: "Bu kremi çok sevdim, siz de deneyin!" });
  assert.equal(r.sonuc, "riskli");
  assert.ok(kurallar(r).includes("reklam_ibaresi"));
});

test("yalnızca #işbirliği -> uyarı (Reklam/Tanıtım aranır)", () => {
  const r = uyumKontrol({ metin: "Yeni sezon çantalar geldi #işbirliği" });
  const b = r.bulgular.find((x) => x.kural === "reklam_ibaresi");
  assert.equal(b.seviye, "uyari");
});

test("sağlık beyanı fitness kategorisinde hata, üstünlük iddiası uyarı", () => {
  const r = uyumKontrol({ metin: "#reklam Bu çay 1 haftada zayıflatıyor, piyasadaki en iyi çay!", kategori: "Fitness & Sağlık" });
  assert.equal(r.sonuc, "riskli");
  assert.equal(r.bulgular.find((x) => x.kural === "saglik_beyani").seviye, "hata");
  assert.ok(kurallar(r).includes("ustunluk_iddiasi"));
});

test("ibare sonda kalırsa konum uyarısı", () => {
  const r = uyumKontrol({ metin: "a".repeat(200) + " #reklam" });
  assert.ok(kurallar(r).includes("reklam_ibaresi_konumu"));
});

test("çocuğa doğrudan çağrı -> hata", () => {
  const r = uyumKontrol({ metin: "Tanıtım: Bu oyuncağı annene söyle hemen al!", kategori: "Anne & Çocuk" });
  assert.equal(r.bulgular.find((x) => x.kural === "cocuk_dogrudan_cagri").seviye, "hata");
});

test("reklam veren adı eksik, yapay zekâ ve indirim bilgisi", () => {
  const r = uyumKontrol({ metin: "#reklam Yapay zeka ile çektiğim bu kare çok tuttu, %20 indirim kodu: ABC", reklam_veren: "Marka X" });
  assert.deepEqual(new Set(kurallar(r)), new Set(["reklam_veren", "yapay_zeka", "indirim_kosullari"]));
});

test("boş metin", () => {
  assert.equal(uyumKontrol({ metin: "  " }).sonuc, "duzeltilmeli");
});

test("vize/oturum garantisi -> hata", () => {
  const r = uyumKontrol({ metin: "Reklam | @globalinvest İspanya'da garantili oturum! Vatandaşlık kesin, ret garantisi yok.", reklam_veren: "globalinvest" });
  assert.equal(r.sonuc, "riskli");
  assert.ok(r.bulgular.some((b) => b.kural === "garanti_vaadi" && b.seviye === "hata"));
});

test("kesin kazanç vaadi -> hata", () => {
  const r = uyumKontrol({ metin: "Reklam | @fgstrade Bu eğitimle ayda 50.000 TL kazan, kesin kazanç ve risksiz getiri!", reklam_veren: "fgstrade" });
  const k = r.bulgular.find((b) => b.kural === "kesin_kazanc");
  assert.ok(k && k.seviye === "hata");
  assert.match(k.aciklama, /kesin kazanç/);
});

test("sürekli indirim uyarı, önceki fiyat bilgi", () => {
  const r = uyumKontrol({ metin: "Reklam | @dutyfree Burada sürekli indirim var! 4.000 TL yerine 2.000 TL, %50 indirim 31 Aralık'a kadar geçerli.", reklam_veren: "dutyfree" });
  assert.ok(r.bulgular.some((b) => b.kural === "surekli_indirim" && b.seviye === "uyari"));
  assert.ok(r.bulgular.some((b) => b.kural === "onceki_fiyat" && b.seviye === "bilgi"));
});

test("yeni kurallar temiz metinde tetiklenmez", () => {
  const r = uyumKontrol({ metin: "Reklam | @retni Retni tatlı soslarını kahvaltıda denedim, en sevdiğim karamel oldu.", reklam_veren: "retni" });
  assert.ok(!r.bulgular.some((b) => ["garanti_vaadi", "kesin_kazanc", "surekli_indirim", "onceki_fiyat"].includes(b.kural)));
  assert.equal(r.sonuc, "uygun");
});
