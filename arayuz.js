/* arayuz.js: menü, sekmeler, listeler, pencereler, seçim listeleri ve bütün formlar. */

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function bildir(mesaj) {
  const b = $('#bildirim');
  b.textContent = mesaj;
  b.classList.add('gorunur');
  clearTimeout(bildir.z);
  bildir.z = setTimeout(() => b.classList.remove('gorunur'), 2200);
}
function degisti(mesaj) {
  veriKaydet();
  if (kayitUyarisi) alert('Uyarı: Tarayıcı kayıtları saklamaya izin vermiyor. Sayfa kapanınca çalışmanız kaybolabilir. "Veri İşlemleri" bölümünden dosyaya indirin.');
  ciz();
  if (mesaj) bildir(mesaj);
}

/* ---------------- menü ---------------- */
const MENU = [
  { ad: 'Genel', ogeler: [{ a: 'ana', ad: 'Genel Durum' }] },
  { ad: 'Malzeme Yönetimi', ogeler: [{ grup: 'Kartlar' }, { a: 'malzemeler', ad: 'Malzeme Kartları' }, { grup: 'Hareketler' }, { a: 'malzemeFisleri', ad: 'Malzeme Fişleri' }, { grup: 'Raporlar' }, { a: 'stokDurum', ad: 'Malzeme Ambar Durumu' }, { a: 'malzemeEkstre', ad: 'Malzeme Ekstresi' }] },
  { ad: 'Satınalma', ogeler: [{ a: 'alisIrsaliye', ad: 'Satınalma İrsaliyeleri' }, { a: 'alisFatura', ad: 'Satınalma Faturaları' }] },
  { ad: 'Satış ve Dağıtım', ogeler: [{ a: 'satisIrsaliye', ad: 'Satış İrsaliyeleri' }, { a: 'satisFatura', ad: 'Satış Faturaları' }] },
  { ad: 'Finans', ogeler: [{ grup: 'Cari Hesaplar' }, { a: 'cariler', ad: 'Cari Hesap Kartları' }, { a: 'cariFisleri', ad: 'Cari Hesap Fişleri' }, { grup: 'Kasa' }, { a: 'kasalar', ad: 'Kasa Kartları' }, { a: 'kasaFisleri', ad: 'Kasa İşlemleri' }, { grup: 'Banka' }, { a: 'bankalar', ad: 'Banka Hesapları' }, { a: 'bankaFisleri', ad: 'Banka Fişleri' }, { grup: 'Çek / Senet' }, { a: 'cekler', ad: 'Çek / Senet Portföyü' }] },
  { ad: 'Raporlar', ogeler: [{ a: 'cariEkstre', ad: 'Cari Hesap Ekstresi' }, { a: 'cariBakiye', ad: 'Cari Bakiye Listesi' }, { a: 'vadesiGecen', ad: 'Vadesi Geçen Alacaklar' }, { a: 'kasaRapor', ad: 'Kasa Raporu' }, { a: 'bankaRapor', ad: 'Banka Raporu' }, { a: 'kdvRapor', ad: 'KDV Raporu' }] },
  { ad: 'Sistem', ogeler: [{ a: 'firma', ad: 'Firma Bilgileri' }, { a: 'veri', ad: 'Veri İşlemleri / Ödev Teslimi' }, { a: 'yardim', ad: 'Nasıl Kullanılır?' }] },
];
const acikModuller = new Set(['Genel', 'Satış ve Dağıtım', 'Finans']);
function menuCiz() {
  const yan = $('#yan');
  yan.innerHTML = MENU.map((m) => `
    <div class="modul ${acikModuller.has(m.ad) ? 'acik' : ''}" data-modul="${esc(m.ad)}">
      <div class="modul-baslik" tabindex="0"><span class="ok">▸</span>${esc(m.ad)}</div>
      <div class="alt">${m.ogeler.map((o) => (o.grup ? `<div class="grup">${esc(o.grup)}</div>` : `<a data-sayfa="${o.a}" tabindex="0" class="${o.a === aktifSekme ? 'secili' : ''}">${esc(o.ad)}</a>`)).join('')}</div>
    </div>`).join('');
  $$('.modul-baslik', yan).forEach((b) => b.addEventListener('click', () => {
    const m = b.parentElement;
    m.classList.toggle('acik');
    m.classList.contains('acik') ? acikModuller.add(m.dataset.modul) : acikModuller.delete(m.dataset.modul);
  }));
  $$('a[data-sayfa]', yan).forEach((a) => a.addEventListener('click', () => {
    document.body.classList.remove('menu-acik');
    sayfaAc(a.dataset.sayfa);
  }));
}

/* ---------------- sekmeler ---------------- */
const SAYFA = {}; // anahtar -> { baslik, ciz() }
const DURUM = {}; // sekmeye özel durum (arama, seçili satır, filtreler)
const durum = (k) => (DURUM[k] ||= { ara: '' });
let acikSekmeler = ['ana'];
let aktifSekme = 'ana';

function sayfaAc(anahtar, ayar) {
  if (!SAYFA[anahtar]) return;
  if (!acikSekmeler.includes(anahtar)) acikSekmeler.push(anahtar);
  aktifSekme = anahtar;
  if (ayar) Object.assign(durum(anahtar), ayar);
  ciz();
}
function sekmeKapat(anahtar) {
  const i = acikSekmeler.indexOf(anahtar);
  acikSekmeler.splice(i, 1);
  if (!acikSekmeler.length) acikSekmeler = ['ana'];
  if (aktifSekme === anahtar) aktifSekme = acikSekmeler[Math.max(0, i - 1)] || acikSekmeler[0];
  ciz();
}
let aktifListe = null;
function ciz() {
  $('#ustFirma').textContent = V.firma.kisaAd || V.firma.ad;
  $('#ustDonem').textContent = V.firma.donem;
  const sk = $('#sekmeler');
  sk.innerHTML = acikSekmeler.map((a) => `<div class="sekme ${a === aktifSekme ? 'aktif' : ''}" data-a="${a}"><span>${esc(SAYFA[a].baslik)}</span>${a === 'ana' ? '' : '<button class="kapat" title="Kapat">×</button>'}</div>`).join('');
  $$('.sekme', sk).forEach((s) => {
    s.addEventListener('click', (e) => {
      if (e.target.classList.contains('kapat')) return sekmeKapat(s.dataset.a);
      aktifSekme = s.dataset.a;
      ciz();
    });
    s.addEventListener('auxclick', (e) => { if (e.button === 1 && s.dataset.a !== 'ana') sekmeKapat(s.dataset.a); });
  });
  const icerik = $('#icerik');
  const eskiKaydirma = icerik.querySelector('.tablo-kap')?.scrollTop || 0;
  aktifListe = null;
  icerik.replaceChildren(SAYFA[aktifSekme].ciz());
  const yeniKap = icerik.querySelector('.tablo-kap');
  if (yeniKap) yeniKap.scrollTop = eskiKaydirma;
  menuCiz();
  $('#durumKayit').textContent = `${V.faturalar.length} fatura · ${V.cariler.length} cari · kayıtlar bu bilgisayarda saklanır`;
}

/* ---------------- ortak liste ----------------
   cfg: { anahtar, baslik, kayitlar(), kolonlar[{ad, d(r), tip:'para'|'sayi'|'tarih'|'html', topla}],
          ekle: fn | [{ad, fn}], degistir(r), sil(r), ekIslemler[{ad, fn(r), kosul(r)}], ipucu } */
