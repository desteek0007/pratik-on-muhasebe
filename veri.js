/* Pratik Ön Muhasebe – Eğitim Programı
   veri.js: yardımcılar, fiş türleri, veri saklama, hesaplar, örnek veriler.
   Bütün kayıtlar sadece bu tarayıcıda (localStorage) tutulur. İnternete hiçbir şey gönderilmez. */

/* ---------------- yardımcılar ---------------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yuvarla = (n) => Math.round((Number(n) || 0) * 100 + Number.EPSILON) / 100;
const TL = (n) => (Number(n) || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sayiYaz = (n, hane = 3) => (Number(n) || 0).toLocaleString('tr-TR', { maximumFractionDigits: hane });
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// "1.250,50" / "1250,5" / "1250.5" hepsini okur. Tutar alanlarında "1.500" = bin beş yüz sayılır.
function sayiCoz(s, tutar = false) {
  if (typeof s === 'number') return s;
  s = String(s ?? '').trim().replace(/\s|₺|TL/gi, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (tutar && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function bugun() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function tarihYaz(iso) {
  if (!iso) return '';
  const [y, a, g] = iso.split('-');
  return `${g}.${a}.${y}`;
}
function gunEkle(iso, gun) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + (Number(gun) || 0));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const gunFarki = (a, b) => Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 86400000);
const tarihSirala = (a, b) => (a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : (a.sira || 0) - (b.sira || 0));

function sonrakiNo(liste, onek) {
  let enBuyuk = 0;
  for (const r of liste) {
    if (r.no && r.no.startsWith(onek)) {
      const n = parseInt(r.no.slice(onek.length), 10);
      if (n > enBuyuk) enBuyuk = n;
    }
  }
  return onek + String(enBuyuk + 1).padStart(6, '0');
}

/* ---------------- fiş türleri ----------------
   cari: 'B' = cari hesaba BORÇ yazar, 'A' = ALACAK yazar.
   stok: +1 = stoğa giriş, -1 = stoktan çıkış. */
