/* =========================================================
 * 株式会社SEGA-建匠 デモサイト 共通スクリプト（ライブラリなし・ページの最後で読み込む）
 * ========================================================= */
(function () {
  var d = document, W = window, root = d.documentElement;
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ヘッダー：スクロールで細いヘッダーが追いかける ---------- */
  var hd = d.getElementById('hd');
  var badge = d.querySelector('.float-cta');
  function onScroll() {
    var y = W.scrollY || W.pageYOffset;
    if (hd) {
      if (y > 520 && !hd.classList.contains('is-fixed')) hd.classList.add('is-fixed');
      else if (y < 160 && hd.classList.contains('is-fixed')) hd.classList.remove('is-fixed');
    }
    if (badge) badge.classList.toggle('is-show', y > 80);
  }
  W.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 全画面メニュー ---------- */
  var menuBtns = d.querySelectorAll('[data-menu-open]');
  var closeBtns = d.querySelectorAll('[data-menu-close]');
  function setMenu(open) {
    d.body.classList.toggle('is-menu-open', open);
    [].forEach.call(menuBtns, function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  [].forEach.call(menuBtns, function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  [].forEach.call(closeBtns, function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  [].forEach.call(d.querySelectorAll('.gmenu a'), function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- ヒーローの写真（5枚が切りかわる） ---------- */
  var slides = d.querySelectorAll('.hero-slide');
  if (slides.length > 1 && !reduce) {
    var cur = 0, prev = -1;
    setInterval(function () {
      if (prev >= 0) slides[prev].classList.remove('is-prev');
      slides[cur].classList.remove('is-active');
      slides[cur].classList.add('is-prev');
      prev = cur;
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('is-active');
    }, 6000);
  }

  /* ---------- 画面に入ったらふわっと出る ---------- */
  var rvs = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in W && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(rvs, function (el) { io.observe(el); });
  } else {
    [].forEach.call(rvs, function (el) { el.classList.add('is-in'); });
  }

  /* ---------- カードの横スライダー ---------- */
  [].forEach.call(d.querySelectorAll('[data-slider]'), function (sl) {
    var track = sl.querySelector('.sl-track'), pv = sl.querySelector('.sl-btn.prev'), nx = sl.querySelector('.sl-btn.next');
    var bar = sl.querySelector('.sl-bar'), thumb = sl.querySelector('.sl-thumb');
    function stepW() { var c = track.querySelector('.ncard'); return c ? c.getBoundingClientRect().width + 24 : 300; }
    function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function update() {
      var m = max(), p = m > 0 ? track.scrollLeft / m : 0;
      p = Math.max(0, Math.min(1, p));
      thumb.style.left = 'calc(' + p.toFixed(4) + ' * (100% - 24px))';
      pv.disabled = track.scrollLeft <= 2;
      nx.disabled = track.scrollLeft >= m - 2;
    }
    pv.addEventListener('click', function () { track.scrollBy({ left: -stepW(), behavior: 'smooth' }); });
    nx.addEventListener('click', function () { track.scrollBy({ left: stepW(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    W.addEventListener('resize', update);
    // つまみ・バーで動かす
    var dragging = false;
    function seek(x) {
      var r = bar.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (x - r.left - 12) / Math.max(1, r.width - 24)));
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = p * max();
    }
    bar.addEventListener('pointerdown', function (e) { dragging = true; bar.setPointerCapture(e.pointerId); seek(e.clientX); });
    bar.addEventListener('pointermove', function (e) { if (dragging) seek(e.clientX); });
    function end() { dragging = false; track.style.scrollBehavior = ''; }
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    update();
    W.addEventListener('load', update);
  });
})();

/* お問い合わせ・応募ゾーン（全部の型で共通。demo.js のあとに読む）
 * ① 英字のコピーが画面に止まったまま → ② スクロールに合わせて暗転 → ③ 写真の3列が縮小しながら上下に動く
 * → ④ 見出しと入口3つが下から出る。暗転している間はヘッダー・追いかけるボタンを隠す。
 */
(function () {
  var d = document, W = window, root = d.documentElement;
  var still = /[?&]shot=1/.test(location.search) || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ctas = [].slice.call(d.querySelectorAll('[data-stcta]')).map(function (el) {
    return { el: el, main: el.querySelector('.st-cta-main'), inner: el.querySelector('.st-cta-inner'), sticky: el.querySelector('.st-cta-imgs-sticky'), col: el.querySelector('.st-col'), items: el.querySelector('.st-cta-items') };
  });
  if (!ctas.length) return;

  function step(c, vh, mobile) {
    var er = c.el.getBoundingClientRect();
    // ① コピーが画面に入ったら、文字と写真が出る
    if (er.top < vh * 0.5 && er.bottom > 0) c.el.classList.add('is-inview');
    else if (er.top >= vh * 0.6) c.el.classList.remove('is-inview');
    // ② コピーが止まったあと、スクロールに合わせて暗転
    var mr = c.main.getBoundingClientRect();
    var opa = still ? 1 : clamp(-mr.top / (vh * 0.8), 0, 1);
    c.main.style.setProperty('--opa', opa.toFixed(3));
    c.el.classList.toggle('is-bg-show', opa >= 0.98);
    // 動きを止めているとき（?shot=1・「動きを減らす」設定）は暗転しっぱなしなので、ヘッダーは隠さない
    root.classList.toggle('st-hd-hide', !still && opa > 0.4 && er.bottom > vh * 0.5);
    // ③ 写真の3列：縮小しながら、1・3列目は上へ、2列目は下へ
    var ir = c.inner.getBoundingClientRect();
    var q = still ? 0.5 : clamp(-ir.top / Math.max(1, ir.height - vh), 0, 1);
    var s0 = mobile ? 1.35 : 1.5;
    var colH = c.col ? c.col.offsetHeight : vh * 2;
    var M = Math.max(0, Math.min(colH - vh, colH * 0.5) * 0.9);
    c.sticky.style.setProperty('--scale', (s0 - (s0 - 1) * q).toFixed(4));
    c.sticky.style.setProperty('--moveY', (-M * q).toFixed(1) + 'px');
    c.sticky.style.setProperty('--moveYr', (M * q).toFixed(1) + 'px');
    // ④ 見出しと入口3つ
    var tr = c.items.getBoundingClientRect();
    if (still || (tr.top < vh * 0.2 && tr.bottom > vh * 0.4)) c.el.classList.add('is-show');
    else if (tr.top > vh * 0.45) c.el.classList.remove('is-show');
  }
  var ticking = false;
  function run() {
    ticking = false;
    var vh = W.innerHeight, mobile = root.clientWidth < 768;
    ctas.forEach(function (c) { step(c, vh, mobile); });
  }
  W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  W.addEventListener('resize', run);
  W.addEventListener('load', function () {
    run();
    // なめらかスクロール（Lenis）が動いているときは、同じ時計（GSAPのticker）で毎フレーム合わせる
    if (W.gsap && !still) { var lastY = -1; W.gsap.ticker.add(function () { if (W.scrollY !== lastY) { lastY = W.scrollY; run(); } }); }
  });
  run();
})();