function hucre(k, r) {
  const d = k.d(r);
  if (k.tip === 'para') return `<td class="sag ${k.renk && d < 0 ? 'eksi' : ''}">${d === '' || d == null ? '' : TL(d)}</td>`;
  if (k.tip === 'sayi') return `<td class="sag">${sayiYaz(d)}</td>`;
  if (k.tip === 'tarih') return `<td>${tarihYaz(d)}</td>`;
  if (k.tip === 'html') return `<td class="${k.sinif || ''}">${d}</td>`;
  return `<td class="${k.sinif || ''}">${esc(d)}</td>`;
}
function csvIndir(dosyaAdi, basliklar, satirlar) {
  const temiz = (x) => {
    let s = typeof x === 'number' ? String(x).replace('.', ',') : String(x ?? '').replace(/<[^>]+>/g, '');
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const metin = '\ufeff' + [basliklar, ...satirlar].map((r) => r.map(temiz).join(';')).join('\r\n');
  dosyaIndir(dosyaAdi, metin, 'text/csv;charset=utf-8');
}
function dosyaIndir(ad, icerik, tur) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([icerik], { type: tur }));
  a.download = ad;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function listeSayfa(cfg) {
  const d = durum(cfg.anahtar);
  const tum = cfg.kayitlar();
  const q = (d.ara || '').toLocaleLowerCase('tr');
  const metin = (r) => cfg.kolonlar.map((k) => { const x = k.d(r); return k.tip === 'tarih' ? tarihYaz(x) : k.tip === 'para' ? TL(x) : String(x ?? '').replace(/<[^>]+>/g, ''); }).join(' ');
  const kayitlar = q ? tum.filter((r) => metin(r).toLocaleLowerCase('tr').includes(q)) : tum;
  if (d.secili && !kayitlar.some((r) => r.id === d.secili)) d.secili = null;
  const ekleler = typeof cfg.ekle === 'function' ? [{ ad: 'Ekle', fn: cfg.ekle }] : cfg.ekle || [];
  const ekleHtml = !ekleler.length ? '' : ekleler.length === 1
    ? `<button class="dugme ana-dugme" data-ekle="0">＋ ${esc(ekleler[0].ad === 'Ekle' ? 'Ekle' : ekleler[0].ad)}</button>`
    : `<div class="acilir"><button class="dugme ana-dugme" data-acilir>＋ Ekle ▾</button><div class="acilir-liste">${ekleler.map((e, i) => `<button data-ekle="${i}">${esc(e.ad)}</button>`).join('')}</div></div>`;
  const toplamVar = cfg.kolonlar.some((k) => k.topla);
  const el = h(`<div class="sayfa">
    <div class="arac">
      <span class="baslik">${esc(cfg.baslik)}</span>
      ${ekleHtml}
      ${cfg.degistir ? '<button class="dugme" data-is="degistir">✎ Değiştir</button>' : ''}
      ${cfg.sil ? '<button class="dugme tehlike" data-is="sil">✕ Sil</button>' : ''}
      ${(cfg.ekIslemler || []).map((x, i) => `<button class="dugme" data-ek="${i}">${esc(x.ad)}</button>`).join('')}
      <span class="bosluk"></span>
      <button class="dugme" data-is="excel" title="Listeyi Excel'de açılacak dosya olarak indir">⇩ Excel'e Aktar</button>
      <input class="ara" placeholder="Listede ara…" value="${esc(d.ara)}">
    </div>
    ${cfg.ipucu ? `<div class="ipucu" style="margin:8px 10px 0">${cfg.ipucu}</div>` : ''}
    <div class="tablo-kap">
      <table class="liste">
        <thead><tr>${cfg.kolonlar.map((k) => `<th class="${k.tip === 'para' || k.tip === 'sayi' ? 'sag' : ''}">${esc(k.ad)}</th>`).join('')}</tr></thead>
        <tbody>${kayitlar.map((r) => `<tr data-id="${r.id}" class="${r.id === d.secili ? 'secili' : ''}">${cfg.kolonlar.map((k) => hucre(k, r)).join('')}</tr>`).join('')}</tbody>
        ${toplamVar && kayitlar.length ? `<tfoot><tr>${cfg.kolonlar.map((k, i) => (k.topla ? `<td class="sag">${TL(kayitlar.reduce((t, r) => t + (Number(k.d(r)) || 0), 0))}</td>` : `<td>${i === 0 ? 'TOPLAM' : ''}</td>`)).join('')}</tr></tfoot>` : ''}
      </table>
      ${kayitlar.length ? '' : `<div class="bos">${q ? 'Aramaya uyan kayıt yok.' : 'Henüz kayıt yok. Yukarıdaki <b>＋ Ekle</b> düğmesiyle ilk kaydı girin.'}</div>`}
    </div>
    <div class="alt-bilgi">${kayitlar.length} kayıt${q ? ` (toplam ${tum.length})` : ''} · Satıra çift tıklayınca açılır, sağ tıklayınca işlem menüsü çıkar.</div>
  </div>`);

  const secili = () => kayitlar.find((r) => r.id === d.secili);
  const guncelle = () => {
    $$('tbody tr', el).forEach((tr) => tr.classList.toggle('secili', tr.dataset.id === d.secili));
    const r = secili();
    $$('[data-is="degistir"],[data-is="sil"]', el).forEach((b) => (b.disabled = !r));
    $$('[data-ek]', el).forEach((b) => { const x = cfg.ekIslemler[b.dataset.ek]; b.disabled = !r || (x.kosul && !x.kosul(r)); });
  };
  const islem = {
    ekle: (i) => ekleler[i]?.fn(),
    degistir: () => { const r = secili(); if (r) cfg.degistir(r); },
    sil: () => { const r = secili(); if (r) cfg.sil(r); },
    excel: () => csvIndir(`${cfg.baslik}.csv`, cfg.kolonlar.map((k) => k.ad), kayitlar.map((r) => cfg.kolonlar.map((k) => { const x = k.d(r); return k.tip === 'tarih' ? tarihYaz(x) : x; }))),
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    const acilir = e.target.closest('.acilir');
    $$('.acilir.acik', el).forEach((a) => a !== acilir && a.classList.remove('acik'));
    if (b?.hasAttribute('data-acilir')) {
      acilir.classList.toggle('acik');
      if (acilir.classList.contains('acik')) ilkDugmeyeOdaklan($('.acilir-liste', acilir));
      return;
    }
    if (b?.dataset.ekle != null) { acilir?.classList.remove('acik'); return islem.ekle(+b.dataset.ekle); }
    if (b?.dataset.is) return islem[b.dataset.is]();
    if (b?.dataset.ek != null) { const r = secili(); return r && cfg.ekIslemler[b.dataset.ek].fn(r); }
    const tr = e.target.closest('tbody tr');
    if (tr) { d.secili = tr.dataset.id; guncelle(); }
  });
  el.addEventListener('dblclick', (e) => {
    const tr = e.target.closest('tbody tr');
    if (tr && cfg.degistir) { d.secili = tr.dataset.id; guncelle(); islem.degistir(); }
  });
  el.addEventListener('contextmenu', (e) => {
    const tr = e.target.closest('tbody tr');
    if (!tr && !e.target.closest('.tablo-kap')) return;
    e.preventDefault();
    if (tr) { d.secili = tr.dataset.id; guncelle(); }
    const r = secili();
    const ogeler = [
      ...ekleler.map((x, i) => ({ ad: ekleler.length === 1 ? '＋ Ekle' : `＋ ${x.ad}`, fn: () => islem.ekle(i) })),
      '-',
      ...(r && cfg.degistir ? [{ ad: '✎ Değiştir', fn: islem.degistir }] : []),
      ...(r && cfg.sil ? [{ ad: '✕ Sil', fn: islem.sil }] : []),
      ...(cfg.ekIslemler || []).filter((x) => r && (!x.kosul || x.kosul(r))).map((x) => ({ ad: x.ad, fn: () => x.fn(r) })),
      '-',
      { ad: "⇩ Excel'e Aktar", fn: islem.excel },
    ];
    sagMenu(e.clientX, e.clientY, ogeler);
  });
  const acilirListe = $('.acilir-liste', el);
  if (acilirListe) menuKlavye(acilirListe, () => { acilirListe.parentElement.classList.remove('acik'); $('[data-acilir]', el).focus(); });
  const ara = $('.ara', el);
  // Arama kutusunda ↓ ile listeye inilir, Enter seçili kaydı açar
  ara.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); ara.blur(); aktifListe?.kaydir(1); }
    if (e.key === 'Enter') { e.preventDefault(); ara.blur(); if (d.secili) islem.degistir(); else aktifListe?.kaydir(1); }
  });
  ara.addEventListener('input', () => {
    d.ara = ara.value;
    ciz();
    const yeni = $('#icerik .ara');
    if (yeni) { yeni.focus(); yeni.setSelectionRange(yeni.value.length, yeni.value.length); }
  });
  aktifListe = {
    ekle: () => (ekleler.length === 1 ? islem.ekle(0) : $('[data-acilir]', el)?.click()),
    degistir: islem.degistir,
    sil: islem.sil,
    kaydir: (yon) => {
      const i = kayitlar.findIndex((r) => r.id === d.secili);
      const j = Math.min(kayitlar.length - 1, Math.max(0, i + yon));
      if (kayitlar[j]) { d.secili = kayitlar[j].id; guncelle(); $(`tbody tr[data-id="${d.secili}"]`, el)?.scrollIntoView({ block: 'nearest' }); }
    },
    uc: (son) => { const r = son ? kayitlar[kayitlar.length - 1] : kayitlar[0]; if (r) { d.secili = r.id; guncelle(); $(`tbody tr[data-id="${r.id}"]`, el)?.scrollIntoView({ block: 'nearest' }); } },
    menu: () => {
      const tr = $(`tbody tr[data-id="${d.secili}"]`, el) || $('.tablo-kap', el);
      const k = tr.getBoundingClientRect();
      tr.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: k.left + 60, clientY: k.top + Math.min(k.height, 28) }));
    },
    ara: () => { ara.focus(); ara.select(); },
  };
  setTimeout(guncelle);
  return el;
}