const FATURA_TUR = {
  SATIS: { ad: 'Toptan Satış Faturası', kisa: 'Satış Faturası', yon: 'satis', cari: 'B', stok: -1, onek: 'SF', kdv: 'hesaplanan' },
  PERAKENDE: { ad: 'Perakende Satış Faturası', kisa: 'Perakende Satış', yon: 'satis', cari: 'B', stok: -1, onek: 'PF', kdv: 'hesaplanan' },
  SATIS_IADE: { ad: 'Satıştan İade Faturası', kisa: 'Satış İadesi', yon: 'satis', cari: 'A', stok: +1, onek: 'SİF', kdv: 'hesaplanan', iade: true },
  ALIS: { ad: 'Satınalma Faturası', kisa: 'Alış Faturası', yon: 'alis', cari: 'A', stok: +1, onek: 'AF', kdv: 'indirilecek' },
  ALIS_IADE: { ad: 'Satınalma İade Faturası', kisa: 'Alış İadesi', yon: 'alis', cari: 'B', stok: -1, onek: 'AİF', kdv: 'indirilecek', iade: true },
};
const IRSALIYE_TUR = {
  SATIS: { ad: 'Toptan Satış İrsaliyesi', kisa: 'Satış İrsaliyesi', yon: 'satis', stok: -1, onek: 'Sİ', fatura: 'SATIS' },
  ALIS: { ad: 'Satınalma İrsaliyesi', kisa: 'Alış İrsaliyesi', yon: 'alis', stok: +1, onek: 'Aİ', fatura: 'ALIS' },
};
const MALZEME_FIS_TUR = {
  GIRIS: { ad: 'Malzeme Giriş Fişi (Devir / Üretimden Giriş)', kisa: 'Giriş Fişi', stok: +1, onek: 'MG' },
  CIKIS: { ad: 'Malzeme Çıkış Fişi (Sarf / Kullanım)', kisa: 'Sarf Fişi', stok: -1, onek: 'MÇ' },
  FAZLA: { ad: 'Sayım Fazlası Fişi', kisa: 'Sayım Fazlası', stok: +1, onek: 'SYF' },
  EKSIK: { ad: 'Sayım Eksiği Fişi', kisa: 'Sayım Eksiği', stok: -1, onek: 'SYE' },
  FIRE: { ad: 'Fire Fişi', kisa: 'Fire', stok: -1, onek: 'FR' },
};
const KASA_TUR = {
  TAHSILAT: { ad: 'Cari Hesap Tahsilatı (Nakit)', kisa: 'Nakit Tahsilat', kasa: +1, cari: 'A', onek: 'KT' },
  ODEME: { ad: 'Cari Hesap Ödemesi (Nakit)', kisa: 'Nakit Ödeme', kasa: -1, cari: 'B', onek: 'KÖ' },
  MASRAF: { ad: 'Masraf (Gider) Ödemesi', kisa: 'Masraf', kasa: -1, onek: 'KM' },
  GELIR: { ad: 'Diğer Gelir', kisa: 'Diğer Gelir', kasa: +1, onek: 'KG' },
  BANKAYA: { ad: 'Bankaya Yatırılan', kisa: 'Bankaya Yatırılan', kasa: -1, banka: +1, onek: 'KBY' },
  BANKADAN: { ad: 'Bankadan Çekilen', kisa: 'Bankadan Çekilen', kasa: +1, banka: -1, onek: 'KBÇ' },
};
const BANKA_TUR = {
  GELEN: { ad: 'Gelen Havale / EFT', kisa: 'Gelen Havale', banka: +1, cari: 'A', onek: 'BG' },
  GIDEN: { ad: 'Gönderilen Havale / EFT', kisa: 'Gönderilen Havale', banka: -1, cari: 'B', onek: 'BÇ' },
  POS: { ad: 'Kredi Kartı (POS) Tahsilatı', kisa: 'POS Tahsilatı', banka: +1, cari: 'A', onek: 'POS' },
  MASRAF: { ad: 'Banka Masrafı', kisa: 'Banka Masrafı', banka: -1, onek: 'BM' },
};
const CARI_FIS_TUR = {
  ACILIS_B: { ad: 'Açılış Fişi (Borç Devri)', kisa: 'Açılış (Borç)', cari: 'B', onek: 'AÇB' },
  ACILIS_A: { ad: 'Açılış Fişi (Alacak Devri)', kisa: 'Açılış (Alacak)', cari: 'A', onek: 'AÇA' },
  BORC: { ad: 'Borç Dekontu', kisa: 'Borç Dekontu', cari: 'B', onek: 'BD' },
  ALACAK: { ad: 'Alacak Dekontu', kisa: 'Alacak Dekontu', cari: 'A', onek: 'AD' },
};
const CEK_ISLEM = {
  CIRO: { ad: 'Cariye Ciro (Tedarikçiye Verildi)', durum: 'Ciro edildi' },
  TAHSIL_KASA: { ad: 'Tahsil Edildi (Kasaya)', durum: 'Tahsil edildi' },
  TAHSIL_BANKA: { ad: 'Tahsil Edildi (Bankaya)', durum: 'Tahsil edildi' },
  KARSILIKSIZ: { ad: 'Karşılıksız Çıktı', durum: 'Karşılıksız' },
};
const CARI_TURLERI = ['Alıcı', 'Satıcı', 'Alıcı + Satıcı'];
const MALZEME_TURLERI = ['Ticari Mal', 'Hammadde', 'Mamul', 'Hizmet'];
const BIRIMLER = ['Adet', 'Plaka', 'Metre', 'm²', 'Kg', 'Takım', 'Paket', 'Saat'];
const KDV_ORANLARI = [20, 10, 1, 0];
const MASRAF_TURLERI = ['Kira', 'Elektrik', 'Su', 'Doğalgaz', 'Telefon / İnternet', 'Yemek', 'Yakıt', 'Kargo', 'Kırtasiye', 'Personel', 'Diğer'];

