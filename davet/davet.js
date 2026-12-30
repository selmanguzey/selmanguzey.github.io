// Tarif Defterim aile defteri davet sayfası.
// Bu sayfa yalnızca davet bağlantısını uygulamaya yönlendirir. Defterin adını, üyelerini ya da içeriğini göstermez,
// sunucuya hiçbir istek göndermez, çerez ya da izleme kullanmaz. Katılma kararı uygulamada verilir.
(function () {
  'use strict';

  var APP_PACKAGE = 'com.tarifdefterim.app';

  function el(id) { return document.getElementById(id); }

  function durum(mesaj, hata) {
    var kutu = el('durum');
    kutu.hidden = false;
    kutu.textContent = mesaj;
    kutu.className = hata ? 'hata' : '';
  }

  // Uygulamadaki InviteLinks.codeFrom ile aynı kural: tam bir tane k değeri ve 32 onaltılık hane.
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

  var kod = kodAl();
  if (!kod) {
    durum('Bu davet bağlantısı geçersiz görünüyor. Daveti gönderen kişiden yeniden isteyin.', true);
    return;
  }

  el('durum').hidden = true;
  el('davet').hidden = false;

  var android = /Android/i.test(navigator.userAgent || '');
  if (android) {
    var adres = 'https://selmanguzey.github.io/davet/?k=' + kod;
    // Uygulama kuruluysa açılır; değilse tarayıcı bu sayfada kalır.
    el('ac').href = 'intent://selmanguzey.github.io/davet/?k=' + kod +
      '#Intent;scheme=https;package=' + APP_PACKAGE +
      ';S.browser_fallback_url=' + encodeURIComponent(adres) + ';end';
    el('ac-satiri').hidden = false;
  } else {
    el('telefon-notu').hidden = false;
  }
})();
