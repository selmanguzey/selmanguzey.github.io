// Tarif Defterim paylaşım sayfası.
// Bağlantıdaki gizli kodla tarifi sunucudan okur ve gösterir. Hesap, çerez, izleme ya da dış kaynak yoktur.
// Sunucudan gelen her yazı güvenilmez sayılır: yalnızca textContent ile yazılır (HTML olarak yorumlanmaz).
(function () {
  'use strict';

  var SUPABASE_URL = 'https://nmfzydortxdfwvcxnckn.supabase.co';
  // Yayınlanabilir anahtar herkese açıktır (uygulamanın içinde de bulunur). Gizli anahtar buraya hiçbir zaman konmaz.
  var PUBLISHABLE_KEY = 'sb_publishable_sy2AWjl0fEANHDAH9nWpjg_HgO3oLBr';
  var APP_PACKAGE = 'com.tarifdefterim.app';

  var BIRIMLER = {
    PIECE: 'adet', GRAM: 'g', KILOGRAM: 'kg', MILLILITER: 'ml', LITER: 'lt',
    WATER_GLASS: 'su bardağı', TEA_GLASS: 'çay bardağı', TABLESPOON: 'yemek kaşığı',
    DESSERT_SPOON: 'tatlı kaşığı', TEASPOON: 'çay kaşığı', PINCH: 'tutam', CLOVE: 'diş',
    BUNCH: 'demet', PACK: 'paket', TO_TASTE: 'isteğe göre'
  };
  var ZORLUK = { EASY: 'Kolay', MEDIUM: 'Orta', HARD: 'Zor' };
  var KATEGORILER = {
    'corbalar': 'Çorbalar', 'ana-yemekler': 'Ana Yemekler', 'zeytinyaglilar': 'Zeytinyağlılar',
    'hamur-isleri': 'Hamur İşleri', 'tatlilar': 'Tatlılar', 'kekler': 'Kekler',
    'kurabiyeler': 'Kurabiyeler', 'borekler': 'Börekler', 'kahvaltiliklar': 'Kahvaltılıklar',
    'salatalar': 'Salatalar', 'mezeler': 'Mezeler', 'icecekler': 'İçecekler',
    'receller': 'Reçeller', 'diger': 'Diğer'
  };

  function el(id) { return document.getElementById(id); }

  function durum(mesaj, hata) {
    var kutu = el('durum');
    kutu.hidden = false;
    kutu.textContent = mesaj;
    kutu.className = hata ? 'hata' : '';
  }

  function kodAl() {
    var degerler = [];
    var parcalar = (location.search || '').replace(/^\?/, '').split('&');
    for (var i = 0; i < parcalar.length; i++) {
      var ayrac = parcalar[i].indexOf('=');
      if (ayrac > 0 && parcalar[i].slice(0, ayrac) === 'k') degerler.push(parcalar[i].slice(ayrac + 1));
    }
    if (degerler.length !== 1) return null;
    var kod = degerler[0].toLowerCase();
    return /^[0-9a-f]{32}$/.test(kod) ? kod : null;
  }

  function sayi(deger) {
    return typeof deger === 'number' && isFinite(deger) ? deger : null;
  }

  function metin(deger, enFazla) {
    return typeof deger === 'string' ? deger.slice(0, enFazla) : '';
  }

  function miktarYaz(miktar) {
    if (miktar === null || miktar < 0) return '';
    var tam = Math.floor(miktar);
    var kesir = miktar - tam;
    if (kesir < 0.005) return String(tam);
    if (kesir > 0.995) return String(tam + 1);
    var simgeler = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
    for (var i = 0; i < simgeler.length; i++) {
      if (Math.abs(simgeler[i][0] - kesir) < 0.01) return (tam === 0 ? '' : String(tam)) + simgeler[i][1];
    }
    return String(Math.round(miktar * 100) / 100).replace('.', ',');
  }

  function goster(ozet) {
    el('baslik').textContent = metin(ozet.title, 200);
    document.title = metin(ozet.title, 200) + ' · Tarif Defterim';

    var bilgiler = [];
    var kisi = sayi(ozet.servings);
    if (kisi !== null && kisi > 0) bilgiler.push(kisi + ' kişilik');
    var hazirlik = sayi(ozet.prep_minutes);
    if (hazirlik !== null && hazirlik > 0) bilgiler.push('Hazırlık ' + hazirlik + ' dk');
    var pisirme = sayi(ozet.cook_minutes);
    if (pisirme !== null && pisirme > 0) bilgiler.push('Pişirme ' + pisirme + ' dk');
    var sicaklik = sayi(ozet.temperature_celsius);
    if (sicaklik !== null && sicaklik > 0) bilgiler.push(sicaklik + ' °C');
    if (ZORLUK[ozet.difficulty]) bilgiler.push(ZORLUK[ozet.difficulty]);
    if (KATEGORILER[ozet.category_id]) bilgiler.push(KATEGORILER[ozet.category_id]);
    el('ozet').textContent = bilgiler.join(' · ');

    var aciklama = metin(ozet.description, 2000);
    el('aciklama').textContent = aciklama;
    el('aciklama').hidden = aciklama === '';

    var malzemeler = Array.isArray(ozet.ingredients) ? ozet.ingredients.slice(0, 200) : [];
    var liste = el('malzemeler');
    var sayac = 0;
    malzemeler.forEach(function (m) {
      if (!m || typeof m !== 'object') return;
      var ad = metin(m.name, 200).trim();
      if (!ad) return;
      var birim = BIRIMLER[m.unit] || '';
      var miktar = miktarYaz(sayi(m.amount));
      var satir = document.createElement('li');
      var onYazi = '';
      if (m.unit === 'TO_TASTE') onYazi = 'isteğe göre';
      else if (miktar) onYazi = miktar + (birim ? ' ' + birim : '');
      if (onYazi) {
        var span = document.createElement('span');
        span.className = 'miktar';
        span.textContent = onYazi;
        satir.appendChild(span);
        satir.appendChild(document.createTextNode(' '));
      }
      satir.appendChild(document.createTextNode(ad));
      liste.appendChild(satir);
      sayac++;
    });
    el('malzeme-baslik').hidden = sayac === 0;

    var adimlar = Array.isArray(ozet.steps) ? ozet.steps.slice(0, 200) : [];
    var adimListesi = el('adimlar');
    var adimSayisi = 0;
    adimlar.forEach(function (a) {
      var yazi = metin(a, 10000).trim();
      if (!yazi) return;
      var satir = document.createElement('li');
      satir.textContent = yazi;
      adimListesi.appendChild(satir);
      adimSayisi++;
    });
    el('adim-baslik').hidden = adimSayisi === 0;

    var kaynak = metin(ozet.source, 500).trim();
    el('kaynak').textContent = kaynak ? 'Kaynak: ' + kaynak : '';
    el('kaynak').hidden = kaynak === '';

    el('durum').hidden = true;
    el('tarif').hidden = false;
  }

  function uygulamaDugmesi(kod) {
    var android = /Android/i.test(navigator.userAgent || '');
    if (!android) return;
    var adres = 'https://selmanguzey.github.io/tarif/?k=' + kod;
    // Uygulama kuruluysa açılır; değilse tarayıcı bu sayfada kalır.
    el('ac').href = 'intent://selmanguzey.github.io/tarif/?k=' + kod +
      '#Intent;scheme=https;package=' + APP_PACKAGE +
      ';S.browser_fallback_url=' + encodeURIComponent(adres) + ';end';
    el('uygulama').hidden = false;
  }

  var kod = kodAl();
  if (!kod) {
    durum('Bu bağlantı geçersiz görünüyor. Bağlantıyı gönderen kişiden yeniden isteyin.', true);
    return;
  }

  fetch(SUPABASE_URL + '/rest/v1/rpc/get_shared_recipe', {
    method: 'POST',
    headers: { 'apikey': PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_token: kod }),
    cache: 'no-store',
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  }).then(function (cevap) {
    if (!cevap.ok) throw new Error('sunucu');
    return cevap.json();
  }).then(function (veri) {
    var ozet = veri && typeof veri === 'object' ? veri.snapshot : null;
    if (!ozet || typeof ozet !== 'object' || ozet.v !== 1 || typeof ozet.title !== 'string' || !ozet.title.trim()) {
      durum('Tarif bulunamadı. Bağlantı kapatılmış ya da hiç var olmamış olabilir.', true);
      return;
    }
    goster(ozet);
    uygulamaDugmesi(kod);
  }).catch(function () {
    durum('Tarif getirilemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.', true);
  });
})();