/* ---------------- veri saklama ---------------- */
const ANAHTAR = 'pratik-on-muhasebe-egitim-v1';
const LISTELER = ['cariler', 'malzemeler', 'kasalar', 'bankalar', 'faturalar', 'irsaliyeler', 'malzemeFisleri', 'kasaFisleri', 'bankaFisleri', 'cariFisleri', 'cekler'];
let V;

function bosVeri() {
  const v = { surum: 1, firma: { ad: 'ÖRNEK MOBİLYA SAN. VE TİC. LTD. ŞTİ.', kisaAd: 'ÖRNEK MOBİLYA', vergiDairesi: 'Örnek Vergi Dairesi', vergiNo: '0000000000', adres: 'Örnek Mah. Eğitim Cad. No: 1', il: 'Antalya', tel: '0 (000) 000 00 00', donem: String(new Date().getFullYear()) } };
  for (const l of LISTELER) v[l] = [];
  return v;
}
function veriYukle() {
  try {
    const s = localStorage.getItem(ANAHTAR);
    if (s) {
      const v = JSON.parse(s);
      for (const l of LISTELER) v[l] ||= [];
      return v;
    }
  } catch (e) { /* tarayıcı izin vermiyorsa örnek veriyle açılır */ }
  return null;
}
let kayitUyarisi = false;
function veriKaydet() {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(V));
    kayitUyarisi = false;
  } catch (e) {
    kayitUyarisi = true;
  }
}
const bul = (liste, id) => V[liste].find((r) => r.id === id);
const cariAdi = (id) => bul('cariler', id)?.unvan || '';
const cariKodAd = (id) => { const c = bul('cariler', id); return c ? `${c.kod} · ${c.unvan}` : ''; };
const malzemeAdi = (id) => bul('malzemeler', id)?.ad || '';
const kasaAdi = (id) => bul('kasalar', id)?.ad || '';
const bankaAdi = (id) => { const b = bul('bankalar', id); return b ? b.ad : ''; };

/* ---------------- hesaplar ---------------- */
function satirHesap(s, iskontolu = true) {
  const brut = (Number(s.miktar) || 0) * (Number(s.fiyat) || 0);
  const isk = iskontolu ? brut * (Number(s.isk) || 0) / 100 : 0;
  const matrah = brut - isk;
  const kdv = matrah * (Number(s.kdv) || 0) / 100;
  return { brut, isk, matrah, kdv, toplam: matrah + kdv };
}
function belgeToplam(b) {
  let brut = 0, isk = 0, matrah = 0, kdv = 0;
  const kdvler = {};
  for (const s of b.satirlar || []) {
    const h = satirHesap(s);
    brut += h.brut; isk += h.isk; matrah += h.matrah; kdv += h.kdv;
    kdvler[s.kdv] = (kdvler[s.kdv] || 0) + h.kdv;
  }
  return { brut: yuvarla(brut), isk: yuvarla(isk), matrah: yuvarla(matrah), kdv: yuvarla(kdv), genel: yuvarla(yuvarla(matrah) + yuvarla(kdv)), kdvler };
}
const cekDurum = (c) => (c.islemler?.length ? CEK_ISLEM[c.islemler[c.islemler.length - 1].tip].durum : 'Portföyde');

