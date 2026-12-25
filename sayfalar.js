/* sayfalar.js: listeler, raporlar, ana sayfa ve sistem sayfaları. */

const tarihAzalan = (a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : a.no < b.no ? 1 : -1);
const etiket = (metin, renk = '') => `<span class="etiket ${renk}">${esc(metin)}</span>`;
const kod = (k) => ({ ...k });

/* ================= KARTLAR ================= */
SAYFA.cariler = {
  baslik: 'Cari Hesap Kartları',
  ciz() {
    let bak = {};
    return listeSayfa({
      anahtar: 'cariler', baslik: this.baslik,
      kayitlar: () => { bak = cariBakiyeleri(); return [...V.cariler].sort((a, b) => a.kod.localeCompare(b.kod, 'tr')); },
      kolonlar: [
        { ad: 'Kod', d: (r) => r.kod }, { ad: 'Ünvan', d: (r) => r.unvan }, { ad: 'Tür', d: (r) => r.tur },
        { ad: 'Telefon', d: (r) => r.tel || '' }, { ad: 'İl', d: (r) => r.il || '' },
        { ad: 'Borç', d: (r) => bak[r.id]?.borc || 0, tip: 'para', topla: true },
        { ad: 'Alacak', d: (r) => bak[r.id]?.alacak || 0, tip: 'para', topla: true },
        { ad: 'Bakiye', d: (r) => bak[r.id]?.bakiye || 0, tip: 'para', topla: true, renk: true },
        { ad: 'B/A', d: (r) => { const b = bak[r.id]?.bakiye || 0; return Math.abs(b) < 0.005 ? '' : b > 0 ? etiket('Borçlu', 'mavi') : etiket('Alacaklı', 'sari'); }, tip: 'html' },
      ],
      ekle: () => cariFormu(),
      degistir: (r) => cariFormu(r),
      sil: (r) => kartSil('cariler', r, 'cari'),
      ekIslemler: [{ ad: '📄 Ekstre', fn: (r) => sayfaAc('cariEkstre', { cariId: r.id }) }],
      ipucu: '<b>Borçlu (B):</b> cari bize borçlu, bizim alacağımız var. <b>Alacaklı (A):</b> biz cariye borçluyuz. Bakiye = Borç − Alacak.',
    });
  },
};
SAYFA.malzemeler = {
  baslik: 'Malzeme Kartları',
  ciz() {
    let st = {};
    return listeSayfa({
      anahtar: 'malzemeler', baslik: this.baslik,
      kayitlar: () => { st = stokMevcutlari(); return [...V.malzemeler].sort((a, b) => a.kod.localeCompare(b.kod, 'tr')); },
      kolonlar: [
        { ad: 'Kod', d: (r) => r.kod }, { ad: 'Malzeme Adı', d: (r) => r.ad }, { ad: 'Kart Türü', d: (r) => r.tur },
        { ad: 'Birim', d: (r) => r.birim }, { ad: 'KDV %', d: (r) => r.kdv, tip: 'sayi' },
        { ad: 'Alış Fiyatı', d: (r) => r.alisFiyat, tip: 'para' }, { ad: 'Satış Fiyatı', d: (r) => r.satisFiyat, tip: 'para' },
        { ad: 'Mevcut', d: (r) => { if (r.tur === 'Hizmet') return '<span class="soluk">—</span>'; const m = st[r.id]?.mevcut || 0; return `<span class="${m < 0 || (r.kritik && m <= r.kritik) ? 'eksi' : ''}">${sayiYaz(m)}</span>`; }, tip: 'html', sinif: 'sag' },
      ],
      ekle: () => malzemeFormu(),
      degistir: (r) => malzemeFormu(r),
      sil: (r) => kartSil('malzemeler', r, 'malzeme'),
      ekIslemler: [{ ad: '📄 Ekstre', fn: (r) => sayfaAc('malzemeEkstre', { malzemeId: r.id }), kosul: (r) => r.tur !== 'Hizmet' }],
      ipucu: 'Kırmızı mevcut: stok kritik seviyede ya da eksiye düşmüş. <b>Hizmet</b> kartları stok tutmaz.',
    });
  },
};
SAYFA.kasalar = {
  baslik: 'Kasa Kartları',
  ciz() {
    let bak = {};
    return listeSayfa({
      anahtar: 'kasalar', baslik: this.baslik,
      kayitlar: () => { bak = hesapBakiyeleri(kasaHareketleri(), V.kasalar); return V.kasalar; },
      kolonlar: [{ ad: 'Kod', d: (r) => r.kod }, { ad: 'Kasa Adı', d: (r) => r.ad }, { ad: 'Açıklama', d: (r) => r.aciklama || '' }, { ad: 'Bakiye', d: (r) => bak[r.id] || 0, tip: 'para', topla: true, renk: true }],
      ekle: () => kasaFormu(), degistir: (r) => kasaFormu(r), sil: (r) => kartSil('kasalar', r, 'kasa'),
      ekIslemler: [{ ad: '📄 Kasa Raporu', fn: (r) => sayfaAc('kasaRapor', { hesapId: r.id }) }],
    });
  },
};
SAYFA.bankalar = {
  baslik: 'Banka Hesapları',
  ciz() {
    let bak = {};
    return listeSayfa({
      anahtar: 'bankalar', baslik: this.baslik,
      kayitlar: () => { bak = hesapBakiyeleri(bankaHareketleri(), V.bankalar); return V.bankalar; },
      kolonlar: [{ ad: 'Kod', d: (r) => r.kod }, { ad: 'Banka / Şube', d: (r) => r.ad }, { ad: 'Hesap No', d: (r) => r.hesapNo || '' }, { ad: 'IBAN', d: (r) => r.iban || '' }, { ad: 'Bakiye', d: (r) => bak[r.id] || 0, tip: 'para', topla: true, renk: true }],
      ekle: () => bankaFormu(), degistir: (r) => bankaFormu(r), sil: (r) => kartSil('bankalar', r, 'banka hesabı'),
      ekIslemler: [{ ad: '📄 Banka Raporu', fn: (r) => sayfaAc('bankaRapor', { hesapId: r.id }) }],
    });
  },
};

