// 웹사이트 방문 통계(Google Analytics 4). 측정 ID는 site.json 의 analytics.ga4 → build.py 가 data-ga-id 로 넣어 줌.
// 수집하지 않는 경우:
//  1) kmapt.com 이 아닌 곳(내 컴퓨터 미리보기, 로컬 서버 등)
//  2) 앱 안에서 연 화면(?embed=1) — 앱의 "이용 정보 수집" 설정과 따로 놀지 않도록
//  3) 브라우저의 추적 방지 신호(Global Privacy Control / Do Not Track)가 켜져 있을 때
//  4) 이용자가 사이트 하단의 "방문 통계 수집 거부"를 선택했을 때
(function () {
  var script = document.currentScript;
  var ID = (script && script.getAttribute('data-ga-id')) || '';
  var KEY = 'kmapt_ga_optout';
  var host = location.hostname;
  var isSite = host === 'kmapt.com' || host === 'www.kmapt.com';
  var embedded = new URLSearchParams(location.search).get('embed') === '1';
  var signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  var started = false;
  var memoryOptOut = false; // 저장 공간을 못 쓰는 브라우저에서도 이 화면 동안은 선택이 유지되게

  function stored() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return memoryOptOut; }
  }
  function store(on) {
    memoryOptOut = on;
    try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
  }
  function clearCookies() {
    var root = host.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      ['', host, '.' + root].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function blocked() { return !ID || !isSite || embedded || signal || stored(); }

  function start() {
    if (started || blocked()) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_flags: 'SameSite=Lax;Secure'
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  if (ID) window['ga-disable-' + ID] = blocked();
  start();

  document.addEventListener('DOMContentLoaded', function () {
    var link = document.getElementById('ga-toggle');
    if (!link) return;
    if (signal) {
      link.textContent = '방문 통계: 브라우저 설정에 따라 수집하지 않음';
      link.removeAttribute('href');
      return;
    }
    function label() {
      link.textContent = stored() ? '방문 통계 수집 허용하기 (현재: 거부함)' : '방문 통계 수집 거부';
    }
    label();
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var off = !stored();
      store(off);
      if (ID) window['ga-disable-' + ID] = off || !isSite || embedded;
      if (off) clearCookies(); else start();
      label();
    });
  });
})();