function sagMenu(x, y, ogeler) {
  $('.sag-menu')?.remove();
  const temiz = ogeler.filter((o, i, a) => o !== '-' || (i > 0 && a[i - 1] !== '-' && i < a.length - 1));
  const m = h(`<div class="sag-menu">${temiz.map((o, i) => (o === '-' ? '<hr>' : `<button data-i="${i}">${esc(o.ad)}</button>`)).join('')}</div>`);
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(x, innerWidth - r.width - 6) + 'px';
  m.style.top = Math.min(y, innerHeight - r.height - 6) + 'px';
  m.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    m.remove();
    temiz[b.dataset.i].fn();
  });
  menuKlavye(m, () => m.remove());
  ilkDugmeyeOdaklan(m);
  setTimeout(() => document.addEventListener('mousedown', function kapa(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', kapa); } }));
}

/* ---------------- pencere ---------------- */
const PENCERELER = [];
function pencere({ baslik, genis, icerik, kaydet, kaydetAd = 'Kaydet', solBilgi = '', ekDugmeler = [] }) {
  const perde = h(`<div class="perde"><div class="pencere ${genis ? 'genis' : ''}" role="dialog" aria-label="${esc(baslik)}">
    <div class="pencere-baslik">${esc(baslik)}<button class="kapat" title="Kapat (Esc)">×</button></div>
    <div class="pencere-govde"><div class="hata" hidden></div></div>
    <div class="pencere-alt"><span class="sol">${solBilgi}</span>
      ${ekDugmeler.map((d, i) => `<button class="dugme" data-ekd="${i}">${esc(d.ad)}</button>`).join('')}
      <button class="dugme" data-vazgec>${kaydet ? 'Vazgeç' : 'Kapat'}</button>
      ${kaydet ? `<button class="dugme ana-dugme" data-kaydet title="Ctrl + S">${esc(kaydetAd)}</button>` : ''}
    </div></div></div>`);
  const govde = $('.pencere-govde', perde);
  if (typeof icerik === 'string') govde.insertAdjacentHTML('beforeend', icerik);
  else if (icerik) govde.append(icerik);
  const p = {
    el: perde, govde,
    kapat() { perde.remove(); const i = PENCERELER.indexOf(p); if (i >= 0) PENCERELER.splice(i, 1); },
    hata(m) { const e = $('.hata', govde); e.textContent = m || ''; e.hidden = !m; if (m) e.scrollIntoView({ block: 'nearest' }); },
    kaydet() { if (!kaydet) return; const s = kaydet(p); if (s === true) p.kapat(); else if (typeof s === 'string') p.hata(s); },
  };
  $('.kapat', perde).addEventListener('click', p.kapat);
  $('[data-vazgec]', perde).addEventListener('click', p.kapat);
  $('[data-kaydet]', perde)?.addEventListener('click', p.kaydet);
  $$('[data-ekd]', perde).forEach((b) => b.addEventListener('click', () => ekDugmeler[b.dataset.ekd].fn(p)));
  // Enter: bir sonraki alana geç (fiş satırları ve seçim kutuları kendi tuşlarını yönetir)
  govde.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.ctrlKey || e.altKey || e.shiftKey) return;
    const t = e.target;
    if (!t.matches('input, select') || t.dataset.secim != null || t.closest('table.satirlar') || t.closest('.tablo-kap') || t.classList.contains('ara')) return;
    e.preventDefault();
    sonrakiAlan(t);
  });
  document.body.append(perde);
  PENCERELER.push(p);
  setTimeout(() => ($('[autofocus]', govde) || $('input:not([readonly]):not([type=hidden]), select, textarea', govde))?.focus());
  return p;
}
function onayla(mesaj) { return window.confirm(mesaj); }
// Penceredeki bir sonraki giriş alanına geçer; son alandan sonra "Kaydet" düğmesine gider.
function sonrakiAlan(el) {
  const p = el.closest('.pencere');
  if (!p) return;
  const alanlar = $$('.pencere-govde input:not([type=hidden]):not([type=file]), .pencere-govde select, .pencere-govde [data-mal]', p).filter((x) => !x.disabled && x.offsetParent !== null && !x.classList.contains('ara'));
  const i = alanlar.indexOf(el);
  const sonraki = alanlar[i + 1];
  if (sonraki) { sonraki.focus(); sonraki.select?.(); } else $('[data-kaydet]', p)?.focus();
}
// Açılır listede / sağ tık menüsünde ok tuşlarıyla gezinme
function menuKlavye(kap, kapat) {
  const dugmeler = () => $$('button', kap).filter((b) => b.offsetParent !== null);
  kap.addEventListener('keydown', (e) => {
    const l = dugmeler();
    const i = l.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') l[(i + 1) % l.length]?.focus();
    else if (e.key === 'ArrowUp') l[(i - 1 + l.length) % l.length]?.focus();
    else if (e.key === 'Home') l[0]?.focus();
    else if (e.key === 'End') l[l.length - 1]?.focus();
    else if (e.key === 'Escape') kapat();
    else if (e.key === 'Enter' && i >= 0) l[i].click();
    else if (e.key !== 'Tab') return;
    e.preventDefault();
    e.stopPropagation();
  });
}
const ilkDugmeyeOdaklan = (kap) => setTimeout(() => $$('button', kap).find((b) => b.offsetParent !== null)?.focus());