// Bütün cari hareketleri: {tarih, tip, no, aciklama, cariId, borc, alacak, vade, kaynak}
function cariHareketleri() {
  const h = [];
  let sira = 0;
  for (const f of V.faturalar) {
    const t = FATURA_TUR[f.tur], top = belgeToplam(f).genel;
    h.push({ tarih: f.tarih, sira: sira++, tip: t.kisa, no: f.no, aciklama: f.aciklama || '', cariId: f.cariId, borc: t.cari === 'B' ? top : 0, alacak: t.cari === 'A' ? top : 0, vade: f.vade || f.tarih, kaynak: { liste: 'faturalar', id: f.id } });
  }
  for (const k of V.kasaFisleri) {
    const t = KASA_TUR[k.tur];
    if (!t.cari || !k.cariId) continue;
    h.push({ tarih: k.tarih, sira: sira++, tip: t.kisa, no: k.no, aciklama: k.aciklama || '', cariId: k.cariId, borc: t.cari === 'B' ? k.tutar : 0, alacak: t.cari === 'A' ? k.tutar : 0, kaynak: { liste: 'kasaFisleri', id: k.id } });
  }
  for (const b of V.bankaFisleri) {
    const t = BANKA_TUR[b.tur];
    if (!t.cari || !b.cariId) continue;
    h.push({ tarih: b.tarih, sira: sira++, tip: t.kisa, no: b.no, aciklama: b.aciklama || '', cariId: b.cariId, borc: t.cari === 'B' ? b.tutar : 0, alacak: t.cari === 'A' ? b.tutar : 0, kaynak: { liste: 'bankaFisleri', id: b.id } });
  }
  for (const c of V.cariFisleri) {
    const t = CARI_FIS_TUR[c.tur];
    h.push({ tarih: c.tarih, sira: sira++, tip: t.kisa, no: c.no, aciklama: c.aciklama || '', cariId: c.cariId, borc: t.cari === 'B' ? c.tutar : 0, alacak: t.cari === 'A' ? c.tutar : 0, vade: c.tarih, kaynak: { liste: 'cariFisleri', id: c.id } });
  }
  for (const c of V.cekler) {
    h.push({ tarih: c.tarih, sira: sira++, tip: `${c.tur} Girişi`, no: c.no, aciklama: `Vade ${tarihYaz(c.vade)}${c.aciklama ? ' · ' + c.aciklama : ''}`, cariId: c.cariId, borc: 0, alacak: c.tutar, kaynak: { liste: 'cekler', id: c.id } });
    for (const i of c.islemler || []) {
      if (i.tip === 'CIRO') h.push({ tarih: i.tarih, sira: sira++, tip: `${c.tur} Cirosu`, no: c.no, aciklama: `${c.tur} verildi, vade ${tarihYaz(c.vade)}`, cariId: i.cariId, borc: c.tutar, alacak: 0, vade: i.tarih, kaynak: { liste: 'cekler', id: c.id } });
      if (i.tip === 'KARSILIKSIZ') h.push({ tarih: i.tarih, sira: sira++, tip: `Karşılıksız ${c.tur}`, no: c.no, aciklama: `${c.tur} karşılıksız çıktı, alacak geri yazıldı`, cariId: c.cariId, borc: c.tutar, alacak: 0, vade: i.tarih, kaynak: { liste: 'cekler', id: c.id } });
    }
  }
  return h.sort(tarihSirala);
}
function cariBakiyeleri() {
  const m = {};
  for (const c of V.cariler) m[c.id] = { borc: 0, alacak: 0, bakiye: 0 };
  for (const x of cariHareketleri()) {
    const b = (m[x.cariId] ||= { borc: 0, alacak: 0, bakiye: 0 });
    b.borc += x.borc; b.alacak += x.alacak;
  }
  for (const k in m) { m[k].borc = yuvarla(m[k].borc); m[k].alacak = yuvarla(m[k].alacak); m[k].bakiye = yuvarla(m[k].borc - m[k].alacak); }
  return m;
}
const bakiyeYaz = (b) => (Math.abs(b) < 0.005 ? '0,00' : `${TL(Math.abs(b))} ${b > 0 ? '(B)' : '(A)'}`);

