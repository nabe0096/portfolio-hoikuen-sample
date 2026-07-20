// ============================================
// にじいろ保育園 サンプルサイト
// ============================================

// ハンバーガーメニュー
const menuBtn = document.getElementById('menuBtn');
const gnav = document.getElementById('gnav');

menuBtn.addEventListener('click', () => {
  const isOpen = gnav.classList.toggle('is-open');
  menuBtn.classList.toggle('is-open', isOpen);
  menuBtn.setAttribute('aria-expanded', isOpen);
});

// メニュー内リンクをタップしたら閉じる
gnav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    gnav.classList.remove('is-open');
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

// スクロールでヘッダーに影をつける
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 10);
}, { passive: true });

// 園の一日：タブ切り替え
document.querySelectorAll('.day-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.day-tab').forEach((t) => t.classList.remove('is-active'));
    document.querySelectorAll('.day-timeline').forEach((tl) => tl.classList.remove('is-active'));
    tab.classList.add('is-active');
    document.getElementById(tab.dataset.target).classList.add('is-active');
  });
});

// スクロールアニメーション（ふわっと表示）
const fadeTargets = document.querySelectorAll(
  '.policy-card, .season-card, .room-item, .class-card, .tl-item, .flow-list li, .faq-item, .news-list, .about-greeting, .lunch-wrap, .safety-box'
);
fadeTargets.forEach((el) => el.classList.add('fade-up'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
fadeTargets.forEach((el) => observer.observe(el));

// Instagram：流れるカルーセル（ドラッグ可・無限ループ）
(function () {
  const carousel = document.getElementById('instaCarousel');
  const track = document.getElementById('instaTrack');
  if (!carousel || !track) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speed = 24; // px / 秒
  let offset = 0;
  let halfWidth = 0;
  let dragging = false;
  let startX = 0;
  let startOffset = 0;
  let lastTime = null;
  let paused = false;
  let idleTimer = null;

  // 中身を2セットに複製してシームレスにループさせる
  Array.from(track.children).forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.setAttribute('tabindex', '-1');
    track.appendChild(clone);
  });

  function measure() {
    halfWidth = track.scrollWidth / 2;
  }

  function apply() {
    if (halfWidth > 0) {
      offset = ((offset % halfWidth) + halfWidth) % halfWidth;
    }
    track.style.transform = 'translate3d(' + -offset + 'px, 0, 0)';
  }

  function tick(t) {
    if (lastTime === null) lastTime = t;
    const dt = Math.min(t - lastTime, 100);
    lastTime = t;
    if (!dragging && !paused && !reduceMotion) {
      offset += (speed * dt) / 1000;
      apply();
    }
    requestAnimationFrame(tick);
  }

  function pauseBriefly() {
    paused = true;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { paused = false; }, 1800);
  }

  carousel.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX;
    startOffset = offset;
    carousel.classList.add('is-dragging');
    carousel.setPointerCapture(e.pointerId);
  });
  carousel.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    offset = startOffset - (e.clientX - startX);
    apply();
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    carousel.classList.remove('is-dragging');
    pauseBriefly();
  }
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);

  // ドラッグした距離が小さいときだけリンクとして開く
  track.addEventListener('click', (e) => {
    if (Math.abs(offset - startOffset) > 8) e.preventDefault();
  });

  window.addEventListener('load', measure);
  window.addEventListener('resize', measure);
  measure();
  requestAnimationFrame(tick);
})();