/* ================= FATURA VE İRSALİYELER ================= */
function faturaListesi(anahtar, baslik, yon) {
  const turler = Object.keys(FATURA_TUR).filter((t) => FATURA_TUR[t].yon === yon);
  return listeSayfa({
    anahtar, baslik,
    kayitlar: () => V.faturalar.filter((f) => FATURA_TUR[f.tur].yon === yon).sort(tarihAzalan),
    kolonlar: [
      { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no },
      { ad: 'Fiş Türü', d: (r) => (FATURA_TUR[r.tur].iade ? etiket(FATURA_TUR[r.tur].kisa, 'kirmizi') : esc(FATURA_TUR[r.tur].kisa)), tip: 'html' },
      { ad: 'Belge No', d: (r) => r.belgeNo || '' }, { ad: 'Cari Hesap', d: (r) => cariAdi(r.cariId) },
      { ad: 'Vade', d: (r) => r.vade, tip: 'tarih' },
      { ad: 'Matrah', d: (r) => belgeToplam(r).matrah * (FATURA_TUR[r.tur].iade ? -1 : 1), tip: 'para', topla: true, renk: true },
      { ad: 'KDV', d: (r) => belgeToplam(r).kdv * (FATURA_TUR[r.tur].iade ? -1 : 1), tip: 'para', topla: true, renk: true },
      { ad: 'Genel Toplam', d: (r) => belgeToplam(r).genel * (FATURA_TUR[r.tur].iade ? -1 : 1), tip: 'para', topla: true, renk: true },
      { ad: 'İrsaliye', d: (r) => (r.irsaliyeId ? esc(bul('irsaliyeler', r.irsaliyeId)?.no || '') : '<span class="soluk">—</span>'), tip: 'html' },
    ],
    ekle: turler.map((t) => ({ ad: FATURA_TUR[t].ad, fn: () => satirliForm('fatura', t) })),
    degistir: (r) => satirliForm('fatura', r.tur, r),
    sil: (r) => belgeSil('faturalar', r, 'Fatura'),
    ekIslemler: [{ ad: '🖨 Yazdır', fn: (r) => faturaYazdir(r) }, { ad: '📄 Cari Ekstresi', fn: (r) => sayfaAc('cariEkstre', { cariId: r.cariId }) }],
    ipucu: yon === 'satis' ? 'Satış faturası müşteriyi <b>borçlandırır</b> ve stoğu düşer. İade faturası tersini yapar. Tutarlar listede iadeler eksi gösterilerek toplanır.' : 'Satınalma faturası tedarikçiyi <b>alacaklandırır</b> (biz borçlanırız) ve stoğu artırır.',
  });
}
SAYFA.satisFatura = { baslik: 'Satış Faturaları', ciz() { return faturaListesi('satisFatura', this.baslik, 'satis'); } };
SAYFA.alisFatura = { baslik: 'Satınalma Faturaları', ciz() { return faturaListesi('alisFatura', this.baslik, 'alis'); } };

function irsaliyeListesi(anahtar, baslik, tur) {
  return listeSayfa({
    anahtar, baslik,
    kayitlar: () => V.irsaliyeler.filter((i) => i.tur === tur).sort(tarihAzalan),
    kolonlar: [
      { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no }, { ad: 'Belge No', d: (r) => r.belgeNo || '' },
      { ad: 'Cari Hesap', d: (r) => cariAdi(r.cariId) }, { ad: 'Açıklama', d: (r) => r.aciklama || '' },
      { ad: 'Tutar (KDV dahil)', d: (r) => belgeToplam(r).genel, tip: 'para', topla: true },
      { ad: 'Fatura Durumu', d: (r) => { const f = r.faturaId && bul('faturalar', r.faturaId); return f ? etiket(`Faturalandı · ${f.no}`, 'yesil') : etiket('Faturalanmadı', 'sari'); }, tip: 'html' },
    ],
    ekle: () => satirliForm('irsaliye', tur),
    degistir: (r) => satirliForm('irsaliye', r.tur, r),
    sil: (r) => belgeSil('irsaliyeler', r, 'İrsaliye'),
    ekIslemler: [
      { ad: '⇢ Faturala', fn: irsaliyeFaturala, kosul: (r) => !(r.faturaId && bul('faturalar', r.faturaId)) },
      { ad: 'Faturayı Aç', fn: (r) => kaydiAc({ liste: 'faturalar', id: r.faturaId }), kosul: (r) => !!(r.faturaId && bul('faturalar', r.faturaId)) },
    ],
    ipucu: 'İrsaliye malın teslim edildiğini gösterir; <b>stoğu değiştirir</b> ama cari hesaba işlemez. Cari hesaba "Faturala" ile oluşan fatura işler.',
  });
}
SAYFA.satisIrsaliye = { baslik: 'Satış İrsaliyeleri', ciz() { return irsaliyeListesi('satisIrsaliye', this.baslik, 'SATIS'); } };
SAYFA.alisIrsaliye = { baslik: 'Satınalma İrsaliyeleri', ciz() { return irsaliyeListesi('alisIrsaliye', this.baslik, 'ALIS'); } };

SAYFA.malzemeFisleri = {
  baslik: 'Malzeme Fişleri',
  ciz() {
    return listeSayfa({
      anahtar: 'malzemeFisleri', baslik: this.baslik,
      kayitlar: () => [...V.malzemeFisleri].sort(tarihAzalan),
      kolonlar: [
        { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no },
        { ad: 'Fiş Türü', d: (r) => etiket(MALZEME_FIS_TUR[r.tur].kisa, MALZEME_FIS_TUR[r.tur].stok > 0 ? 'yesil' : 'kirmizi'), tip: 'html' },
        { ad: 'Açıklama', d: (r) => r.aciklama || '' }, { ad: 'Satır', d: (r) => r.satirlar.length, tip: 'sayi' },
        { ad: 'Tutar', d: (r) => belgeToplam(r).matrah, tip: 'para', topla: true },
      ],
      ekle: Object.keys(MALZEME_FIS_TUR).map((t) => ({ ad: MALZEME_FIS_TUR[t].ad, fn: () => satirliForm('malzeme', t) })),
      degistir: (r) => satirliForm('malzeme', r.tur, r),
      sil: (r) => belgeSil('malzemeFisleri', r, 'Malzeme fişi'),
      ipucu: 'Faturasız stok hareketleri: açılış stoku, atölyede kullanılan malzeme (sarf), sayım farkları ve fire.',
    });
  },
};