// Kasa ve banka hareketleri: {tarih, tip, no, aciklama, hesapId, giris, cikis, kaynak}
function kasaHareketleri() {
  const h = [];
  let sira = 0;
  for (const k of V.kasaFisleri) {
    const t = KASA_TUR[k.tur];
    const kimden = k.cariId ? cariAdi(k.cariId) : k.tur === 'MASRAF' ? (k.masrafTuru || 'Masraf') : k.bankaId ? bankaAdi(k.bankaId) : '';
    h.push({ tarih: k.tarih, sira: sira++, tip: t.kisa, no: k.no, aciklama: [kimden, k.aciklama].filter(Boolean).join(' · '), hesapId: k.kasaId, giris: t.kasa > 0 ? k.tutar : 0, cikis: t.kasa < 0 ? k.tutar : 0, kaynak: { liste: 'kasaFisleri', id: k.id } });
  }
  for (const c of V.cekler) for (const i of c.islemler || []) {
    if (i.tip === 'TAHSIL_KASA') h.push({ tarih: i.tarih, sira: sira++, tip: `${c.tur} Tahsili`, no: c.no, aciklama: cariAdi(c.cariId), hesapId: i.kasaId, giris: c.tutar, cikis: 0, kaynak: { liste: 'cekler', id: c.id } });
  }
  return h.sort(tarihSirala);
}
function bankaHareketleri() {
  const h = [];
  let sira = 0;
  for (const b of V.bankaFisleri) {
    const t = BANKA_TUR[b.tur];
    h.push({ tarih: b.tarih, sira: sira++, tip: t.kisa, no: b.no, aciklama: [b.cariId ? cariAdi(b.cariId) : '', b.aciklama].filter(Boolean).join(' · '), hesapId: b.bankaId, giris: t.banka > 0 ? b.tutar : 0, cikis: t.banka < 0 ? b.tutar : 0, kaynak: { liste: 'bankaFisleri', id: b.id } });
  }
  for (const k of V.kasaFisleri) {
    const t = KASA_TUR[k.tur];
    if (!t.banka || !k.bankaId) continue;
    h.push({ tarih: k.tarih, sira: sira++, tip: t.banka > 0 ? 'Kasadan Yatırılan' : 'Kasaya Çekilen', no: k.no, aciklama: [kasaAdi(k.kasaId), k.aciklama].filter(Boolean).join(' · '), hesapId: k.bankaId, giris: t.banka > 0 ? k.tutar : 0, cikis: t.banka < 0 ? k.tutar : 0, kaynak: { liste: 'kasaFisleri', id: k.id } });
  }
  for (const c of V.cekler) for (const i of c.islemler || []) {
    if (i.tip === 'TAHSIL_BANKA') h.push({ tarih: i.tarih, sira: sira++, tip: `${c.tur} Tahsili`, no: c.no, aciklama: cariAdi(c.cariId), hesapId: i.bankaId, giris: c.tutar, cikis: 0, kaynak: { liste: 'cekler', id: c.id } });
  }
  return h.sort(tarihSirala);
}
function hesapBakiyeleri(hareketler, liste) {
  const m = {};
  for (const r of liste) m[r.id] = 0;
  for (const x of hareketler) m[x.hesapId] = (m[x.hesapId] || 0) + x.giris - x.cikis;
  for (const k in m) m[k] = yuvarla(m[k]);
  return m;
}

// Stok hareketleri: {tarih, tip, no, malzemeId, giris, cikis, fiyat, cariId, kaynak}
function stokHareketleri(haricId) {
  const h = [];
  let sira = 0;
  const hizmet = (id) => bul('malzemeler', id)?.tur === 'Hizmet';
  const ekle = (b, t, liste) => {
    if (b.id === haricId) return;
    for (const s of b.satirlar || []) {
      if (!s.malzemeId || hizmet(s.malzemeId)) continue;
      const m = Number(s.miktar) || 0;
      h.push({ tarih: b.tarih, sira: sira++, tip: t.kisa, no: b.no, malzemeId: s.malzemeId, giris: t.stok > 0 ? m : 0, cikis: t.stok < 0 ? m : 0, fiyat: s.fiyat, cariId: b.cariId, kaynak: { liste, id: b.id } });
    }
  };
  for (const f of V.faturalar) if (!f.irsaliyeId) ekle(f, FATURA_TUR[f.tur], 'faturalar');
  for (const i of V.irsaliyeler) ekle(i, IRSALIYE_TUR[i.tur], 'irsaliyeler');
  for (const m of V.malzemeFisleri) ekle(m, MALZEME_FIS_TUR[m.tur], 'malzemeFisleri');
  return h.sort(tarihSirala);
}
function stokMevcutlari(haricId) {
  const m = {};
  for (const x of V.malzemeler) m[x.id] = { giris: 0, cikis: 0, mevcut: 0 };
  for (const x of stokHareketleri(haricId)) {
    const s = (m[x.malzemeId] ||= { giris: 0, cikis: 0, mevcut: 0 });
    s.giris += x.giris; s.cikis += x.cikis;
  }
  for (const k in m) m[k].mevcut = Math.round((m[k].giris - m[k].cikis) * 1000) / 1000;
  return m;
}

