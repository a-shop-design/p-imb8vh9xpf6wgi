/* 下層ページで足した動き：施工実績の種類でしぼり込み */
(function () {
  var f = document.querySelector('[data-filter]');
  if (!f) return;
  var cards = document.querySelectorAll('.ncards .ncard');
  f.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    [].forEach.call(f.querySelectorAll('button'), function (x) { x.classList.toggle('is-on', x === b); });
    var v = b.getAttribute('data-f');
    [].forEach.call(cards, function (c) { c.classList.toggle('is-hide', !!v && c.getAttribute('data-cat') !== v); });
  });
})();

/* トップの施工実績：縦にスクロールすると、カードが横に流れる（スクロールジャック。2026-12-19）
 * 区画を画面に止めたまま、縦の移動ぶんだけ横に送る。矢印・バーは縦スクロールに置きかえる。 */
(function () {
  var W = window, d = document;
  var still = /[?&]shot=1/.test(location.search) || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  [].forEach.call(d.querySelectorAll('[data-hjack]'), function (hj) {
    var st = hj.querySelector('.hj-sticky'), track = hj.querySelector('.sl-track');
    if (!st || !track || still) return;
    hj.classList.add('is-on');
    var dist = 0;
    function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function layout() {
      dist = max();
      hj.style.height = (st.offsetHeight + dist) + 'px';
      var hd = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--hd')) || 80;
      st.style.top = Math.max(hd, (innerHeight - st.offsetHeight) / 2) + 'px';
      tick();
    }
    function tick() {
      var r = hj.getBoundingClientRect(), t = parseFloat(st.style.top) || 0;
      var p = dist ? Math.max(0, Math.min(1, (t - r.top) / dist)) : 0;
      track.scrollLeft = p * dist;
    }
    // 矢印・バー：横ではなく縦に動かす（ページのスクロール位置を変える）
    function goTo(p) { var t = parseFloat(st.style.top) || 0; var y = hj.getBoundingClientRect().top + scrollY - t + p * dist; W.scrollTo({ top: y, behavior: 'smooth' }); }
    var ctrl = hj.querySelector('.sl-ctrl');
    if (ctrl) {
      ctrl.addEventListener('click', function (e) {
        var b = e.target.closest('.sl-btn'); if (!b) return;
        e.stopPropagation(); e.preventDefault();
        var c = track.querySelector('.ncard'), step = c ? (c.getBoundingClientRect().width + 24) / Math.max(1, dist) : 0.25;
        goTo(Math.max(0, Math.min(1, track.scrollLeft / Math.max(1, dist) + (b.classList.contains('next') ? step : -step))));
      }, true);
      var bar = hj.querySelector('.sl-bar');
      if (bar) bar.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        var r = bar.getBoundingClientRect(); goTo(Math.max(0, Math.min(1, (e.clientX - r.left - 12) / Math.max(1, r.width - 24))));
      }, true);
    }
    // 横スワイプ・横ホイールは使わせない（縦の位置とずれるため）
    track.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.preventDefault(); }, { passive: false });
    W.addEventListener('scroll', tick, { passive: true });
    W.addEventListener('resize', layout);
    W.addEventListener('load', layout);
    layout();
  });
})();

/* トップの工事の種類：右のカードに合わせて、左の番号・名前・バーを切りかえる（2026-12-19） */
(function () {
  var W = window, d = document;
  [].forEach.call(d.querySelectorAll('[data-wmsplit]'), function (sp) {
    var names = JSON.parse(sp.getAttribute('data-names') || '[]');
    var now = sp.querySelector('.wm-now'), no = sp.querySelector('.wm-now-no b'), nm = sp.querySelector('.wm-now-name'), en = sp.querySelector('.wm-now-en'), bar = sp.querySelector('.wm-now-bar i');
    var cards = sp.querySelectorAll('[data-wm]'), cur = 0, timer;
    if (!now || !cards.length) return;
    function set(i) {
      if (i === cur) return; cur = i;
      now.classList.add('is-swap'); clearTimeout(timer);
      timer = setTimeout(function () { no.textContent = ('0' + (i + 1)).slice(-2); nm.textContent = names[i][0]; en.textContent = names[i][1]; now.classList.remove('is-swap'); }, 220);
    }
    function tick() {
      var mid = innerHeight * 0.5, best = 0;
      [].forEach.call(cards, function (c, i) { if (c.getBoundingClientRect().top < mid) best = i; });
      set(best);
      var r = sp.querySelector('.wm-panel').getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (mid - r.top) / Math.max(1, r.height)));
      bar.style.width = (p * 100).toFixed(1) + '%';
    }
    W.addEventListener('scroll', tick, { passive: true });
    W.addEventListener('resize', tick);
    tick();
  });
})();