/* ---------------- seçim listesi (cari, malzeme...) ---------------- */
function secimListesi({ baslik, kayitlar, kolonlar, sonuc, yeni }) {
  let q = '';
  let secIndex = 0;
  const kutu = h(`<div><input class="ara" style="width:100%;margin-bottom:8px" placeholder="Kod ya da ad yazın, Enter ile seçin…" autofocus>
    <div class="tablo-kap" style="max-height:55vh;border:1px solid var(--cizgi-acik)"><table class="liste"><thead><tr>${kolonlar.map((k) => `<th class="${k.tip === 'para' ? 'sag' : ''}">${esc(k.ad)}</th>`).join('')}</tr></thead><tbody></tbody></table></div></div>`);
  const p = pencere({ baslik, genis: true, icerik: kutu, ekDugmeler: yeni ? [{ ad: '＋ Yeni Kart Aç', fn: (pp) => { pp.kapat(); yeni(); } }] : [] });
  const sec = (r) => { p.kapat(); sonuc(r); };
  const filtreli = () => kayitlar.filter((r) => !q || kolonlar.map((k) => k.d(r)).join(' ').toLocaleLowerCase('tr').includes(q));
  const ciz2 = () => {
    const l = filtreli();
    secIndex = Math.min(secIndex, Math.max(0, l.length - 1));
    $('tbody', kutu).innerHTML = l.length ? l.map((r, i) => `<tr data-i="${i}" class="${i === secIndex ? 'secili' : ''}" style="cursor:pointer">${kolonlar.map((k) => hucre(k, r)).join('')}</tr>`).join('') : `<tr><td colspan="${kolonlar.length}" class="bos">Kayıt bulunamadı.</td></tr>`;
    $('tbody tr.secili', kutu)?.scrollIntoView({ block: 'nearest' });
  };
  ciz2();
  const ara = $('input', kutu);
  ara.addEventListener('input', () => { q = ara.value.toLocaleLowerCase('tr'); secIndex = 0; ciz2(); });
  ara.addEventListener('keydown', (e) => {
    const l = filtreli();
    if (e.key === 'ArrowDown') { secIndex = Math.min(l.length - 1, secIndex + 1); ciz2(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { secIndex = Math.max(0, secIndex - 1); ciz2(); e.preventDefault(); }
    if (e.key === 'Enter' && l[secIndex]) { e.preventDefault(); e.stopPropagation(); sec(l[secIndex]); }
  });
  $('tbody', kutu).addEventListener('click', (e) => { const tr = e.target.closest('tr[data-i]'); if (tr) sec(filtreli()[+tr.dataset.i]); });
}
function cariSec(sonuc, filtre) {
  const bak = cariBakiyeleri();
  // Uygun türdeki cariler üstte gelir; diğerleri de seçilebilir (ör. müşteriye para iadesi).
  const uygun = (c) => !filtre || c.tur === 'Alıcı + Satıcı' || c.tur === filtre;
  const liste = [...V.cariler.filter(uygun), ...V.cariler.filter((c) => !uygun(c))];
  secimListesi({
    baslik: 'Cari Hesap Seçimi', kayitlar: liste, sonuc,
    kolonlar: [{ ad: 'Kod', d: (c) => c.kod }, { ad: 'Ünvan', d: (c) => c.unvan }, { ad: 'Tür', d: (c) => c.tur }, { ad: 'Bakiye', d: (c) => bakiyeYaz(bak[c.id]?.bakiye || 0), sinif: 'sag' }],
    yeni: () => cariFormu(null, sonuc),
  });
}
function malzemeSec(sonuc) {
  const st = stokMevcutlari();
  secimListesi({
    baslik: 'Malzeme Seçimi', kayitlar: V.malzemeler, sonuc,
    kolonlar: [{ ad: 'Kod', d: (m) => m.kod }, { ad: 'Malzeme Adı', d: (m) => m.ad }, { ad: 'Birim', d: (m) => m.birim }, { ad: 'Mevcut', d: (m) => (m.tur === 'Hizmet' ? '—' : sayiYaz(st[m.id]?.mevcut || 0)), sinif: 'sag' }, { ad: 'Satış Fiyatı', d: (m) => m.satisFiyat, tip: 'para' }],
    yeni: () => malzemeFormu(null, sonuc),
  });
}

/* ---------------- form yardımcıları ---------------- */
const alan = (etiket, ic, tam) => `<label class="alan ${tam ? 'tam' : ''}"><span>${etiket}</span>${ic}</label>`;
const giris = (ad, deger, ek = '') => `<input name="${ad}" value="${esc(deger ?? '')}" ${ek}>`;
const secenek = (ad, liste, deger, ek = '') => `<select name="${ad}" ${ek}>${liste.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(deger) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
const secimKutusu = (ad, etiket, deger, gosterim, tam) => alan(etiket, `<div class="secim"><input readonly data-secim="${ad}" value="${esc(gosterim)}" placeholder="Seçmek için tıklayın"><input type="hidden" name="${ad}" value="${esc(deger || '')}"><button type="button" data-secim="${ad}" title="Listeden seç">…</button></div>`, tam);
function secimBagla(kok, ad, ac, sonra) {
  const gizli = $(`input[name="${ad}"]`, kok);
  const goster = $(`input[data-secim="${ad}"]`, kok);
  const tikla = () => ac((r) => {
    gizli.value = r.id;
    goster.value = r.kod ? `${r.kod} · ${r.unvan || r.ad}` : r.unvan || r.ad;
    sonra?.(r);
    // seçimden sonra imleç bir sonraki alana geçer (pencere içindeyse)
    setTimeout(() => { if (goster.isConnected && goster.closest('.pencere')) sonrakiAlan(goster); });
  });
  $$(`[data-secim="${ad}"]`, kok).forEach((e) => e.addEventListener('click', tikla));
  goster.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'F4') { e.preventDefault(); tikla(); } });
}
const deger = (kok, ad) => $(`[name="${ad}"]`, kok)?.value ?? '';

/* ---------------- kart formları ---------------- */
function cariFormu(c, sonra) {
  const yeni = !c;
  const r = c || { kod: '', unvan: '', tur: 'Alıcı', vadeGun: 30 };
  const bak = yeni ? null : cariBakiyeleri()[r.id];
  const p = pencere({
    baslik: yeni ? 'Cari Hesap Kartı – Yeni' : `Cari Hesap Kartı – ${r.kod}`,
    solBilgi: bak ? `Bakiye: <b>${bakiyeYaz(bak.bakiye)}</b>` : 'Müşteri kodları 120, tedarikçi kodları 320 ile başlar.',
    icerik: `<div class="izgara">
      ${alan('Kod *', giris('kod', r.kod || sonrakiKod(V.cariler, r.tur === 'Satıcı' ? '320.' : '120.'), 'autofocus'))}
      ${alan('Cari Türü', secenek('tur', CARI_TURLERI, r.tur))}
      ${alan('Ünvan / Ad Soyad *', giris('unvan', r.unvan), true)}
      ${alan('Yetkili Kişi', giris('yetkili', r.yetkili))}
      ${alan('Telefon', giris('tel', r.tel))}
      ${alan('E-posta', giris('eposta', r.eposta))}
      ${alan('İl', giris('il', r.il))}
      ${alan('İlçe', giris('ilce', r.ilce))}
      ${alan('Adres', giris('adres', r.adres), true)}
      ${alan('Vergi Dairesi', giris('vergiDairesi', r.vergiDairesi))}
      ${alan('Vergi No / TC Kimlik No', giris('vergiNo', r.vergiNo))}
      ${alan('Ödeme Vadesi (gün)', giris('vadeGun', r.vadeGun ?? 0, 'inputmode="numeric"'))}
      ${alan('Açıklama', giris('aciklama', r.aciklama), true)}
    </div>`,
    kaydet: (p) => {
      const g = p.govde;
      const v = { kod: deger(g, 'kod').trim(), unvan: deger(g, 'unvan').trim(), tur: deger(g, 'tur'), yetkili: deger(g, 'yetkili').trim(), tel: deger(g, 'tel').trim(), eposta: deger(g, 'eposta').trim(), il: deger(g, 'il').trim(), ilce: deger(g, 'ilce').trim(), adres: deger(g, 'adres').trim(), vergiDairesi: deger(g, 'vergiDairesi').trim(), vergiNo: deger(g, 'vergiNo').trim(), vadeGun: Math.max(0, Math.round(sayiCoz(deger(g, 'vadeGun')))), aciklama: deger(g, 'aciklama').trim() };
      if (!v.kod) return 'Cari kodu boş olamaz.';
      if (!v.unvan) return 'Ünvan boş olamaz.';
      if (V.cariler.some((x) => x.kod.toLocaleLowerCase('tr') === v.kod.toLocaleLowerCase('tr') && x.id !== r.id)) return `"${v.kod}" kodu başka bir caride kullanılıyor. Her cari kodu tek olmalı.`;
      if (v.vergiNo && !/^\d{10,11}$/.test(v.vergiNo)) return 'Vergi no 10 haneli, TC kimlik no 11 haneli olmalıdır (sadece rakam).';
      let kayit;
      if (yeni) { kayit = { id: yeniId(), ...v }; V.cariler.push(kayit); } else { Object.assign(r, v); kayit = r; }
      degisti('Cari kart kaydedildi.');
      sonra?.(kayit);
      return true;
    },
  });
  if (yeni) $('[name="tur"]', p.govde).addEventListener('change', (e) => {
    const kod = $('[name="kod"]', p.govde);
    if (/^(120|320)\.\d{3}$/.test(kod.value)) kod.value = sonrakiKod(V.cariler, e.target.value === 'Satıcı' ? '320.' : '120.');
  });
}
function sonrakiKod(liste, onek) {
  let n = 0;
  for (const r of liste) if (r.kod?.startsWith(onek)) n = Math.max(n, parseInt(r.kod.slice(onek.length), 10) || 0);
  return onek + String(n + 1).padStart(3, '0');
}

function malzemeFormu(m, sonra) {
  const yeni = !m;
  const r = m || { tur: 'Ticari Mal', birim: 'Adet', kdv: 20, alisFiyat: 0, satisFiyat: 0, kritik: 0 };
  const st = yeni ? null : stokMevcutlari()[r.id];
  pencere({
    baslik: yeni ? 'Malzeme Kartı – Yeni' : `Malzeme Kartı – ${r.kod}`,
    solBilgi: st && r.tur !== 'Hizmet' ? `Mevcut stok: <b>${sayiYaz(st.mevcut)} ${esc(r.birim)}</b>` : 'Fiyatlar KDV hariç yazılır.',
    icerik: `<div class="izgara">
      ${alan('Malzeme Kodu *', giris('kod', r.kod, 'autofocus'))}
      ${alan('Kart Türü', secenek('tur', MALZEME_TURLERI, r.tur))}
      ${alan('Malzeme Adı *', giris('ad', r.ad), true)}
      ${alan('Birim', secenek('birim', BIRIMLER, r.birim))}
      ${alan('KDV Oranı (%)', secenek('kdv', KDV_ORANLARI, r.kdv))}
      ${alan('Alış Fiyatı (KDV hariç)', giris('alisFiyat', r.alisFiyat ? TL(r.alisFiyat) : '', 'inputmode="decimal"'))}
      ${alan('Satış Fiyatı (KDV hariç)', giris('satisFiyat', r.satisFiyat ? TL(r.satisFiyat) : '', 'inputmode="decimal"'))}
      ${alan('Kritik Stok Seviyesi', giris('kritik', r.kritik || '', 'inputmode="decimal"'))}
      ${alan('Açıklama', giris('aciklama', r.aciklama), true)}
    </div>`,
    kaydet: (p) => {
      const g = p.govde;
      const v = { kod: deger(g, 'kod').trim(), ad: deger(g, 'ad').trim(), tur: deger(g, 'tur'), birim: deger(g, 'birim'), kdv: +deger(g, 'kdv'), alisFiyat: sayiCoz(deger(g, 'alisFiyat'), true), satisFiyat: sayiCoz(deger(g, 'satisFiyat'), true), kritik: sayiCoz(deger(g, 'kritik')), aciklama: deger(g, 'aciklama').trim() };
      if (!v.kod) return 'Malzeme kodu boş olamaz.';
      if (!v.ad) return 'Malzeme adı boş olamaz.';
      if (V.malzemeler.some((x) => x.kod.toLocaleLowerCase('tr') === v.kod.toLocaleLowerCase('tr') && x.id !== r.id)) return `"${v.kod}" kodu başka bir malzemede kullanılıyor.`;
      if (!yeni && r.tur !== v.tur && (v.tur === 'Hizmet' || r.tur === 'Hizmet') && kullanimVar('malzemeler', r.id)) return 'Hareket görmüş bir kart hizmetten mala (ya da maldan hizmete) çevrilemez.';
      let kayit;
      if (yeni) { kayit = { id: yeniId(), ...v }; V.malzemeler.push(kayit); } else { Object.assign(r, v); kayit = r; }
      degisti('Malzeme kartı kaydedildi.');
      sonra?.(kayit);
      return true;
    },
  });
}

function kasaFormu(k) {
  const yeni = !k;
  const r = k || {};
  pencere({
    baslik: yeni ? 'Kasa Kartı – Yeni' : `Kasa Kartı – ${r.kod}`,
    icerik: `<div class="izgara">${alan('Kasa Kodu *', giris('kod', r.kod || sonrakiKod(V.kasalar, '100.').replace(/\.(\d)(\d\d)$/, '.$2'), 'autofocus'))}${alan('Kasa Adı *', giris('ad', r.ad))}${alan('Açıklama', giris('aciklama', r.aciklama), true)}</div>`,
    kaydet: (p) => {
      const v = { kod: deger(p.govde, 'kod').trim(), ad: deger(p.govde, 'ad').trim(), aciklama: deger(p.govde, 'aciklama').trim() };
      if (!v.kod || !v.ad) return 'Kod ve ad zorunludur.';
      if (V.kasalar.some((x) => x.kod === v.kod && x.id !== r.id)) return 'Bu kasa kodu zaten var.';
      if (yeni) V.kasalar.push({ id: yeniId(), ...v }); else Object.assign(r, v);
      degisti('Kasa kartı kaydedildi.');
      return true;
    },
  });
}
function bankaFormu(b) {
  const yeni = !b;
  const r = b || {};
  pencere({
    baslik: yeni ? 'Banka Hesabı – Yeni' : `Banka Hesabı – ${r.kod}`,
    icerik: `<div class="izgara">${alan('Hesap Kodu *', giris('kod', r.kod || sonrakiKod(V.bankalar, '102.').replace(/\.(\d)(\d\d)$/, '.$2'), 'autofocus'))}${alan('Banka ve Şube Adı *', giris('ad', r.ad))}${alan('Şube', giris('sube', r.sube))}${alan('Hesap No', giris('hesapNo', r.hesapNo))}${alan('IBAN', giris('iban', r.iban, 'placeholder="TR.."'), true)}</div>
      <div class="ipucu" style="margin-top:12px">Eğitim programında gerçek banka bilgisi yazmayın, örnek bilgi yeterlidir.</div>`,
    kaydet: (p) => {
      const g = p.govde;
      const v = { kod: deger(g, 'kod').trim(), ad: deger(g, 'ad').trim(), sube: deger(g, 'sube').trim(), hesapNo: deger(g, 'hesapNo').trim(), iban: deger(g, 'iban').trim() };
      if (!v.kod || !v.ad) return 'Kod ve banka adı zorunludur.';
      if (V.bankalar.some((x) => x.kod === v.kod && x.id !== r.id)) return 'Bu hesap kodu zaten var.';
      if (yeni) V.bankalar.push({ id: yeniId(), ...v }); else Object.assign(r, v);
      degisti('Banka hesabı kaydedildi.');
      return true;
    },
  });
}
function kartSil(liste, r, ad) {
  if (kullanimVar(liste, r.id)) return alert(`Bu ${ad} hareket görmüş. Hareketi olan kart silinemez.\nÖnce bu karta ait fişleri silmeniz gerekir.`);
  if (!onayla(`${r.kod} – ${r.unvan || r.ad} silinsin mi?`)) return;
  V[liste] = V[liste].filter((x) => x.id !== r.id);
  degisti('Kart silindi.');
}

/* ---------------- satırlı fişler: fatura, irsaliye, malzeme fişi ---------------- */
const CESIT = {
  fatura: { liste: 'faturalar', turler: FATURA_TUR, cari: true, iskonto: true, kdv: true },
  irsaliye: { liste: 'irsaliyeler', turler: IRSALIYE_TUR, cari: true, iskonto: false, kdv: true },
  malzeme: { liste: 'malzemeFisleri', turler: MALZEME_FIS_TUR, cari: false, iskonto: false, kdv: false },
};
function satirliForm(cesit, tur, kayit, kayittanSonra) {
  const C = CESIT[cesit];
  const T = C.turler[tur];
  const yeni = !kayit?.id;
  const r = kayit || {};
  const bosSatir = () => ({ malzemeId: '', miktar: 1, fiyat: 0, kdv: 20, isk: 0 });
  let satirlar = (r.satirlar || []).map((s) => ({ ...s }));
  satirlar.push(bosSatir());
  const tarih0 = r.tarih || bugun();
  let vadeElle = !!r.vade && !yeni;
  const irs = r.irsaliyeId ? bul('irsaliyeler', r.irsaliyeId) : null;
  const fiyatTuru = T.yon === 'alis' || (cesit === 'malzeme' && T.stok > 0) ? 'alisFiyat' : 'satisFiyat';

  const ust = `<div class="izgara">
    ${alan('Fiş No', giris('no', r.no || sonrakiNo(V[C.liste], T.onek)))}
    ${alan('Tarih', giris('tarih', tarih0, 'type="date"'))}
    ${cesit !== 'malzeme' ? alan(cesit === 'fatura' ? 'Belge No (Fatura No)' : 'Belge No (İrsaliye No)', giris('belgeNo', r.belgeNo)) : ''}
    ${cesit === 'fatura' ? alan('Vade Tarihi', giris('vade', r.vade || '', 'type="date"')) : ''}
    ${C.cari ? secimKutusu('cariId', 'Cari Hesap *', r.cariId, cariKodAd(r.cariId), true) : ''}
    ${alan('Açıklama', giris('aciklama', r.aciklama), true)}
  </div>
  ${irs ? `<div class="ipucu" style="margin-top:10px">Bu fatura <b>${esc(irs.no)}</b> numaralı irsaliyeden oluşturuldu. Stok, irsaliyede işlendiği için fatura stoğu ikinci kez değiştirmez.</div>` : ''}
  <div class="satirlar-kap"><table class="satirlar"><thead><tr>
    <th style="width:30px">#</th><th>Malzeme / Hizmet</th><th style="width:70px">Birim</th><th style="width:90px">Miktar</th><th style="width:120px">Birim Fiyat</th>
    ${C.iskonto ? '<th style="width:70px">İsk. %</th>' : ''}${C.kdv ? '<th style="width:70px">KDV %</th>' : ''}<th style="width:130px" class="sag">Tutar${C.kdv ? ' (KDV hariç)' : ''}</th><th style="width:30px"></th>
  </tr></thead><tbody></tbody></table></div>
  <div style="margin-top:6px"><button type="button" class="dugme kucuk" data-satir-ekle>＋ Satır Ekle</button> <span class="soluk" style="font-size:12px">Malzeme hücresine tıklayınca liste açılır. Fiyatlar KDV hariç yazılır.</span></div>
  <div class="toplamlar"><table></table></div>`;

  const p = pencere({
    baslik: `${T.ad}${yeni ? ' – Yeni' : ` – ${r.no}`}`,
    genis: true,
    icerik: ust,
    solBilgi: cesit === 'fatura' ? 'Bu bir eğitim belgesidir, resmi e-Fatura değildir.' : '',
    ekDugmeler: cesit === 'fatura' && !yeni ? [{ ad: '🖨 Yazdır', fn: () => faturaYazdir(r) }] : [],
    kaydet: (p) => kaydet(p),
  });
  const g = p.govde;
  const tbody = $('tbody', g);

  const toplamCiz = () => {
    const dolu = satirlar.filter((s) => s.malzemeId);
    const t = belgeToplam({ satirlar: dolu });
    $('.toplamlar table', g).innerHTML = C.kdv
      ? `<tr><td>Ara Toplam</td><td class="sag">${TL(t.brut)}</td></tr>
         ${C.iskonto ? `<tr><td>İskonto</td><td class="sag">${t.isk ? '−' + TL(t.isk) : TL(0)}</td></tr>` : ''}
         <tr><td>KDV Matrahı</td><td class="sag">${TL(t.matrah)}</td></tr>
         ${Object.entries(t.kdvler).filter(([, x]) => x).map(([o, x]) => `<tr><td>KDV %${o}</td><td class="sag">${TL(x)}</td></tr>`).join('') || `<tr><td>KDV</td><td class="sag">${TL(0)}</td></tr>`}
         <tr class="genel"><td>GENEL TOPLAM</td><td class="sag">${TL(t.genel)} ₺</td></tr>`
      : `<tr class="genel"><td>Toplam Tutar</td><td class="sag">${TL(t.matrah)} ₺</td></tr>`;
  };
  const satirCiz = () => {
    tbody.innerHTML = satirlar.map((s, i) => {
      const m = bul('malzemeler', s.malzemeId);
      return `<tr data-i="${i}">
        <td class="orta soluk">${i + 1}</td>
        <td><div class="malzeme-sec" data-mal="${i}" tabindex="0">${m ? `<b>${esc(m.kod)}</b> ${esc(m.ad)}` : '<span class="soluk">Malzeme seçin…</span>'}</div></td>
        <td class="soluk">${m ? esc(m.birim) : ''}</td>
        <td><input data-k="miktar" value="${s.malzemeId ? sayiYaz(s.miktar) : ''}" inputmode="decimal"></td>
        <td><input data-k="fiyat" value="${s.malzemeId ? TL(s.fiyat) : ''}" inputmode="decimal"></td>
        ${C.iskonto ? `<td><input data-k="isk" value="${s.malzemeId && s.isk ? sayiYaz(s.isk) : ''}" inputmode="decimal"></td>` : ''}
        ${C.kdv ? `<td><select data-k="kdv">${KDV_ORANLARI.map((o) => `<option ${o === Number(s.kdv) ? 'selected' : ''}>${o}</option>`).join('')}</select></td>` : ''}
        <td class="hesap" data-tutar="${i}">${s.malzemeId ? TL(satirHesap(s, C.iskonto).matrah) : ''}</td>
        <td>${s.malzemeId ? `<button type="button" class="satir-sil" data-sil="${i}" title="Satırı sil">✕</button>` : ''}</td>
      </tr>`;
    }).join('');
    toplamCiz();
  };
  const malzemeAc = (i) => malzemeSec((m) => {
    const s = satirlar[i];
    s.malzemeId = m.id;
    s.fiyat = m[fiyatTuru] || 0;
    s.kdv = m.kdv ?? 20;
    if (!s.miktar) s.miktar = 1;
    if (i === satirlar.length - 1) satirlar.push(bosSatir());
    satirCiz();
    const mkt = $(`tr[data-i="${i}"] input[data-k="miktar"]`, tbody);
    mkt?.focus();
    mkt?.select();
  });
  tbody.addEventListener('click', (e) => {
    const mal = e.target.closest('[data-mal]');
    if (mal) return malzemeAc(+mal.dataset.mal);
    const sil = e.target.closest('[data-sil]');
    if (sil) { satirlar.splice(+sil.dataset.sil, 1); if (!satirlar.length || satirlar[satirlar.length - 1].malzemeId) satirlar.push(bosSatir()); satirCiz(); }
  });
  // Klavye: Enter = sonraki hücre (satır sonunda alt satır), ↑ ↓ = aynı sütunda üst/alt satır,
  // malzeme hücresinde Enter/F4 = malzeme listesi, Delete = boş olmayan satırı sil.
  const hucreler = (tr) => $$('[data-mal], input[data-k], select[data-k]', tr);
  const hucreyeGit = (satir, sutun) => {
    const tr = $(`tr[data-i="${satir}"]`, tbody);
    if (!tr) return false;
    const l = hucreler(tr);
    const x = l[Math.min(sutun, l.length - 1)];
    x.focus();
    x.select?.();
    return true;
  };
  tbody.addEventListener('keydown', (e) => {
    const tr = e.target.closest('tr[data-i]');
    if (!tr) return;
    const satir = +tr.dataset.i;
    const sutun = hucreler(tr).indexOf(e.target);
    if (sutun < 0) return;
    const mal = e.target.matches('[data-mal]');
    if (mal && (e.key === 'Enter' || e.key === ' ' || e.key === 'F4')) {
      e.preventDefault();
      if (e.key === 'Enter' && satirlar[satir].malzemeId) hucreyeGit(satir, 1);
      else malzemeAc(satir);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (sutun + 1 < hucreler(tr).length) hucreyeGit(satir, sutun + 1);
      else if (!hucreyeGit(satir + 1, 0)) $('[data-kaydet]', p.el)?.focus();
      return;
    }
    if (e.target.tagName === 'SELECT' && !e.altKey) return; // açılır kutuda oklar değeri değiştirir
    if (e.key === 'ArrowDown') { e.preventDefault(); hucreyeGit(satir + 1, sutun); }
    if (e.key === 'ArrowUp') { e.preventDefault(); hucreyeGit(satir - 1, sutun); }
    if (mal && e.key === 'Delete' && satirlar[satir].malzemeId) { e.preventDefault(); $(`[data-sil="${satir}"]`, tbody)?.click(); hucreyeGit(Math.min(satir, satirlar.length - 1), 0); }
  });
  const satirDegis = (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    const i = +e.target.closest('tr').dataset.i;
    const s = satirlar[i];
    s[k] = k === 'kdv' ? +e.target.value : sayiCoz(e.target.value, k === 'fiyat');
    $(`[data-tutar="${i}"]`, tbody).textContent = s.malzemeId ? TL(satirHesap(s, C.iskonto).matrah) : '';
    toplamCiz();
  };
  tbody.addEventListener('input', satirDegis);
  tbody.addEventListener('change', satirDegis);
  tbody.addEventListener('focusout', (e) => {
    const k = e.target.dataset?.k;
    if (!k || k === 'kdv') return;
    const s = satirlar[+e.target.closest('tr').dataset.i];
    if (s.malzemeId) e.target.value = k === 'fiyat' ? TL(s[k]) : s[k] ? sayiYaz(s[k]) : '';
  });
  $('[data-satir-ekle]', g).addEventListener('click', () => {
    const bos = satirlar.findIndex((s) => !s.malzemeId);
    malzemeAc(bos >= 0 ? bos : (satirlar.push(bosSatir()), satirlar.length - 1));
  });

  const vadeGuncelle = () => {
    if (cesit !== 'fatura' || vadeElle) return;
    const c = bul('cariler', deger(g, 'cariId'));
    $('[name="vade"]', g).value = gunEkle(deger(g, 'tarih'), c?.vadeGun || 0);
  };
  if (cesit === 'fatura') {
    $('[name="vade"]', g).addEventListener('input', () => (vadeElle = true));
    $('[name="tarih"]', g).addEventListener('change', vadeGuncelle);
  }
  if (C.cari) secimBagla(g, 'cariId', (sonuc) => cariSec(sonuc, T.yon === 'alis' ? 'Satıcı' : 'Alıcı'), vadeGuncelle);
  satirCiz();
  if (yeni && C.cari && !r.cariId) setTimeout(() => $('[data-secim="cariId"]', g)?.focus(), 30);

  function kaydet(p) {
    const v = { no: deger(g, 'no').trim(), tarih: deger(g, 'tarih'), aciklama: deger(g, 'aciklama').trim() };
    if (cesit !== 'malzeme') v.belgeNo = deger(g, 'belgeNo').trim();
    if (cesit === 'fatura') v.vade = deger(g, 'vade') || v.tarih;
    if (C.cari) v.cariId = deger(g, 'cariId');
    if (!v.no) return 'Fiş numarası boş olamaz.';
    if (V[C.liste].some((x) => x.no === v.no && x.id !== r.id)) return `${v.no} numaralı fiş zaten var.`;
    if (!v.tarih) return 'Tarih girin.';
    if (C.cari && !v.cariId) return 'Cari hesap seçin.';
    if (cesit === 'fatura' && v.vade < v.tarih) return 'Vade tarihi fatura tarihinden önce olamaz.';
    const dolu = satirlar.filter((s) => s.malzemeId).map((s) => ({ malzemeId: s.malzemeId, miktar: Number(s.miktar) || 0, fiyat: yuvarla(s.fiyat), kdv: C.kdv ? Number(s.kdv) : 0, isk: C.iskonto ? Number(s.isk) || 0 : 0 }));
    if (!dolu.length) return 'En az bir satır girin.';
    if (dolu.some((s) => s.miktar <= 0)) return 'Miktar sıfırdan büyük olmalıdır.';
    if (dolu.some((s) => s.isk < 0 || s.isk > 100)) return 'İskonto oranı 0 ile 100 arasında olmalıdır.';
    // stok eksiye düşüyor mu?
    if (T.stok < 0 && !r.irsaliyeId) {
      const st = stokMevcutlari(r.id);
      const ihtiyac = {};
      for (const s of dolu) ihtiyac[s.malzemeId] = (ihtiyac[s.malzemeId] || 0) + s.miktar;
      const eksik = Object.entries(ihtiyac).filter(([id, mkt]) => bul('malzemeler', id).tur !== 'Hizmet' && (st[id]?.mevcut || 0) - mkt < 0).map(([id, mkt]) => `• ${malzemeAdi(id)}: mevcut ${sayiYaz(st[id]?.mevcut || 0)}, çıkış ${sayiYaz(mkt)}`);
      if (eksik.length && !onayla(`Dikkat! Şu malzemelerin stoğu eksiye düşecek:\n\n${eksik.join('\n')}\n\nYine de kaydedilsin mi?`)) return false;
    }
    v.satirlar = dolu;
    let k;
    if (yeni) { k = { id: yeniId(), tur, ...(r.irsaliyeId ? { irsaliyeId: r.irsaliyeId } : {}), ...v }; V[C.liste].push(k); } else { Object.assign(r, v); k = r; }
    kayittanSonra?.(k);
    degisti(`${T.kisa} kaydedildi.`);
    return true;
  }
}

function irsaliyeFaturala(i) {
  if (i.faturaId && bul('faturalar', i.faturaId)) return alert('Bu irsaliye zaten faturalandı.');
  const ft = IRSALIYE_TUR[i.tur].fatura;
  const c = bul('cariler', i.cariId);
  const taslak = { tarih: bugun(), vade: gunEkle(bugun(), c?.vadeGun || 0), cariId: i.cariId, irsaliyeId: i.id, aciklama: `${i.no} irsaliyesinin faturası`, satirlar: i.satirlar.map((s) => ({ ...s, isk: 0 })) };
  satirliForm('fatura', ft, taslak, (f) => { i.faturaId = f.id; });
}
function belgeSil(liste, r, ad) {
  if (liste === 'irsaliyeler' && r.faturaId && bul('faturalar', r.faturaId)) return alert('Bu irsaliye faturalanmış. Önce faturayı silin.');
  if (!onayla(`${ad} ${r.no} silinsin mi?\nBu işlem geri alınamaz; ekstre, stok ve bakiyeler yeniden hesaplanır.`)) return;
  if (liste === 'faturalar' && r.irsaliyeId) { const i = bul('irsaliyeler', r.irsaliyeId); if (i) delete i.faturaId; }
  V[liste] = V[liste].filter((x) => x.id !== r.id);
  degisti(`${ad} silindi.`);
}

/* ---------------- tutarlı fişler: kasa, banka, cari ---------------- */
function bakiyeNotu(cariId) {
  if (!cariId) return '';
  const b = cariBakiyeleri()[cariId]?.bakiye || 0;
  return `Cari bakiyesi: <b>${bakiyeYaz(b)}</b> ${b > 0 ? '– bize borçlu' : b < 0 ? '– bizim borcumuz' : ''}`;
}
function tutarliForm(tip, tur, kayit) {
  const ayar = {
    kasa: { liste: 'kasaFisleri', turler: KASA_TUR },
    banka: { liste: 'bankaFisleri', turler: BANKA_TUR },
    cari: { liste: 'cariFisleri', turler: CARI_FIS_TUR },
  }[tip];
  const T = ayar.turler[tur];
  const yeni = !kayit?.id;
  const r = kayit || {};
  const cariGerek = tip === 'cari' || !!T.cari;
  const bankaGerek = tip === 'banka' || !!T.banka;
  const kasaGerek = tip === 'kasa';
  if (kasaGerek && !V.kasalar.length) return alert('Önce bir kasa kartı açın (Finans → Kasa Kartları).');
  if (bankaGerek && !V.bankalar.length) return alert('Önce bir banka hesabı açın (Finans → Banka Hesapları).');
  const aciklamaIpucu = {
    TAHSILAT: 'Müşteriden elden para aldınız: kasa artar, müşterinin borcu azalır.',
    ODEME: 'Tedarikçiye elden para verdiniz: kasa azalır, bizim borcumuz azalır.',
    MASRAF: 'Kira, elektrik, yemek gibi giderler. Cari hesaba işlenmez.',
    BANKAYA: 'Kasadaki parayı bankaya yatırdınız. Kasa azalır, banka artar. Gelir ya da gider değildir.',
    BANKADAN: 'Bankadan para çekip kasaya koydunuz. Banka azalır, kasa artar.',
    GELEN: 'Müşteri havale/EFT gönderdi: banka artar, müşterinin borcu azalır.',
    GIDEN: 'Tedarikçiye havale/EFT gönderdiniz: banka azalır, borcumuz azalır.',
    POS: 'Müşteri kredi kartıyla ödedi; para POS üzerinden bankaya geçer.',
    ACILIS_B: 'Önceki dönemden kalan, carinin bize olan borcu.',
    ACILIS_A: 'Önceki dönemden kalan, bizim cariye olan borcumuz.',
    BORC: 'Faturasız bir sebeple cariyi borçlandırmak için (ör. vade farkı, masraf yansıtma).',
    ALACAK: 'Faturasız bir sebeple cariyi alacaklandırmak için (ör. fiyat farkı, indirim).',
  }[tur];
  const p = pencere({
    baslik: `${T.ad}${yeni ? ' – Yeni' : ` – ${r.no}`}`,
    solBilgi: `<span data-bakiye>${bakiyeNotu(r.cariId)}</span>`,
    icerik: `${aciklamaIpucu ? `<div class="ipucu">${aciklamaIpucu}</div>` : ''}<div class="izgara">
      ${alan('Fiş No', giris('no', r.no || sonrakiNo(V[ayar.liste], T.onek)))}
      ${alan('Tarih', giris('tarih', r.tarih || bugun(), 'type="date"'))}
      ${kasaGerek ? alan('Kasa *', secenek('kasaId', V.kasalar.map((k) => [k.id, `${k.kod} · ${k.ad}`]), r.kasaId)) : ''}
      ${bankaGerek ? alan('Banka Hesabı *', secenek('bankaId', V.bankalar.map((b) => [b.id, `${b.kod} · ${b.ad}`]), r.bankaId)) : ''}
      ${tur === 'MASRAF' && tip === 'kasa' ? alan('Masraf Türü', secenek('masrafTuru', MASRAF_TURLERI, r.masrafTuru)) : ''}
      ${cariGerek ? secimKutusu('cariId', 'Cari Hesap *', r.cariId, cariKodAd(r.cariId), true) : ''}
      ${alan('Tutar (₺) *', giris('tutar', r.tutar ? TL(r.tutar) : '', 'inputmode="decimal"'))}
      ${alan('Açıklama', giris('aciklama', r.aciklama), true)}
    </div>`,
    kaydet: (p) => {
      const g = p.govde;
      const v = { no: deger(g, 'no').trim(), tarih: deger(g, 'tarih'), tutar: yuvarla(sayiCoz(deger(g, 'tutar'), true)), aciklama: deger(g, 'aciklama').trim() };
      if (kasaGerek) v.kasaId = deger(g, 'kasaId');
      if (bankaGerek) v.bankaId = deger(g, 'bankaId');
      if (cariGerek) v.cariId = deger(g, 'cariId');
      if (tur === 'MASRAF' && tip === 'kasa') v.masrafTuru = deger(g, 'masrafTuru');
      if (!v.no) return 'Fiş numarası boş olamaz.';
      if (V[ayar.liste].some((x) => x.no === v.no && x.id !== r.id)) return `${v.no} numaralı fiş zaten var.`;
      if (!v.tarih) return 'Tarih girin.';
      if (cariGerek && !v.cariId) return 'Cari hesap seçin.';
      if (!(v.tutar > 0)) return 'Tutar sıfırdan büyük olmalıdır.';
      if (kasaGerek && T.kasa < 0) {
        const bak = hesapBakiyeleri(kasaHareketleri().filter((x) => x.kaynak.id !== r.id), V.kasalar)[v.kasaId] || 0;
        if (bak - v.tutar < 0 && !onayla(`Kasada ${TL(bak)} ₺ var. Bu fişle kasa eksiye düşer (${TL(bak - v.tutar)} ₺).\nKasa gerçekte eksiye düşemez; tarih ya da tutar yanlış olabilir.\n\nYine de kaydedilsin mi?`)) return false;
      }
      if (yeni) V[ayar.liste].push({ id: yeniId(), tur, ...v }); else Object.assign(r, v);
      degisti(`${T.kisa} kaydedildi.`);
      return true;
    },
  });
  if (cariGerek) secimBagla(p.govde, 'cariId', (s) => cariSec(s, T.cari === 'B' && tip !== 'cari' ? 'Satıcı' : T.cari === 'A' && tip !== 'cari' ? 'Alıcı' : null), (c) => { $('[data-bakiye]', p.el).innerHTML = bakiyeNotu(c.id); });
}

/* ---------------- çek / senet ---------------- */
function cekFormu(c) {
  const yeni = !c;
  const r = c || { tur: 'Çek' };
  if (!yeni && r.islemler?.length) return alert(`Bu ${r.tur.toLowerCase()} için işlem yapılmış (${cekDurum(r)}). Değiştirmek için önce "İşlemi Geri Al" deyin.`);
  const p = pencere({
    baslik: yeni ? 'Müşteri Çek / Senet Girişi' : `Çek / Senet – ${r.no}`,
    icerik: `<div class="ipucu">Müşteriden ödeme olarak çek ya da senet aldınız. Müşterinin borcu azalır, kâğıt portföye girer. Vadesinde bankaya ya da kasaya tahsil edilir veya bir tedarikçiye ciro edilir.</div>
    <div class="izgara">
      ${alan('Tür', secenek('tur', ['Çek', 'Senet'], r.tur))}
      ${alan('Portföy No', giris('no', r.no || sonrakiNo(V.cekler, 'ÇK')))}
      ${alan('Seri No / Senet No', giris('seriNo', r.seriNo))}
      ${alan('Giriş Tarihi', giris('tarih', r.tarih || bugun(), 'type="date"'))}
      ${alan('Vade Tarihi *', giris('vade', r.vade || '', 'type="date"'))}
      ${alan('Tutar (₺) *', giris('tutar', r.tutar ? TL(r.tutar) : '', 'inputmode="decimal"'))}
      ${secimKutusu('cariId', 'Çeki Veren Cari *', r.cariId, cariKodAd(r.cariId), true)}
      ${alan('Asıl Borçlu (Keşideci)', giris('borclu', r.borclu))}
      ${alan('Çekin Bankası', giris('bankaAdi', r.bankaAdi))}
      ${alan('Açıklama', giris('aciklama', r.aciklama), true)}
    </div>`,
    kaydet: (p) => {
      const g = p.govde;
      const v = { tur: deger(g, 'tur'), no: deger(g, 'no').trim(), seriNo: deger(g, 'seriNo').trim(), tarih: deger(g, 'tarih'), vade: deger(g, 'vade'), tutar: yuvarla(sayiCoz(deger(g, 'tutar'), true)), cariId: deger(g, 'cariId'), borclu: deger(g, 'borclu').trim(), bankaAdi: deger(g, 'bankaAdi').trim(), aciklama: deger(g, 'aciklama').trim() };
      if (!v.no) return 'Portföy numarası boş olamaz.';
      if (V.cekler.some((x) => x.no === v.no && x.id !== r.id)) return 'Bu portföy numarası zaten var.';
      if (!v.vade) return 'Vade tarihi girin.';
      if (v.vade < v.tarih) return 'Vade, giriş tarihinden önce olamaz.';
      if (!(v.tutar > 0)) return 'Tutar sıfırdan büyük olmalıdır.';
      if (!v.cariId) return 'Çeki veren cariyi seçin.';
      if (yeni) V.cekler.push({ id: yeniId(), islemler: [], ...v }); else Object.assign(r, v);
      degisti(`${v.tur} girişi kaydedildi.`);
      return true;
    },
  });
  secimBagla(p.govde, 'cariId', (s) => cariSec(s, 'Alıcı'), (cari) => { const b = $('[name="borclu"]', p.govde); if (!b.value) b.value = cari.unvan; });
}
function cekIslem(c, tip) {
  if (cekDurum(c) !== 'Portföyde') return alert(`Bu kâğıt portföyde değil (${cekDurum(c)}).`);
  const T = CEK_ISLEM[tip];
  const p = pencere({
    baslik: `${c.tur} ${c.no} – ${T.ad}`,
    solBilgi: `Tutar: <b>${TL(c.tutar)} ₺</b> · Vade: ${tarihYaz(c.vade)}`,
    icerik: `<div class="ipucu">${{
      CIRO: 'Müşteriden aldığınız çeki, borcunuza karşılık bir tedarikçiye veriyorsunuz. Tedarikçiye olan borcunuz azalır.',
      TAHSIL_KASA: 'Çekin parası nakit olarak kasaya girdi.',
      TAHSIL_BANKA: 'Çekin parası banka hesabınıza geçti.',
      KARSILIKSIZ: 'Çekin karşılığı çıkmadı. Müşterinin borcu yeniden yazılır, tahsilat için müşteriyle görüşülür.',
    }[tip]}</div><div class="izgara">
      ${alan('İşlem Tarihi', giris('tarih', bugun(), 'type="date"'))}
      ${tip === 'CIRO' ? secimKutusu('cariId', 'Ciro Edilen Cari (Tedarikçi) *', '', '', true) : ''}
      ${tip === 'TAHSIL_KASA' ? alan('Kasa', secenek('kasaId', V.kasalar.map((k) => [k.id, `${k.kod} · ${k.ad}`]))) : ''}
      ${tip === 'TAHSIL_BANKA' ? alan('Banka Hesabı', secenek('bankaId', V.bankalar.map((b) => [b.id, `${b.kod} · ${b.ad}`]))) : ''}
    </div>`,
    kaydetAd: 'İşlemi Kaydet',
    kaydet: (p) => {
      const g = p.govde;
      const i = { id: yeniId(), tip, tarih: deger(g, 'tarih') };
      if (!i.tarih) return 'Tarih girin.';
      if (i.tarih < c.tarih) return 'İşlem tarihi, çekin giriş tarihinden önce olamaz.';
      if (tip === 'CIRO') { i.cariId = deger(g, 'cariId'); if (!i.cariId) return 'Ciro edilecek cariyi seçin.'; if (i.cariId === c.cariId) return 'Çek, aldığınız cariye ciro edilemez. İade için "İşlemi Geri Al" ya da çeki silin.'; }
      if (tip === 'TAHSIL_KASA') { i.kasaId = deger(g, 'kasaId'); if (!i.kasaId) return 'Önce bir kasa kartı açın.'; }
      if (tip === 'TAHSIL_BANKA') { i.bankaId = deger(g, 'bankaId'); if (!i.bankaId) return 'Önce bir banka hesabı açın.'; }
      (c.islemler ||= []).push(i);
      degisti(`${c.tur}: ${T.durum}.`);
      return true;
    },
  });
  if (tip === 'CIRO') secimBagla(p.govde, 'cariId', (s) => cariSec(s, 'Satıcı'));
}
function cekGeriAl(c) {
  if (!c.islemler?.length) return;
  const son = c.islemler[c.islemler.length - 1];
  if (!onayla(`Son işlem geri alınsın mı?\n${CEK_ISLEM[son.tip].ad} – ${tarihYaz(son.tarih)}`)) return;
  c.islemler.pop();
  degisti('İşlem geri alındı.');
}

/* ---------------- kaydı açma (ekstreden fişe gitme) ---------------- */
function kaydiAc(k) {
  const r = bul(k.liste, k.id);
  if (!r) return;
  if (k.liste === 'faturalar') return satirliForm('fatura', r.tur, r);
  if (k.liste === 'irsaliyeler') return satirliForm('irsaliye', r.tur, r);
  if (k.liste === 'malzemeFisleri') return satirliForm('malzeme', r.tur, r);
  if (k.liste === 'kasaFisleri') return tutarliForm('kasa', r.tur, r);
  if (k.liste === 'bankaFisleri') return tutarliForm('banka', r.tur, r);
  if (k.liste === 'cariFisleri') return tutarliForm('cari', r.tur, r);
  if (k.liste === 'cekler') { sayfaAc('cekler'); durum('cekler').secili = r.id; ciz(); }
}

/* ---------------- fatura yazdırma ---------------- */
function faturaYazdir(f) {
  const T = FATURA_TUR[f.tur];
  const c = bul('cariler', f.cariId) || {};
  const t = belgeToplam(f);
  const F = V.firma;
  const satirlar = f.satirlar.map((s, i) => {
    const m = bul('malzemeler', s.malzemeId) || {};
    const hs = satirHesap(s);
    return `<tr><td>${i + 1}</td><td>${esc(m.kod)}</td><td>${esc(m.ad)}</td><td class="s">${sayiYaz(s.miktar)} ${esc(m.birim)}</td><td class="s">${TL(s.fiyat)}</td><td class="s">${s.isk ? '%' + sayiYaz(s.isk) : ''}</td><td class="s">%${s.kdv}</td><td class="s">${TL(hs.matrah)}</td></tr>`;
  }).join('');
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(f.no)}</title><style>
    body{font-family:Segoe UI,Arial,sans-serif;font-size:12px;color:#111;margin:28px}
    .ust{display:flex;justify-content:space-between;gap:20px}.kutu{border:1px solid #999;padding:8px 10px;min-width:240px}
    h1{font-size:22px;margin:0 0 6px;letter-spacing:2px}table{border-collapse:collapse;width:100%;margin-top:16px}
    th,td{border:1px solid #999;padding:5px 6px;text-align:left}th{background:#eee}.s{text-align:right}
    .top{width:300px;margin-left:auto;margin-top:10px}.top td{border:0;border-bottom:1px solid #ddd}.g td{font-weight:700;font-size:14px;border-bottom:2px solid #111}
    .not{margin-top:30px;font-size:11px;color:#555;border-top:1px dashed #999;padding-top:8px}
  </style></head><body>
    <div class="ust"><div><b style="font-size:15px">${esc(F.ad)}</b><br>${esc(F.adres)} ${esc(F.il)}<br>Tel: ${esc(F.tel)}<br>${esc(F.vergiDairesi)} V.D. · VKN: ${esc(F.vergiNo)}</div>
    <div style="text-align:right"><h1>FATURA</h1>${esc(T.ad)}<br>Fatura No: <b>${esc(f.belgeNo || f.no)}</b><br>Tarih: ${tarihYaz(f.tarih)}<br>Vade: ${tarihYaz(f.vade)}</div></div>
    <div class="kutu" style="margin-top:18px"><b>SAYIN</b><br>${esc(c.unvan)}<br>${esc([c.adres, c.ilce, c.il].filter(Boolean).join(' '))}<br>${c.vergiNo ? `${esc(c.vergiDairesi)} V.D. · ${esc(c.vergiNo)}` : ''}</div>
    <table><thead><tr><th>#</th><th>Kod</th><th>Açıklama</th><th class="s">Miktar</th><th class="s">Birim Fiyat</th><th class="s">İsk.</th><th class="s">KDV</th><th class="s">Tutar</th></tr></thead><tbody>${satirlar}</tbody></table>
    <table class="top"><tr><td>Ara Toplam</td><td class="s">${TL(t.brut)}</td></tr>${t.isk ? `<tr><td>İskonto</td><td class="s">−${TL(t.isk)}</td></tr>` : ''}<tr><td>KDV Matrahı</td><td class="s">${TL(t.matrah)}</td></tr>
    ${Object.entries(t.kdvler).filter(([, x]) => x).map(([o, x]) => `<tr><td>KDV %${o}</td><td class="s">${TL(x)}</td></tr>`).join('')}<tr class="g"><td>GENEL TOPLAM</td><td class="s">${TL(t.genel)} ₺</td></tr></table>
    ${f.aciklama ? `<p>Not: ${esc(f.aciklama)}</p>` : ''}
    <div class="not">Bu belge "Pratik Ön Muhasebe" eğitim programında alıştırma amacıyla hazırlanmıştır. Resmi fatura / e-Fatura değildir.</div>
  </body></html>`;
  const ifr = document.createElement('iframe');
  ifr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.append(ifr);
  ifr.contentDocument.open();
  ifr.contentDocument.write(html);
  ifr.contentDocument.close();
  setTimeout(() => { ifr.contentWindow.focus(); ifr.contentWindow.print(); setTimeout(() => ifr.remove(), 1000); }, 200);
}

/* ---------------- klavye ---------------- */
document.addEventListener('keydown', (e) => {
  const ustPencere = PENCERELER[PENCERELER.length - 1];
  if (ustPencere) {
    if (e.key === 'Escape') { e.preventDefault(); ustPencere.kapat(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); ustPencere.kaydet(); }
    return;
  }
  if ($('.sag-menu') && e.key === 'Escape') return $('.sag-menu').remove();
  // Alt + M: sol menüye geç · Alt + ← / → : sekmeler arasında geç
  if (e.altKey && e.key.toLowerCase() === 'm') { e.preventDefault(); return menuyeOdaklan(); }
  if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !document.activeElement?.closest('.yan')) {
    e.preventDefault();
    const i = acikSekmeler.indexOf(aktifSekme);
    aktifSekme = acikSekmeler[(i + (e.key === 'ArrowRight' ? 1 : -1) + acikSekmeler.length) % acikSekmeler.length];
    return ciz();
  }
  const odak = document.activeElement;
  const yaziyor = ['INPUT', 'SELECT', 'TEXTAREA'].includes(odak?.tagName);
  if (!aktifListe || yaziyor || odak?.closest('.yan, .acilir-liste, .sag-menu, .filtre')) return;
  if (odak?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return; // düğmenin kendi işi
  if (e.key === 'Insert') { e.preventDefault(); aktifListe.ekle?.(); }
  else if (e.key === 'Enter') { e.preventDefault(); aktifListe.degistir?.(); }
  else if (e.key === 'Delete') { e.preventDefault(); aktifListe.sil?.(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); aktifListe.kaydir(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); aktifListe.kaydir(-1); }
  else if (e.key === 'PageDown') { e.preventDefault(); aktifListe.kaydir(15); }
  else if (e.key === 'PageUp') { e.preventDefault(); aktifListe.kaydir(-15); }
  else if (e.key === 'Home') { e.preventDefault(); aktifListe.uc?.(false); }
  else if (e.key === 'End') { e.preventDefault(); aktifListe.uc?.(true); }
  else if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); aktifListe.menu?.(); }
  else if (e.key === 'F3' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f')) { if (aktifListe.ara) { e.preventDefault(); aktifListe.ara(); } }
});