// Açık (kapanmamış) borç kalemleri – en eski borç önce kapanır (FIFO)
function acikBorclar() {
  const sonuc = [];
  const hs = cariHareketleri();
  for (const c of V.cariler) {
    const h = hs.filter((x) => x.cariId === c.id);
    let alacak = h.reduce((t, x) => t + x.alacak, 0);
    for (const b of h.filter((x) => x.borc > 0)) {
      const kapanan = Math.min(alacak, b.borc);
      alacak -= kapanan;
      const kalan = yuvarla(b.borc - kapanan);
      if (kalan > 0.009) sonuc.push({ cari: c, h: b, kalan, vade: b.vade || b.tarih });
    }
  }
  return sonuc;
}

// Kayıt bir başka yerde kullanılıyor mu? (silmeden önce)
function kullanimVar(tip, id) {
  const satirda = (b) => (b.satirlar || []).some((s) => s.malzemeId === id);
  if (tip === 'cariler') return [V.faturalar, V.irsaliyeler, V.kasaFisleri, V.bankaFisleri, V.cariFisleri].some((l) => l.some((r) => r.cariId === id)) || V.cekler.some((c) => c.cariId === id || (c.islemler || []).some((i) => i.cariId === id));
  if (tip === 'malzemeler') return [V.faturalar, V.irsaliyeler, V.malzemeFisleri].some((l) => l.some(satirda));
  if (tip === 'kasalar') return V.kasaFisleri.some((r) => r.kasaId === id) || V.cekler.some((c) => (c.islemler || []).some((i) => i.kasaId === id));
  if (tip === 'bankalar') return V.bankaFisleri.some((r) => r.bankaId === id) || V.kasaFisleri.some((r) => r.bankaId === id) || V.cekler.some((c) => (c.islemler || []).some((i) => i.bankaId === id));
  return false;
}

/* ---------------- örnek veriler ----------------
   Bütün firma adları, kişiler ve fiyatlar HAYALİDİR; sadece alıştırma içindir. */