/* ================= FİNANS FİŞLERİ ================= */
SAYFA.cariFisleri = {
  baslik: 'Cari Hesap Fişleri',
  ciz() {
    return listeSayfa({
      anahtar: 'cariFisleri', baslik: this.baslik,
      kayitlar: () => [...V.cariFisleri].sort(tarihAzalan),
      kolonlar: [
        { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no }, { ad: 'Fiş Türü', d: (r) => CARI_FIS_TUR[r.tur].kisa },
        { ad: 'Cari Hesap', d: (r) => cariAdi(r.cariId) }, { ad: 'Açıklama', d: (r) => r.aciklama || '' },
        { ad: 'Borç', d: (r) => (CARI_FIS_TUR[r.tur].cari === 'B' ? r.tutar : ''), tip: 'para', topla: true },
        { ad: 'Alacak', d: (r) => (CARI_FIS_TUR[r.tur].cari === 'A' ? r.tutar : ''), tip: 'para', topla: true },
      ],
      ekle: Object.keys(CARI_FIS_TUR).map((t) => ({ ad: CARI_FIS_TUR[t].ad, fn: () => tutarliForm('cari', t) })),
      degistir: (r) => tutarliForm('cari', r.tur, r),
      sil: (r) => belgeSil('cariFisleri', r, 'Cari fiş'),
      ipucu: 'Açılış fişi: önceki dönemden devreden bakiyeler. Borç / alacak dekontu: faturasız düzeltmeler. Kasa ve bankayı etkilemez.',
    });
  },
};
SAYFA.kasaFisleri = {
  baslik: 'Kasa İşlemleri',
  ciz() {
    return listeSayfa({
      anahtar: 'kasaFisleri', baslik: this.baslik,
      kayitlar: () => [...V.kasaFisleri].sort(tarihAzalan),
      kolonlar: [
        { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no }, { ad: 'İşlem Türü', d: (r) => KASA_TUR[r.tur].kisa },
        { ad: 'Kasa', d: (r) => kasaAdi(r.kasaId) },
        { ad: 'Cari / Açıklama', d: (r) => [r.cariId ? cariAdi(r.cariId) : r.masrafTuru || (r.bankaId ? bankaAdi(r.bankaId) : ''), r.aciklama].filter(Boolean).join(' · ') },
        { ad: 'Giriş', d: (r) => (KASA_TUR[r.tur].kasa > 0 ? r.tutar : ''), tip: 'para', topla: true },
        { ad: 'Çıkış', d: (r) => (KASA_TUR[r.tur].kasa < 0 ? r.tutar : ''), tip: 'para', topla: true },
      ],
      ekle: Object.keys(KASA_TUR).map((t) => ({ ad: KASA_TUR[t].ad, fn: () => tutarliForm('kasa', t) })),
      degistir: (r) => tutarliForm('kasa', r.tur, r),
      sil: (r) => belgeSil('kasaFisleri', r, 'Kasa fişi'),
    });
  },
};
SAYFA.bankaFisleri = {
  baslik: 'Banka Fişleri',
  ciz() {
    return listeSayfa({
      anahtar: 'bankaFisleri', baslik: this.baslik,
      kayitlar: () => [...V.bankaFisleri].sort(tarihAzalan),
      kolonlar: [
        { ad: 'Tarih', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Fiş No', d: (r) => r.no }, { ad: 'İşlem Türü', d: (r) => BANKA_TUR[r.tur].kisa },
        { ad: 'Banka', d: (r) => bankaAdi(r.bankaId) }, { ad: 'Cari Hesap', d: (r) => cariAdi(r.cariId) }, { ad: 'Açıklama', d: (r) => r.aciklama || '' },
        { ad: 'Giriş', d: (r) => (BANKA_TUR[r.tur].banka > 0 ? r.tutar : ''), tip: 'para', topla: true },
        { ad: 'Çıkış', d: (r) => (BANKA_TUR[r.tur].banka < 0 ? r.tutar : ''), tip: 'para', topla: true },
      ],
      ekle: Object.keys(BANKA_TUR).map((t) => ({ ad: BANKA_TUR[t].ad, fn: () => tutarliForm('banka', t) })),
      degistir: (r) => tutarliForm('banka', r.tur, r),
      sil: (r) => belgeSil('bankaFisleri', r, 'Banka fişi'),
      ipucu: 'Kasadan bankaya para yatırma "Kasa İşlemleri → Bankaya Yatırılan" ile girilir; burada ayrıca girilmez.',
    });
  },
};
SAYFA.cekler = {
  baslik: 'Çek / Senet Portföyü',
  ciz() {
    const renk = { Portföyde: 'mavi', 'Tahsil edildi': 'yesil', 'Ciro edildi': 'sari', Karşılıksız: 'kirmizi' };
    return listeSayfa({
      anahtar: 'cekler', baslik: this.baslik,
      kayitlar: () => [...V.cekler].sort((a, b) => (a.vade < b.vade ? -1 : 1)),
      kolonlar: [
        { ad: 'Portföy No', d: (r) => r.no }, { ad: 'Tür', d: (r) => r.tur }, { ad: 'Seri No', d: (r) => r.seriNo || '' },
        { ad: 'Giriş', d: (r) => r.tarih, tip: 'tarih' }, { ad: 'Vade', d: (r) => r.vade, tip: 'tarih' },
        { ad: 'Kalan Gün', d: (r) => { if (cekDurum(r) !== 'Portföyde') return ''; const g = gunFarki(r.vade, bugun()); return `<span class="${g < 0 ? 'eksi' : ''}">${g < 0 ? `${-g} gün geçti` : `${g} gün`}</span>`; }, tip: 'html', sinif: 'sag' },
        { ad: 'Veren Cari', d: (r) => cariAdi(r.cariId) },
        { ad: 'Tutar', d: (r) => r.tutar, tip: 'para', topla: true },
        { ad: 'Durum', d: (r) => { const dd = cekDurum(r); const son = r.islemler?.[r.islemler.length - 1]; return etiket(dd, renk[dd]) + (son?.tip === 'CIRO' ? ` <span class="soluk">→ ${esc(cariAdi(son.cariId))}</span>` : ''); }, tip: 'html' },
      ],
      ekle: () => cekFormu(),
      degistir: (r) => cekFormu(r),
      sil: (r) => { if (r.islemler?.length) return alert('İşlem görmüş kâğıt silinemez. Önce "İşlemi Geri Al" deyin.'); belgeSil('cekler', r, r.tur); },
      ekIslemler: [
        { ad: 'Ciro Et', fn: (r) => cekIslem(r, 'CIRO'), kosul: (r) => cekDurum(r) === 'Portföyde' },
        { ad: 'Tahsil (Kasaya)', fn: (r) => cekIslem(r, 'TAHSIL_KASA'), kosul: (r) => cekDurum(r) === 'Portföyde' },
        { ad: 'Tahsil (Bankaya)', fn: (r) => cekIslem(r, 'TAHSIL_BANKA'), kosul: (r) => cekDurum(r) === 'Portföyde' },
        { ad: 'Karşılıksız', fn: (r) => cekIslem(r, 'KARSILIKSIZ'), kosul: (r) => cekDurum(r) === 'Portföyde' },
        { ad: '↶ İşlemi Geri Al', fn: cekGeriAl, kosul: (r) => !!r.islemler?.length },
      ],
      ipucu: 'Müşteriden alınan çek ve senetler. Bir kâğıt seçip üstteki düğmelerle ciro, tahsil ya da karşılıksız işlemi yapın.',
    });
  },
};

/* ================= RAPORLAR ================= */
// satirlar: [{h: [hücre html...], kaynak?, sinif?}]
function raporSayfa({ baslik, filtre = '', kolonlar, satirlar, toplam, ust = '', not = '', bagla, excelAdi }) {
  const el = h(`<div class="sayfa">
    <div class="arac"><span class="baslik">${esc(baslik)}</span><span class="bosluk"></span>
      <button class="dugme" data-yazdir>🖨 Yazdır</button><button class="dugme" data-excel>⇩ Excel'e Aktar</button></div>
    ${filtre ? `<div class="filtre">${filtre}</div>` : ''}
    <div class="tablo-kap">${ust}
      <table class="liste"><thead><tr>${kolonlar.map((k) => `<th class="${k.sag ? 'sag' : ''}">${esc(k.ad)}</th>`).join('')}</tr></thead>
      <tbody>${satirlar.map((s, i) => `<tr data-i="${i}" class="${s.sinif || ''}" ${s.kaynak ? 'style="cursor:pointer" title="Çift tıklayınca fişi açar"' : ''}>${s.h.map((x, j) => `<td class="${kolonlar[j].sag ? 'sag' : ''}">${x}</td>`).join('')}</tr>`).join('')}</tbody>
      ${toplam ? `<tfoot><tr>${toplam.map((x, j) => `<td class="${kolonlar[j].sag ? 'sag' : ''}">${x}</td>`).join('')}</tr></tfoot>` : ''}</table>
      ${satirlar.length ? '' : '<div class="bos">Bu seçime uyan hareket yok.</div>'}
    </div>
    ${not ? `<div class="alt-bilgi">${not}</div>` : ''}
  </div>`);
  $('[data-yazdir]', el).addEventListener('click', () => window.print());
  $('[data-excel]', el).addEventListener('click', () => {
    const tm = (x) => String(x ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    csvIndir(`${excelAdi || baslik}.csv`, kolonlar.map((k) => k.ad), [...satirlar.map((s) => s.h.map(tm)), ...(toplam ? [toplam.map(tm)] : [])]);
  });
  el.addEventListener('dblclick', (e) => { const tr = e.target.closest('tbody tr'); const s = tr && satirlar[tr.dataset.i]; if (s?.kaynak) kaydiAc(s.kaynak); else if (s?.ac) s.ac(); });
  el.addEventListener('click', (e) => { const tr = e.target.closest('tbody tr'); if (!tr) return; $$('tbody tr.secili', el).forEach((x) => x.classList.remove('secili')); tr.classList.add('secili'); });
  // Klavye: ↑ ↓ satır seçer, Enter seçili satırın fişini açar
  let secIndex = -1;
  const sec = (i) => {
    const trs = $$('tbody tr', el);
    if (!trs.length) return;
    secIndex = Math.max(0, Math.min(trs.length - 1, i));
    trs.forEach((x, j) => x.classList.toggle('secili', j === secIndex));
    trs[secIndex].scrollIntoView({ block: 'nearest' });
  };
  aktifListe = {
    kaydir: (yon) => sec((secIndex < 0 && yon > 0 ? -1 : secIndex) + yon),
    uc: (son) => sec(son ? Infinity : 0),
    degistir: () => { const s = satirlar[$('tbody tr.secili', el)?.dataset.i]; if (s?.kaynak) kaydiAc(s.kaynak); else s?.ac?.(); },
  };
  bagla?.(el);
  return el;
}
const tarihFiltresi = (d) => `${alan('Başlangıç', `<input type="date" data-f="bas" value="${d.bas || ''}">`)}${alan('Bitiş', `<input type="date" data-f="bit" value="${d.bit || ''}">`)}`;
function filtreBagla(el, d) {
  $$('[data-f]', el).forEach((i) => i.addEventListener('change', () => { d[i.dataset.f] = i.type === 'checkbox' ? i.checked : i.value; ciz(); }));
}
const aralikta = (t, d) => (!d.bas || t >= d.bas) && (!d.bit || t <= d.bit);
const para = (n, renk) => (n === '' || n == null ? '' : `<span class="${renk && n < 0 ? 'eksi' : ''}">${TL(n)}</span>`);

SAYFA.cariEkstre = {
  baslik: 'Cari Hesap Ekstresi',
  ciz() {
    const d = durum('cariEkstre');
    const c = bul('cariler', d.cariId);
    const filtre = secimKutusu('cariId', 'Cari Hesap', d.cariId, cariKodAd(d.cariId)) + tarihFiltresi(d);
    const bagla = (el) => { secimBagla(el, 'cariId', (s) => cariSec(s), (r) => { d.cariId = r.id; ciz(); }); filtreBagla(el, d); };
    const kolonlar = [{ ad: 'Tarih' }, { ad: 'Fiş Türü' }, { ad: 'Fiş No' }, { ad: 'Açıklama' }, { ad: 'Vade' }, { ad: 'Borç', sag: true }, { ad: 'Alacak', sag: true }, { ad: 'Bakiye', sag: true }];
    if (!c) return raporSayfa({ baslik: this.baslik, filtre, kolonlar, satirlar: [], bagla, ust: '<div class="ipucu" style="margin:10px">Ekstresini görmek istediğiniz cariyi yukarıdan seçin.</div>' });
    const hs = cariHareketleri().filter((x) => x.cariId === c.id);
    let bakiye = 0, tb = 0, ta = 0;
    const satirlar = [];
    const devir = hs.filter((x) => d.bas && x.tarih < d.bas);
    if (devir.length) {
      const db = devir.reduce((t, x) => t + x.borc, 0), da = devir.reduce((t, x) => t + x.alacak, 0);
      bakiye = db - da; tb += db; ta += da;
      satirlar.push({ h: [tarihYaz(d.bas), '<b>Devir</b>', '', 'Önceki tarihlerden devreden', '', para(db), para(da), bakiyeYaz(bakiye)], sinif: 'soluk' });
    }
    for (const x of hs.filter((x) => aralikta(x.tarih, d) && !(d.bas && x.tarih < d.bas))) {
      bakiye += x.borc - x.alacak; tb += x.borc; ta += x.alacak;
      satirlar.push({ h: [tarihYaz(x.tarih), esc(x.tip), esc(x.no), esc(x.aciklama), x.vade && x.vade !== x.tarih ? tarihYaz(x.vade) : '', x.borc ? TL(x.borc) : '', x.alacak ? TL(x.alacak) : '', bakiyeYaz(yuvarla(bakiye))], kaynak: x.kaynak });
    }
    return raporSayfa({
      baslik: this.baslik, filtre, kolonlar, satirlar, bagla, excelAdi: `Ekstre ${c.kod}`,
      ust: `<div style="padding:10px 12px;border-bottom:1px solid var(--cizgi-acik)"><b>${esc(c.kod)} · ${esc(c.unvan)}</b> <span class="soluk">${esc(c.tur)} · ${esc(c.tel || '')} · Vade ${c.vadeGun || 0} gün</span></div>`,
      toplam: ['TOPLAM', '', '', '', '', TL(tb), TL(ta), bakiyeYaz(yuvarla(tb - ta))],
      not: 'Satıra çift tıklayınca o fiş açılır. (B) = cari borçlu, (A) = cari alacaklı.',
    });
  },
};
SAYFA.cariBakiye = {
  baslik: 'Cari Bakiye Listesi',
  ciz() {
    const d = durum('cariBakiye');
    d.tur ||= 'Tümü';
    if (d.bakiyeli == null) d.bakiyeli = true;
    const bak = cariBakiyeleri();
    const liste = V.cariler.filter((c) => (d.tur === 'Tümü' || c.tur === d.tur) && (!d.bakiyeli || Math.abs(bak[c.id]?.bakiye || 0) > 0.004)).sort((a, b) => a.kod.localeCompare(b.kod, 'tr'));
    let tb = 0, ta = 0, alacaklarimiz = 0, borclarimiz = 0;
    const satirlar = liste.map((c) => {
      const b = bak[c.id] || { borc: 0, alacak: 0, bakiye: 0 };
      tb += b.borc; ta += b.alacak;
      if (b.bakiye > 0) alacaklarimiz += b.bakiye; else borclarimiz -= b.bakiye;
      return { h: [esc(c.kod), esc(c.unvan), esc(c.tur), TL(b.borc), TL(b.alacak), para(b.bakiye, true), Math.abs(b.bakiye) < 0.005 ? '' : b.bakiye > 0 ? etiket('Borçlu', 'mavi') : etiket('Alacaklı', 'sari')], ac: () => sayfaAc('cariEkstre', { cariId: c.id }) };
    });
    return raporSayfa({
      baslik: this.baslik,
      filtre: `${alan('Cari Türü', `<select data-f="tur">${['Tümü', ...CARI_TURLERI].map((t) => `<option ${t === d.tur ? 'selected' : ''}>${t}</option>`).join('')}</select>`)}<label style="display:flex;gap:6px;align-items:center;padding-bottom:6px"><input type="checkbox" data-f="bakiyeli" ${d.bakiyeli ? 'checked' : ''}> Sadece bakiyesi olanlar</label>`,
      bagla: (el) => filtreBagla(el, d),
      kolonlar: [{ ad: 'Kod' }, { ad: 'Ünvan' }, { ad: 'Tür' }, { ad: 'Borç', sag: true }, { ad: 'Alacak', sag: true }, { ad: 'Bakiye', sag: true }, { ad: 'Durum' }],
      satirlar,
      toplam: ['TOPLAM', '', '', TL(tb), TL(ta), para(yuvarla(tb - ta), true), ''],
      ust: `<div class="kartlar" style="margin:12px"><div class="kart"><div class="k-ad">Alacaklarımız (müşteriler bize borçlu)</div><div class="k-deger">${TL(alacaklarimiz)} ₺</div></div><div class="kart"><div class="k-ad">Borçlarımız (biz carilere borçluyuz)</div><div class="k-deger">${TL(borclarimiz)} ₺</div></div></div>`,
      not: 'Satıra çift tıklayınca carinin ekstresi açılır.',
    });
  },
};
SAYFA.vadesiGecen = {
  baslik: 'Vadesi Geçen Alacaklar',
  ciz() {
    const d = durum('vadesiGecen');
    const bg = bugun();
    let liste = acikBorclar().filter((x) => x.cari.tur !== 'Satıcı');
    if (!d.hepsi) liste = liste.filter((x) => x.vade < bg);
    liste.sort((a, b) => (a.vade < b.vade ? -1 : 1));
    let top = 0;
    const satirlar = liste.map((x) => {
      top += x.kalan;
      const g = gunFarki(bg, x.vade);
      return { h: [esc(x.cari.kod), esc(x.cari.unvan), esc(x.h.tip), esc(x.h.no), tarihYaz(x.h.tarih), tarihYaz(x.vade), g > 0 ? `<span class="eksi">${g} gün</span>` : etiket(g === 0 ? 'Bugün' : `${-g} gün var`, 'mavi'), TL(x.h.borc), `<b>${TL(x.kalan)}</b>`], kaynak: x.h.kaynak };
    });
    return raporSayfa({
      baslik: this.baslik,
      filtre: `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-f="hepsi" ${d.hepsi ? 'checked' : ''}> Vadesi henüz gelmeyenleri de göster</label>`,
      bagla: (el) => filtreBagla(el, d),
      kolonlar: [{ ad: 'Kod' }, { ad: 'Cari' }, { ad: 'Belge' }, { ad: 'No' }, { ad: 'Tarih' }, { ad: 'Vade' }, { ad: 'Gecikme' }, { ad: 'Belge Tutarı', sag: true }, { ad: 'Kalan Alacak', sag: true }],
      satirlar,
      toplam: ['TOPLAM', '', '', '', '', '', '', '', TL(top)],
      not: 'Tahsilatlar en eski borçtan başlayarak kapatılır (ilk giren ilk kapanır). Bu liste, müşteriyi aramadan önce hazırlanır.',
    });
  },
};
function hesapRaporu(anahtar, baslik, hareketler, kartlar, etiketAd) {
  const d = durum(anahtar);
  if (!bul(kartlar, d.hesapId)) d.hesapId = V[kartlar][0]?.id;
  const filtre = alan(etiketAd, `<select data-f="hesapId">${V[kartlar].map((k) => `<option value="${k.id}" ${k.id === d.hesapId ? 'selected' : ''}>${esc(k.kod)} · ${esc(k.ad)}</option>`).join('')}</select>`) + tarihFiltresi(d);
  const hs = hareketler.filter((x) => x.hesapId === d.hesapId);
  let bakiye = 0, tg = 0, tc = 0;
  const satirlar = [];
  const devir = hs.filter((x) => d.bas && x.tarih < d.bas);
  if (devir.length) {
    bakiye = devir.reduce((t, x) => t + x.giris - x.cikis, 0);
    satirlar.push({ h: [tarihYaz(d.bas), '<b>Devir</b>', '', 'Önceki tarihlerden devreden', '', '', para(yuvarla(bakiye), true)], sinif: 'soluk' });
  }
  for (const x of hs.filter((x) => aralikta(x.tarih, d) && !(d.bas && x.tarih < d.bas))) {
    bakiye += x.giris - x.cikis; tg += x.giris; tc += x.cikis;
    satirlar.push({ h: [tarihYaz(x.tarih), esc(x.tip), esc(x.no), esc(x.aciklama), x.giris ? TL(x.giris) : '', x.cikis ? TL(x.cikis) : '', para(yuvarla(bakiye), true)], kaynak: x.kaynak });
  }
  return raporSayfa({
    baslik, filtre, bagla: (el) => filtreBagla(el, d),
    kolonlar: [{ ad: 'Tarih' }, { ad: 'İşlem' }, { ad: 'Fiş No' }, { ad: 'Açıklama' }, { ad: 'Giriş', sag: true }, { ad: 'Çıkış', sag: true }, { ad: 'Bakiye', sag: true }],
    satirlar, toplam: ['TOPLAM', '', '', '', TL(tg), TL(tc), para(yuvarla(bakiye), true)],
    not: 'Satıra çift tıklayınca o fiş açılır. Gün sonunda bu rapordaki bakiye ile kasadaki gerçek para karşılaştırılır (kasa sayımı).',
  });
}
SAYFA.kasaRapor = { baslik: 'Kasa Raporu', ciz() { return hesapRaporu('kasaRapor', this.baslik, kasaHareketleri(), 'kasalar', 'Kasa'); } };
SAYFA.bankaRapor = { baslik: 'Banka Raporu', ciz() { return hesapRaporu('bankaRapor', this.baslik, bankaHareketleri(), 'bankalar', 'Banka Hesabı'); } };

SAYFA.kdvRapor = {
  baslik: 'KDV Raporu',
  ciz() {
    const d = durum('kdvRapor');
    const yillar = [...new Set([V.firma.donem, ...V.faturalar.map((f) => f.tarih.slice(0, 4))])].filter(Boolean).sort();
    d.yil ||= String(new Date().getFullYear());
    const aylar = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const m = aylar.map(() => ({ sm: 0, sk: 0, am: 0, ak: 0 }));
    for (const f of V.faturalar) {
      if (f.tarih.slice(0, 4) !== d.yil) continue;
      const T = FATURA_TUR[f.tur], t = belgeToplam(f), x = m[+f.tarih.slice(5, 7) - 1], isaret = T.iade ? -1 : 1;
      if (T.kdv === 'hesaplanan') { x.sm += isaret * t.matrah; x.sk += isaret * t.kdv; } else { x.am += isaret * t.matrah; x.ak += isaret * t.kdv; }
    }
    let devreden = 0;
    const top = { sm: 0, sk: 0, am: 0, ak: 0 };
    const satirlar = m.map((x, i) => {
      for (const k in top) top[k] += x[k];
      const fark = x.sk - x.ak - devreden;
      const odenecek = fark > 0 ? fark : 0;
      const onceki = devreden;
      devreden = fark < 0 ? -fark : 0;
      const bos = !x.sm && !x.am && !onceki;
      return { h: [aylar[i], TL(x.sm), TL(x.sk), TL(x.am), TL(x.ak), TL(onceki), odenecek ? `<b>${TL(odenecek)}</b>` : '', devreden ? TL(devreden) : ''], sinif: bos ? 'soluk' : '' };
    });
    return raporSayfa({
      baslik: this.baslik,
      filtre: alan('Yıl', `<select data-f="yil">${yillar.map((y) => `<option ${y === d.yil ? 'selected' : ''}>${y}</option>`).join('')}</select>`),
      bagla: (el) => filtreBagla(el, d),
      kolonlar: [{ ad: 'Ay' }, { ad: 'Satış Matrahı', sag: true }, { ad: 'Hesaplanan KDV', sag: true }, { ad: 'Alış Matrahı', sag: true }, { ad: 'İndirilecek KDV', sag: true }, { ad: 'Önceki Aydan Devreden', sag: true }, { ad: 'Ödenecek KDV', sag: true }, { ad: 'Sonraki Aya Devreden', sag: true }],
      satirlar, toplam: ['TOPLAM', TL(top.sm), TL(top.sk), TL(top.am), TL(top.ak), '', '', ''],
      not: 'Hesaplanan KDV (satışlardan) − İndirilecek KDV (alışlardan) = Ödenecek KDV. Eksi çıkarsa sonraki aya devreder. Bu bir alıştırma raporudur; gerçek KDV beyannamesini mali müşavir verir.',
    });
  },
};
SAYFA.stokDurum = {
  baslik: 'Malzeme Ambar Durumu',
  ciz() {
    const d = durum('stokDurum');
    const st = stokMevcutlari();
    let liste = V.malzemeler.filter((m) => m.tur !== 'Hizmet').sort((a, b) => a.kod.localeCompare(b.kod, 'tr'));
    if (d.kritik) liste = liste.filter((m) => (st[m.id]?.mevcut || 0) <= (m.kritik || 0));
    let deger = 0;
    const satirlar = liste.map((m) => {
      const s = st[m.id] || { giris: 0, cikis: 0, mevcut: 0 };
      const dg = yuvarla(Math.max(0, s.mevcut) * (m.alisFiyat || 0));
      deger += dg;
      const durumEt = s.mevcut < 0 ? etiket('Eksi stok', 'kirmizi') : m.kritik && s.mevcut <= m.kritik ? etiket('Sipariş ver', 'sari') : etiket('Yeterli', 'yesil');
      return { h: [esc(m.kod), esc(m.ad), esc(m.tur), esc(m.birim), sayiYaz(s.giris), sayiYaz(s.cikis), `<b>${sayiYaz(s.mevcut)}</b>`, m.kritik ? sayiYaz(m.kritik) : '', durumEt, TL(m.alisFiyat || 0), TL(dg)], ac: () => sayfaAc('malzemeEkstre', { malzemeId: m.id }) };
    });
    return raporSayfa({
      baslik: this.baslik,
      filtre: `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-f="kritik" ${d.kritik ? 'checked' : ''}> Sadece kritik seviyedekiler</label>`,
      bagla: (el) => filtreBagla(el, d),
      kolonlar: [{ ad: 'Kod' }, { ad: 'Malzeme' }, { ad: 'Tür' }, { ad: 'Birim' }, { ad: 'Giriş', sag: true }, { ad: 'Çıkış', sag: true }, { ad: 'Mevcut', sag: true }, { ad: 'Kritik', sag: true }, { ad: 'Durum' }, { ad: 'Alış Fiyatı', sag: true }, { ad: 'Stok Değeri', sag: true }],
      satirlar, toplam: ['TOPLAM', '', '', '', '', '', '', '', '', '', TL(deger)],
      not: 'Stok değeri = mevcut miktar × karttaki alış fiyatı (yaklaşık değer). Satıra çift tıklayınca malzeme ekstresi açılır.',
    });
  },
};
SAYFA.malzemeEkstre = {
  baslik: 'Malzeme Ekstresi',
  ciz() {
    const d = durum('malzemeEkstre');
    const m = bul('malzemeler', d.malzemeId);
    const filtre = secimKutusu('malzemeId', 'Malzeme', d.malzemeId, m ? `${m.kod} · ${m.ad}` : '') + tarihFiltresi(d);
    const bagla = (el) => { secimBagla(el, 'malzemeId', malzemeSec, (r) => { d.malzemeId = r.id; ciz(); }); filtreBagla(el, d); };
    const kolonlar = [{ ad: 'Tarih' }, { ad: 'Fiş Türü' }, { ad: 'Fiş No' }, { ad: 'Cari' }, { ad: 'Birim Fiyat', sag: true }, { ad: 'Giriş', sag: true }, { ad: 'Çıkış', sag: true }, { ad: 'Kalan', sag: true }];
    if (!m) return raporSayfa({ baslik: this.baslik, filtre, kolonlar, satirlar: [], bagla, ust: '<div class="ipucu" style="margin:10px">Hareketlerini görmek istediğiniz malzemeyi yukarıdan seçin.</div>' });
    const hs = stokHareketleri().filter((x) => x.malzemeId === m.id);
    let kalan = 0, tg = 0, tc = 0;
    const satirlar = [];
    const devir = hs.filter((x) => d.bas && x.tarih < d.bas);
    if (devir.length) { kalan = devir.reduce((t, x) => t + x.giris - x.cikis, 0); satirlar.push({ h: [tarihYaz(d.bas), '<b>Devir</b>', '', '', '', '', '', sayiYaz(kalan)], sinif: 'soluk' }); }
    for (const x of hs.filter((x) => aralikta(x.tarih, d) && !(d.bas && x.tarih < d.bas))) {
      kalan += x.giris - x.cikis; tg += x.giris; tc += x.cikis;
      satirlar.push({ h: [tarihYaz(x.tarih), esc(x.tip), esc(x.no), esc(cariAdi(x.cariId)), x.fiyat ? TL(x.fiyat) : '', x.giris ? sayiYaz(x.giris) : '', x.cikis ? sayiYaz(x.cikis) : '', `<span class="${kalan < 0 ? 'eksi' : ''}">${sayiYaz(kalan)}</span>`], kaynak: x.kaynak });
    }
    return raporSayfa({ baslik: this.baslik, filtre, kolonlar, satirlar, bagla, excelAdi: `Malzeme Ekstresi ${m.kod}`, ust: `<div style="padding:10px 12px;border-bottom:1px solid var(--cizgi-acik)"><b>${esc(m.kod)} · ${esc(m.ad)}</b> <span class="soluk">Birim: ${esc(m.birim)}</span></div>`, toplam: ['TOPLAM', '', '', '', '', sayiYaz(tg), sayiYaz(tc), sayiYaz(kalan)], not: 'Satıra çift tıklayınca o fiş açılır.' });
  },
};

/* ================= ANA SAYFA ================= */
SAYFA.ana = {
  baslik: 'Genel Durum',
  ciz() {
    const kasa = Object.values(hesapBakiyeleri(kasaHareketleri(), V.kasalar)).reduce((t, x) => t + x, 0);
    const banka = Object.values(hesapBakiyeleri(bankaHareketleri(), V.bankalar)).reduce((t, x) => t + x, 0);
    const bak = Object.values(cariBakiyeleri());
    const alacak = bak.filter((b) => b.bakiye > 0).reduce((t, b) => t + b.bakiye, 0);
    const borc = -bak.filter((b) => b.bakiye < 0).reduce((t, b) => t + b.bakiye, 0);
    const bg = bugun();
    const gecen = acikBorclar().filter((x) => x.cari.tur !== 'Satıcı' && x.vade < bg).reduce((t, x) => t + x.kalan, 0);
    const portfoy = V.cekler.filter((c) => cekDurum(c) === 'Portföyde');
    const ay = bg.slice(0, 7);
    const aySatis = V.faturalar.filter((f) => FATURA_TUR[f.tur].yon === 'satis' && f.tarih.startsWith(ay)).reduce((t, f) => t + belgeToplam(f).genel * (FATURA_TUR[f.tur].iade ? -1 : 1), 0);
    const st = stokMevcutlari();
    const kritik = V.malzemeler.filter((m) => m.tur !== 'Hizmet' && m.kritik && (st[m.id]?.mevcut || 0) <= m.kritik).length;
    const kart = (ad, deger, alt, sayfa) => `<div class="kart" ${sayfa ? `data-git="${sayfa}" style="cursor:pointer"` : ''}><div class="k-ad">${ad}</div><div class="k-deger">${deger}</div>${alt ? `<div class="k-alt">${alt}</div>` : ''}</div>`;
    const el = h(`<div class="panel-ic">
      <h2>${esc(V.firma.ad)}</h2>
      <div class="soluk">Bugün: ${tarihYaz(bg)} · Dönem ${esc(V.firma.donem)}</div>
      <div class="kartlar">
        ${kart('Kasadaki Para', TL(kasa) + ' ₺', 'Bütün kasalar', 'kasaRapor')}
        ${kart('Bankadaki Para', TL(banka) + ' ₺', 'Bütün banka hesapları', 'bankaRapor')}
        ${kart('Alacaklarımız', TL(alacak) + ' ₺', 'Carilerin bize borcu', 'cariBakiye')}
        ${kart('Borçlarımız', TL(borc) + ' ₺', 'Bizim carilere borcumuz', 'cariBakiye')}
        ${kart('Vadesi Geçen Alacak', `<span class="${gecen ? 'eksi' : ''}">${TL(gecen)} ₺</span>`, 'Hemen aranması gerekenler', 'vadesiGecen')}
        ${kart('Portföydeki Çek/Senet', TL(portfoy.reduce((t, c) => t + c.tutar, 0)) + ' ₺', `${portfoy.length} adet`, 'cekler')}
        ${kart('Bu Ayki Satışlar', TL(aySatis) + ' ₺', 'KDV dahil, iadeler düşülmüş', 'satisFatura')}
        ${kart('Kritik Stok', `<span class="${kritik ? 'eksi' : ''}">${kritik} malzeme</span>`, 'Sipariş verilmesi gerekenler', 'stokDurum')}
      </div>
      <h3 style="margin:0 0 4px;font-size:14px">Hızlı İşlemler</h3>
      <div class="kisayollar">
        <button class="dugme" data-hiz="satis">＋ Satış Faturası</button>
        <button class="dugme" data-hiz="alis">＋ Satınalma Faturası</button>
        <button class="dugme" data-hiz="tahsilat">＋ Nakit Tahsilat</button>
        <button class="dugme" data-hiz="havale">＋ Gelen Havale</button>
        <button class="dugme" data-hiz="masraf">＋ Masraf</button>
        <button class="dugme" data-hiz="cari">＋ Yeni Cari</button>
        <button class="dugme" data-hiz="cek">＋ Çek Girişi</button>
      </div>
      <div class="bilgi-kutu">
        <h3>Bu program nedir?</h3>
        Ticari paket programlarındaki çalışma mantığıyla (kart → fiş → rapor) hazırlanmış bir <b>ön muhasebe eğitim programıdır</b>.
        <ul>
          <li>Önce <b>kartlar</b> açılır: cari hesaplar, malzemeler, kasa ve banka.</li>
          <li>Sonra her işlem bir <b>fiş</b> ile girilir: fatura, irsaliye, tahsilat, ödeme, çek…</li>
          <li>Fişler kendiliğinden <b>raporlara</b> yansır: ekstre, bakiye listesi, kasa raporu, stok durumu.</li>
        </ul>
        Bütün kayıtlar sadece <b>bu bilgisayarda</b> saklanır; internete gönderilmez. Firma adları ve fiyatlar hayalidir.
        Ödevinizi teslim etmek için <a href="#" data-git="veri">Sistem → Veri İşlemleri</a> sayfasını kullanın.
      </div>
    </div>`);
    el.addEventListener('click', (e) => {
      const g = e.target.closest('[data-git]');
      if (g) { e.preventDefault(); return sayfaAc(g.dataset.git); }
      const hz = e.target.closest('[data-hiz]')?.dataset.hiz;
      if (hz === 'satis') satirliForm('fatura', 'SATIS');
      if (hz === 'alis') satirliForm('fatura', 'ALIS');
      if (hz === 'tahsilat') tutarliForm('kasa', 'TAHSILAT');
      if (hz === 'havale') tutarliForm('banka', 'GELEN');
      if (hz === 'masraf') tutarliForm('kasa', 'MASRAF');
      if (hz === 'cari') cariFormu();
      if (hz === 'cek') cekFormu();
    });
    return el;
  },
};

/* ================= SİSTEM ================= */
SAYFA.firma = {
  baslik: 'Firma Bilgileri',
  ciz() {
    const F = V.firma;
    const el = h(`<div class="panel-ic" style="max-width:760px">
      <h2>Firma Bilgileri</h2><div class="soluk" style="margin-bottom:14px">Faturanın üst kısmında bu bilgiler görünür.</div>
      <div class="izgara">
        ${alan('Firma Ünvanı', giris('ad', F.ad), true)}${alan('Kısa Ad', giris('kisaAd', F.kisaAd))}${alan('Çalışma Dönemi (Yıl)', giris('donem', F.donem))}
        ${alan('Vergi Dairesi', giris('vergiDairesi', F.vergiDairesi))}${alan('Vergi No', giris('vergiNo', F.vergiNo))}
        ${alan('Adres', giris('adres', F.adres), true)}${alan('İl', giris('il', F.il))}${alan('Telefon', giris('tel', F.tel))}
      </div>
      <div style="margin-top:14px"><button class="dugme ana-dugme" data-kaydet>Kaydet</button></div>
    </div>`);
    $('[data-kaydet]', el).addEventListener('click', () => {
      for (const k of ['ad', 'kisaAd', 'donem', 'vergiDairesi', 'vergiNo', 'adres', 'il', 'tel']) F[k] = deger(el, k).trim();
      degisti('Firma bilgileri kaydedildi.');
    });
    return el;
  },
};
SAYFA.veri = {
  baslik: 'Veri İşlemleri',
  ciz() {
    const d = durum('veri');
    const el = h(`<div class="panel-ic" style="max-width:820px">
      <h2>Veri İşlemleri ve Ödev Teslimi</h2>
      <div class="bilgi-kutu" style="margin:14px 0">
        <h3>1. Ödevimi teslim etmek istiyorum</h3>
        Adınızı yazıp <b>Çalışmamı İndir</b> deyin. İnen dosyayı eğitmeninize gönderin (WhatsApp, e-posta).
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input class="ara" style="width:260px" data-ad placeholder="Adınız Soyadınız" value="${esc(d.ad || '')}"><button class="dugme ana-dugme" data-indir>⇩ Çalışmamı İndir</button></div>
      </div>
      <div class="bilgi-kutu" style="margin:14px 0">
        <h3>2. Bir dosyayı açmak istiyorum</h3>
        Eğitmenin gönderdiği alıştırma dosyasını ya da daha önce indirdiğiniz çalışmanızı yükleyin. <b>Şu anki kayıtların yerine geçer.</b>
        <div style="margin-top:10px"><input type="file" accept=".json,application/json" data-yukle></div>
      </div>
      <div class="bilgi-kutu" style="margin:14px 0">
        <h3>3. Baştan başlamak istiyorum</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
          <button class="dugme" data-sifirla="ornek">Örnek verilerle başla</button>
          <button class="dugme" data-sifirla="kartlar">Sadece kartlar kalsın (fişleri sil)</button>
          <button class="dugme tehlike" data-sifirla="bos">Tamamen boş firma</button>
        </div>
        <div class="soluk" style="margin-top:8px;font-size:12px">Bu düğmeler şu anki bütün kayıtları siler. Önce "Çalışmamı İndir" ile yedek almanız önerilir.</div>
      </div>
      <div class="soluk" style="font-size:12px">Kayıtlar bu tarayıcının hafızasında durur. Tarayıcı geçmişini/çerezleri silerseniz kayıtlar da silinir.</div>
    </div>`);
    $('[data-ad]', el).addEventListener('input', (e) => (d.ad = e.target.value));
    $('[data-indir]', el).addEventListener('click', () => {
      const ad = (d.ad || '').trim();
      if (!ad) return alert('Önce adınızı yazın, eğitmen kimin ödevi olduğunu bilsin.');
      const dosya = { program: 'Pratik Ön Muhasebe Eğitim', kursiyer: ad, indirme: new Date().toISOString(), veri: V };
      dosyaIndir(`odev-${ad.replace(/[^\p{L}\p{N}]+/gu, '-')}-${bugun()}.json`, JSON.stringify(dosya, null, 1), 'application/json');
      bildir('Dosya indirildi.');
    });
    $('[data-yukle]', el).addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        const v = j.veri || j;
        if (!v.firma || !LISTELER.every((l) => Array.isArray(v[l] ?? []))) throw new Error();
        if (!onayla(`"${f.name}" yüklensin mi?${j.kursiyer ? `\nKursiyer: ${j.kursiyer}` : ''}\nŞu anki kayıtların yerine geçecek.`)) return;
        for (const l of LISTELER) v[l] ||= [];
        V = v;
        Object.keys(DURUM).forEach((k) => delete DURUM[k]);
        degisti('Dosya yüklendi.');
      } catch {
        alert('Bu dosya okunamadı. Programdan indirilmiş bir .json dosyası seçin.');
      }
      e.target.value = '';
    });
    $$('[data-sifirla]', el).forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.sifirla;
      const mesaj = { ornek: 'Bütün kayıtlar silinip örnek verilerle yeniden başlansın mı?', kartlar: 'Bütün fişler (fatura, kasa, banka, çek…) silinsin mi? Cari, malzeme, kasa ve banka kartları kalır.', bos: 'Her şey silinsin mi? Firma bomboş açılır.' }[t];
      if (!onayla(mesaj)) return;
      if (t === 'ornek') V = ornekVeri(true);
      if (t === 'kartlar') for (const l of ['faturalar', 'irsaliyeler', 'malzemeFisleri', 'kasaFisleri', 'bankaFisleri', 'cariFisleri', 'cekler']) V[l] = [];
      if (t === 'bos') V = bosVeri();
      Object.keys(DURUM).forEach((k) => delete DURUM[k]);
      degisti('Hazır.');
    }));
    return el;
  },
};
SAYFA.yardim = {
  baslik: 'Nasıl Kullanılır?',
  ciz() {
    return h(`<div class="panel-ic" style="max-width:880px;line-height:1.6">
      <h2>Nasıl Kullanılır?</h2>
      <div class="bilgi-kutu" style="margin:12px 0">
        <h3>Temel mantık: Kart → Fiş → Rapor</h3>
        <ul>
          <li><b>Kart:</b> Sabit bilgiler. Müşteri/tedarikçi (cari), ürün (malzeme), kasa, banka.</li>
          <li><b>Fiş:</b> Her işlem. Fatura, irsaliye, tahsilat, ödeme, masraf, çek. Fiş kesildiği an bakiyeler değişir.</li>
          <li><b>Rapor:</b> Fişlerin sonucu. Ekstre, bakiye listesi, kasa raporu, stok durumu, KDV.</li>
        </ul>
      </div>
      <div class="bilgi-kutu" style="margin:12px 0">
        <h3>Kısayollar</h3>
        <ul>
          <li><b>Program fare olmadan, sadece klavyeyle kullanılabilir.</b></li>
          <li><b>Menü:</b> <kbd>Alt</kbd>+<kbd>M</kbd> sol menüye geçer · <kbd>↑</kbd> <kbd>↓</kbd> gezin · <kbd>→</kbd> bölümü aç · <kbd>←</kbd> kapat · <kbd>Enter</kbd> sayfayı aç</li>
          <li><b>Listeler ve raporlar:</b> <kbd>↑</kbd> <kbd>↓</kbd> satır seç · <kbd>PgUp</kbd> <kbd>PgDn</kbd> sayfa sayfa · <kbd>Home</kbd> <kbd>End</kbd> ilk/son kayıt · <kbd>Enter</kbd> kaydı aç · <kbd>Insert</kbd> yeni kayıt · <kbd>Delete</kbd> sil · <kbd>F3</kbd> listede ara</li>
          <li><b>İşlem menüsü:</b> sağ tık ya da <kbd>Shift</kbd>+<kbd>F10</kbd> · menüde <kbd>↑</kbd> <kbd>↓</kbd> ve <kbd>Enter</kbd></li>
          <li><b>Sekmeler:</b> <kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>Alt</kbd>+<kbd>→</kbd> açık sayfalar arasında geçer</li>
          <li><b>Fiş penceresi:</b> <kbd>Enter</kbd> bir sonraki alana geçer · seçim kutusunda <kbd>Enter</kbd> listeyi açar, listede <kbd>↑</kbd> <kbd>↓</kbd> ile seçip <kbd>Enter</kbd> · fiş satırlarında <kbd>↑</kbd> <kbd>↓</kbd> üst/alt satır · <kbd>Ctrl</kbd>+<kbd>S</kbd> kaydet · <kbd>Esc</kbd> kapat</li>
        </ul>
      </div>
      <div class="bilgi-kutu" style="margin:12px 0">
        <h3>Alıştırmalar</h3>
        <ol>
          <li><b>Cari kart:</b> "Güneş Dekorasyon" adlı yeni bir müşteri açın (kod 120 ile başlasın, vade 30 gün).</li>
          <li><b>Satış faturası:</b> Güneş Dekorasyon'a 2 adet Mutfak Alt Dolap Modülü ve 2 Montaj Hizmeti satın. Genel toplamı kontrol edin.</li>
          <li><b>Tahsilat:</b> Güneş Dekorasyon'dan 10.000 ₺ nakit tahsilat girin. Ekstrede kalan borcu bulun.</li>
          <li><b>İrsaliyeyi faturalama:</b> Akdeniz Hırdavat'ın faturalanmamış irsaliyesini faturalayın. Stok iki kez arttı mı? Kontrol edin.</li>
          <li><b>Havale:</b> Kumsal Otel'in vadesi geçen borcunun tamamı bankaya havale ile geldi. Girin, sonra "Vadesi Geçen Alacaklar" raporuna bakın.</li>
          <li><b>Çek ciro:</b> Portföydeki çeki Toros Kereste'ye ciro edin. İki carinin ekstresinde ne değişti?</li>
          <li><b>Kasa sayımı:</b> Gün sonunda kasada 2.500 ₺ var. Kasa raporundaki bakiye ile karşılaştırın, fark varsa nedenini bulun.</li>
          <li><b>KDV:</b> KDV raporunda bu ay ödenecek KDV'yi bulun ve nasıl hesaplandığını anlatın.</li>
        </ol>
      </div>
      <div class="soluk" style="font-size:12px">Bu program eğitim amaçlıdır. Resmi fatura, e-Fatura ya da beyanname üretmez. Gerçek işletme kayıtları için kullanılmamalıdır.</div>
    </div>`);
  },
};

/* ================= BAŞLAT ================= */
$('#menuAc').addEventListener('click', () => document.body.classList.toggle('menu-acik'));
document.addEventListener('click', (e) => { if (!e.target.closest('.acilir')) $$('.acilir.acik').forEach((a) => a.classList.remove('acik')); });
veriKaydet();
ciz();