/* ---------------- sol menüde ok tuşlarıyla gezinme ---------------- */
function menuyeOdaklan() {
  const yan = $('#yan');
  document.body.classList.add('menu-acik');
  ($('a.secili', yan)?.closest('.modul.acik') ? $('a.secili', yan) : $('.modul-baslik', yan))?.focus();
}
document.addEventListener('keydown', (e) => {
  const yan = $('#yan');
  if (!yan.contains(document.activeElement) || PENCERELER.length) return;
  const ogeler = $$('.modul-baslik, a[data-sayfa]', yan).filter((x) => x.offsetParent !== null && (x.matches('.modul-baslik') || x.closest('.modul').classList.contains('acik')));
  const i = ogeler.indexOf(document.activeElement);
  const o = ogeler[i];
  const baslik = o?.matches('.modul-baslik');
  let islendi = true;
  if (e.key === 'ArrowDown') ogeler[Math.min(ogeler.length - 1, i + 1)]?.focus();
  else if (e.key === 'ArrowUp') ogeler[Math.max(0, i - 1)]?.focus();
  else if (e.key === 'Home') ogeler[0]?.focus();
  else if (e.key === 'End') ogeler[ogeler.length - 1]?.focus();
  else if (e.key === 'ArrowRight' && baslik) { const m = o.parentElement; if (!m.classList.contains('acik')) { m.classList.add('acik'); acikModuller.add(m.dataset.modul); } else $('a[data-sayfa]', m)?.focus(); }
  else if (e.key === 'ArrowLeft') { const m = o.closest('.modul'); if (baslik && m.classList.contains('acik')) { m.classList.remove('acik'); acikModuller.delete(m.dataset.modul); } else $('.modul-baslik', m).focus(); }
  else if (e.key === 'Enter' || e.key === ' ') { o?.click(); if (!baslik) document.activeElement?.blur(); }
  else if (e.key === 'Escape') { document.activeElement.blur(); document.body.classList.remove('menu-acik'); }
  else islendi = false;
  if (islendi) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