function ornekVeri(hareketli = true) {
  const v = bosVeri();
  // Tarihler bugüne göre geriye doğru verilir: t(22) = dün, t(2) = 21 gün önce, onceki(1) = 52 gün önce.
  const t = (g) => gunEkle(bugun(), g - 23);
  const onceki = (g) => gunEkle(bugun(), g - 53);
  v.firma.donem = String(new Date().getFullYear());

  const cari = (kod, unvan, tur, vadeGun, il, tel, vergiDairesi = '', vergiNo = '') => {
    const c = { id: yeniId(), kod, unvan, tur, vadeGun, il, ilce: '', tel, eposta: '', yetkili: '', adres: '', vergiDairesi, vergiNo, aciklama: '' };
    v.cariler.push(c);
    return c.id;
  };
  const yildiz = cari('120.001', 'Yıldız Mimarlık Ltd. Şti.', 'Alıcı', 30, 'Antalya', '0 (500) 000 00 01', 'Örnek V.D.', '1111111111');
  const deniz = cari('120.002', 'Deniz İnşaat A.Ş.', 'Alıcı', 45, 'Antalya', '0 (500) 000 00 02', 'Örnek V.D.', '2222222222');
  const ahmet = cari('120.003', 'Ahmet Örnek (Bireysel Müşteri)', 'Alıcı', 0, 'Antalya', '0 (500) 000 00 03');
  const otel = cari('120.004', 'Kumsal Otel İşletmeleri Ltd. Şti.', 'Alıcı', 30, 'Antalya', '0 (500) 000 00 04', 'Örnek V.D.', '4444444444');
  const hirdavat = cari('320.001', 'Akdeniz Hırdavat', 'Satıcı', 30, 'Antalya', '0 (500) 000 00 11', 'Örnek V.D.', '5555555555');
  const kereste = cari('320.002', 'Toros Kereste ve Levha A.Ş.', 'Satıcı', 60, 'Mersin', '0 (500) 000 00 12', 'Örnek V.D.', '6666666666');
  cari('320.003', 'Hızlı Nakliyat', 'Satıcı', 0, 'Antalya', '0 (500) 000 00 13');

  const mal = (kod, ad, tur, birim, alisFiyat, satisFiyat, kritik = 0) => {
    const m = { id: yeniId(), kod, ad, tur, birim, kdv: 20, alisFiyat, satisFiyat, kritik, aciklama: '' };
    v.malzemeler.push(m);
    return m.id;
  };
  const sunta = mal('LVH-001', '18 mm Suntalam Beyaz', 'Hammadde', 'Plaka', 1850, 2300, 10);
  const mdf = mal('LVH-002', '18 mm MDF Lam Antrasit', 'Hammadde', 'Plaka', 2400, 2950, 5);
  const mentese = mal('AKS-001', 'Frenli Menteşe', 'Ticari Mal', 'Adet', 45, 80, 50);
  const ray = mal('AKS-002', 'Teleskopik Ray 45 cm', 'Ticari Mal', 'Takım', 160, 260, 20);
  const kulp = mal('AKS-003', 'Kulp 128 mm', 'Ticari Mal', 'Adet', 35, 70, 30);
  const altDolap = mal('MAM-001', 'Mutfak Alt Dolap Modülü 60 cm', 'Mamul', 'Adet', 0, 6500, 2);
  const banyo = mal('MAM-002', 'Banyo Dolabı 80 cm', 'Mamul', 'Adet', 0, 7500, 1);
  const montaj = mal('HZM-001', 'Montaj Hizmeti', 'Hizmet', 'Adet', 0, 1500);
  mal('HZM-002', 'Nakliye Hizmeti', 'Hizmet', 'Adet', 0, 750);

  const kasa = { id: yeniId(), kod: '100.01', ad: 'Merkez Kasa (TL)', aciklama: '' };
  v.kasalar.push(kasa);
  const banka1 = { id: yeniId(), kod: '102.01', ad: 'Örnek Bankası – Merkez Şube', sube: 'Merkez', hesapNo: '0000001', iban: 'TR00 0000 0000 0000 0000 0000 01' };
  const banka2 = { id: yeniId(), kod: '102.02', ad: 'Deneme Bankası – Çarşı Şube', sube: 'Çarşı', hesapNo: '0000002', iban: 'TR00 0000 0000 0000 0000 0000 02' };
  v.bankalar.push(banka1, banka2);
  if (!hareketli) return v;

  const s = (malzemeId, miktar, fiyat, kdv = 20, isk = 0) => ({ malzemeId, miktar, fiyat, kdv, isk });
  const ekle = (liste, kayit) => { const r = { id: yeniId(), aciklama: '', ...kayit }; v[liste].push(r); return r; };

  // Önceki aydan devir
  ekle('cariFisleri', { tur: 'ACILIS_B', no: 'AÇB000001', tarih: onceki(1), cariId: deniz, tutar: 25000, aciklama: 'Önceki dönemden devreden alacak' });
  ekle('cariFisleri', { tur: 'ACILIS_A', no: 'AÇA000001', tarih: onceki(1), cariId: kereste, tutar: 40000, aciklama: 'Önceki dönemden devreden borç' });
  ekle('malzemeFisleri', { tur: 'GIRIS', no: 'MG000001', tarih: onceki(1), aciklama: 'Açılış (devir) stoku', satirlar: [s(sunta, 15, 1850), s(mdf, 6, 2400), s(mentese, 80, 45), s(ray, 25, 160), s(kulp, 60, 35), s(altDolap, 10, 0), s(banyo, 4, 0)] });
  ekle('faturalar', { tur: 'SATIS', no: 'SF000001', belgeNo: 'ÖRN2026000000001', tarih: onceki(20), vade: gunEkle(onceki(20), 30), cariId: otel, aciklama: 'Otel odaları banyo dolabı', satirlar: [s(banyo, 2, 7500)] });
  ekle('bankaFisleri', { tur: 'POS', no: 'POS000001', tarih: onceki(25), bankaId: banka1.id, cariId: otel, tutar: 5000, aciklama: 'Kredi kartıyla kısmi ödeme' });

  // Bu ay
  ekle('faturalar', { tur: 'ALIS', no: 'AF000001', belgeNo: 'TRS2026000000123', tarih: t(2), vade: gunEkle(t(2), 60), cariId: kereste, aciklama: 'Levha alımı', satirlar: [s(sunta, 20, 1850), s(mdf, 10, 2400)] });
  ekle('irsaliyeler', { tur: 'ALIS', no: 'Aİ000001', belgeNo: 'AKD-4587', tarih: t(3), cariId: hirdavat, aciklama: 'Faturası henüz gelmedi', satirlar: [s(mentese, 100, 45), s(ray, 30, 160), s(kulp, 50, 35)] });
  ekle('faturalar', { tur: 'SATIS', no: 'SF000002', belgeNo: 'ÖRN2026000000002', tarih: t(5), vade: gunEkle(t(5), 30), cariId: yildiz, aciklama: 'Proje: ofis mutfağı', satirlar: [s(altDolap, 4, 6500), s(montaj, 4, 1500)] });
  ekle('faturalar', { tur: 'PERAKENDE', no: 'PF000001', belgeNo: 'ÖRN2026000000003', tarih: t(6), vade: t(6), cariId: ahmet, aciklama: '', satirlar: [s(banyo, 1, 7500), s(montaj, 1, 1500)] });
  ekle('kasaFisleri', { tur: 'TAHSILAT', no: 'KT000001', tarih: t(6), kasaId: kasa.id, cariId: ahmet, tutar: 9000, aciklama: 'Peşinat' });
  ekle('bankaFisleri', { tur: 'GELEN', no: 'BG000001', tarih: t(8), bankaId: banka1.id, cariId: deniz, tutar: 15000, aciklama: 'Eski bakiyeden ödeme' });
  ekle('bankaFisleri', { tur: 'GIDEN', no: 'BÇ000001', tarih: t(10), bankaId: banka1.id, cariId: kereste, tutar: 20000, aciklama: 'Levha borcu ödemesi' });
  ekle('bankaFisleri', { tur: 'MASRAF', no: 'BM000001', tarih: t(10), bankaId: banka1.id, tutar: 12.5, aciklama: 'EFT ücreti' });
  ekle('kasaFisleri', { tur: 'MASRAF', no: 'KM000001', tarih: t(10), kasaId: kasa.id, masrafTuru: 'Yemek', tutar: 1200, aciklama: 'Personel yemeği' });
  ekle('cekler', { tur: 'Çek', no: 'ÇK000001', seriNo: 'A-000123', tarih: t(12), vade: gunEkle(t(12), 35), tutar: 20000, cariId: yildiz, borclu: 'Yıldız Mimarlık Ltd. Şti.', bankaAdi: 'Örnek Bankası', aciklama: '', islemler: [] });
  ekle('irsaliyeler', { tur: 'SATIS', no: 'Sİ000001', belgeNo: 'ÖRN-İRS-0001', tarih: t(18), cariId: otel, aciklama: 'Lobi dolapları teslim edildi', satirlar: [s(altDolap, 3, 6500)] });
  ekle('kasaFisleri', { tur: 'BANKAYA', no: 'KBY000001', tarih: t(20), kasaId: kasa.id, bankaId: banka1.id, tutar: 5000, aciklama: '' });
  ekle('malzemeFisleri', { tur: 'EKSIK', no: 'SYE000001', tarih: t(22), aciklama: 'Ay sonu sayımında eksik çıktı', satirlar: [s(kulp, 1, 35)] });
  return v;
}

V = veriYukle() || ornekVeri(true);
