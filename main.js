// ── Cursor — desktop only ──
const isMobile = !window.matchMedia('(hover:hover) and (pointer:fine)').matches;
if (!isMobile) {
  const cursor = document.getElementById('cursor'),
    ring = document.getElementById('cursorRing');
  let rx = 0,
    ry = 0,
    mx = 0,
    my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });
  (function anim() {
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(anim);
  })();
}

// ── Reveal ──
const rObs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      rObs.unobserve(e.target);
    }
  });
}, {
  threshold: .08
});
document.querySelectorAll('.reveal').forEach(el => rObs.observe(el));

// ── Stats counter ──
function animCount(el, target, dec) {
  const dur = 2000,
    t0 = performance.now();
  (function run(now) {
    const p = Math.min((now - t0) / dur, 1),
      e2 = 1 - Math.pow(1 - p, 3),
      v = e2 * target;
    el.textContent = dec ? v.toFixed(dec) : Math.round(v);
    if (p < 1) requestAnimationFrame(run);
  })(t0);
}
const sObs = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.stat-card').forEach(card => {
      const n = card.querySelector('[data-target]');
      animCount(n.querySelector('.count'), parseFloat(n.dataset.target), parseInt(n.dataset.dec));
    });
    sObs.disconnect();
  }
}, {
  threshold: .3
});
sObs.observe(document.getElementById('stats'));

// ── Signature write animation ──
const sigEl = document.querySelector('.signature');
if (sigEl) {
  const sigObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      sigEl.classList.add('write');
      sigObs.disconnect();
    }
  }, {
    threshold: .5
  });
  sigObs.observe(sigEl);
}

// ── YouTube iframe ──
document.querySelectorAll('.video-thumb[data-yt]').forEach(thumb => {
  thumb.querySelector('.thumb-overlay').addEventListener('click', () => {
    const card = thumb.closest('.video-card'),
      ytId = thumb.dataset.yt;
    document.querySelectorAll('.video-card.playing').forEach(c => {
      if (c !== card) {
        c.querySelector('.yt-iframe').src = '';
        c.classList.remove('playing');
      }
    });
    thumb.querySelector('.yt-iframe').src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
    card.classList.add('playing');
  });
});

function stopYT(id) {
  const card = document.getElementById(id);
  if (!card) return;
  card.querySelector('.yt-iframe').src = '';
  card.classList.remove('playing');
}

// ── Carousels com swipe/drag ──
const C = {
  V: {
    track: document.getElementById('trackV'),
    dots: document.getElementById('dotsV'),
    idx: 0
  },
  H: {
    track: document.getElementById('trackH'),
    dots: document.getElementById('dotsH'),
    idx: 0
  }
};

function buildDots(k) {
  const c = C[k],
    cards = [...c.track.querySelectorAll('.video-card')];
  c.dots.innerHTML = '';
  cards.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'carousel-dot' + (i === c.idx ? ' active' : '');
    d.onclick = () => jump(k, i);
    c.dots.appendChild(d);
  });
}

function jump(k, idx) {
  const c = C[k],
    cards = [...c.track.querySelectorAll('.video-card')];
  c.idx = Math.max(0, Math.min(idx, cards.length - 1));
  const offset = cards.slice(0, c.idx).reduce((s, card) => s + card.offsetWidth + 12, 0);
  c.track.style.transform = `translateX(-${offset}px)`;
  buildDots(k);
}

function go(k, dir) {
  jump(k, C[k].idx + dir);
}

// Swipe/drag em cada track
Object.entries(C).forEach(([k, c]) => {
  const track = c.track;
  let startX = 0,
    startTranslate = 0,
    isDragging = false;

  function getTranslate() {
    const st = window.getComputedStyle(track).transform;
    if (st === 'none') return 0;
    return parseFloat(st.split(',')[4]) || 0;
  }

  // Touch
  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startTranslate = getTranslate();
    isDragging = true;
    track.classList.add('dragging');
  }, {
    passive: true
  });
  track.addEventListener('touchmove', e => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    track.style.transform = `translateX(${startTranslate+dx}px)`;
  }, {
    passive: true
  });
  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('dragging');
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      go(k, dx < 0 ? 1 : -1);
    } else {
      jump(k, c.idx);
    }
  });

  // Mouse drag
  track.addEventListener('mousedown', e => {
    startX = e.clientX;
    startTranslate = getTranslate();
    isDragging = true;
    track.classList.add('dragging');
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    track.style.transform = `translateX(${startTranslate+dx}px)`;
  });
  document.addEventListener('mouseup', e => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('dragging');
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) {
      go(k, dx < 0 ? 1 : -1);
    } else {
      jump(k, c.idx);
    }
  });
});

buildDots('V');
buildDots('H');
