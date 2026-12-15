/* Kodiak Island Family Dentistry: shared script for every page.
   Each block checks that its elements exist, so one file works everywhere. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- page curtain: lift on load, drop before leaving ---------- */
  const lift = () => { html.classList.remove('leaving'); html.classList.add('ready'); };
  if (reduce) lift(); else setTimeout(lift, sessionStorage.getItem('kifd-seen') ? 150 : 650);
  sessionStorage.setItem('kifd-seen', '1');
  addEventListener('pageshow', e => { if (e.persisted) lift(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const href = a.getAttribute('href') || '';
    if (a.target === '_blank' || !/^[\w-]+\.html(#.*)?$/.test(href)) return;
    if (href.split('#')[0] === location.pathname.split('/').pop() && href.includes('#')) return;
    e.preventDefault();
    html.classList.add('leaving');
    setTimeout(() => { location.href = href; }, 520);
  });

  /* ---------- scroll reveals ---------- */
  // Chrome counts clip-path when testing visibility, so a fully clipped .mask/.wipe
  // would never "intersect". Watch its parent instead and reveal the child.
  const proxy = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    (proxy.get(e.target) || [e.target]).forEach(el => el.classList.add('in'));
    io.unobserve(e.target);
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  $$('.rv,.rv-l,.rv-r,.rv-s,.squig').forEach(el => io.observe(el));
  $$('.mask,.wipe').forEach(el => {
    const p = el.parentElement;
    if (!proxy.has(p)) { proxy.set(p, p.matches('.rv,.rv-l,.rv-r,.rv-s,.squig') ? [p] : []); io.observe(p); }
    proxy.get(p).push(el);
  });

  /* ---------- counters ---------- */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1800, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    reduce ? el.textContent = to : requestAnimationFrame(step);
    co.unobserve(el);
  }), { threshold: .6 });
  $$('.cnt').forEach(el => co.observe(el));

  /* ---------- words that light up as you scroll ---------- */
  const hlBlocks = $$('.hl-text').map(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="hw">${w}</span>`).join(' ');
    return { el, words: $$('.hw', el) };
  });

  /* ---------- horizontal scroll gallery ---------- */
  const hsList = $$('.hs').map(outer => ({ outer, sticky: $('.hs-sticky', outer), track: $('.hs-track', outer) }));
  const sizeHs = () => hsList.forEach(h => {
    const desktop = innerWidth >= 768 && !reduce;
    h.on = desktop;
    h.dist = Math.max(0, h.track.scrollWidth - innerWidth);
    h.outer.style.height = desktop ? (h.dist + innerHeight) + 'px' : '';
    h.sticky.classList.toggle('overflow-x-auto', !desktop);
    if (!desktop) h.track.style.transform = '';
  });
  sizeHs(); addEventListener('resize', sizeHs); addEventListener('load', sizeHs);

  /* ---------- scroll-driven effects ---------- */
  const prog = $('#prog'), hdr = $('#hdr'), toTop = $('#toTop'), ring = $('#toTop circle.r');
  const stacks = $$('.stack-card'), tls = $$('.tl');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = html.scrollHeight - innerHeight, p = max > 0 ? y / max : 0;
    if (prog) prog.style.transform = `scaleX(${p})`;
    if (ring) ring.style.strokeDashoffset = 126 * (1 - p);
    if (toTop) toTop.classList.toggle('on', y > 600);
    if (hdr) {
      const menuOpen = $('#mMenu')?.classList.contains('open');
      hdr.classList.toggle('hide', !menuOpen && y > lastY && y > 260);
      hdr.classList.toggle('shadow-[0_10px_30px_-20px_rgba(15,42,51,.45)]', y > 40);
    }
    lastY = y;

    hlBlocks.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const t = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35));
      const n = Math.round(t * words.length);
      words.forEach((w, i) => w.classList.toggle('on', reduce || i < n));
    });
    if (reduce) return;

    $$('.zoomy').forEach(img => img.style.transform = `scale(${1.05 + Math.min(y, 900) / 3000})`);
    $$('.para').forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      // scale(1.2) leaves ~10% spare on each side; never move further than that
      const lim = r.height * .09;
      const ty = clamp((r.top + r.height / 2 - innerHeight / 2) * -(+el.dataset.s || .08), -lim, lim);
      el.style.transform = `translateY(${ty}px) scale(1.2)`;
    });
    stacks.forEach((c, i) => {
      const next = stacks[i + 1];
      if (!next) return;
      const cr = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const o = clamp((cr.bottom - nr.top) / cr.height);
      c.style.transform = `scale(${1 - o * .07})`;
      c.style.filter = `brightness(${1 - o * .3})`;
    });
    hsList.forEach(h => {
      if (!h.on) return;
      const r = h.outer.getBoundingClientRect();
      const t = clamp(-r.top / (h.outer.offsetHeight - innerHeight || 1));
      h.track.style.transform = `translate3d(${-t * h.dist}px,0,0)`;
      const bar = $('.hs-bar', h.outer); if (bar) bar.style.transform = `scaleX(${t})`;
    });
    tls.forEach(tl => {
      const r = tl.getBoundingClientRect();
      const t = clamp((innerHeight * .6 - r.top) / r.height);
      const f = $('.tl-fill', tl); if (f) f.style.transform = `scaleY(${t})`;
      $$('.tl-dot', tl).forEach(d => d.classList.toggle('bg-glacier', d.getBoundingClientRect().top < innerHeight * .6));
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  if (toTop) toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- mobile menu ---------- */
  const mBtn = $('#mBtn'), mMenu = $('#mMenu');
  if (mBtn && mMenu) {
    mBtn.addEventListener('click', () => {
      const open = mMenu.classList.toggle('open');
      mBtn.classList.toggle('open', open);
      mBtn.setAttribute('aria-expanded', open);
      mMenu.setAttribute('aria-hidden', !open);
    });
  }

  /* ---------- magnetic buttons, tilt cards, custom cursor ---------- */
  if (fine && !reduce) {
    $$('.mag').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .16}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
      });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-6px)`;
      });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
    const v = $('#viewer'), dot = $('#dot');
    if (v && dot) {
      v.classList.remove('hidden'); dot.classList.remove('hidden');
      let vx = 0, vy = 0, tx = 0, ty = 0;
      addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; dot.style.left = tx + 'px'; dot.style.top = ty + 'px'; });
      (function loop() { vx += (tx - vx) * .16; vy += (ty - vy) * .16; v.style.left = vx + 'px'; v.style.top = vy + 'px'; requestAnimationFrame(loop); })();
      $$('.view-img').forEach(el => {
        el.addEventListener('mouseenter', () => { v.classList.add('on'); dot.classList.add('opacity-0'); });
        el.addEventListener('mouseleave', () => { v.classList.remove('on'); dot.classList.remove('opacity-0'); });
      });
      document.addEventListener('mouseover', e => {
        const big = !!e.target.closest('a,button,select,input,textarea,label');
        dot.classList.toggle('w-10', big); dot.classList.toggle('h-10', big); dot.classList.toggle('bg-glacier/50', big);
      });
    }
  }

  /* ---------- tabs with cross-fading images (auto-advance until clicked) ---------- */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('.tab', box), imgs = $$('.tab-img', box), panes = $$('.tab-pane', box);
    let cur = 0, timer;
    const show = i => {
      cur = i;
      tabs.forEach((t, k) => { t.classList.toggle('sel', k === i); t.setAttribute('aria-selected', k === i); });
      imgs.forEach((m, k) => m.classList.toggle('on', k === i));
      panes.forEach((p, k) => p.classList.toggle('on', k === i));
      const bar = $('.tab-bar', box);
      if (bar && !reduce) { bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth; bar.style.transition = 'transform 6s linear'; bar.style.transform = 'scaleX(1)'; }
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => { clearInterval(timer); const bar = $('.tab-bar', box); if (bar) bar.style.opacity = 0; show(i); }));
    show(0);
    if (!reduce) {
      const tio = new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting && $('.tab-bar', box)?.style.opacity !== '0') timer = setInterval(() => show((cur + 1) % tabs.length), 6000);
      }, { threshold: .4 });
      tio.observe(box);
    }
  });

  /* ---------- braces colour picker ---------- */
  const bands = $$('.band');
  $$('.swatch').forEach(s => s.addEventListener('click', () => {
    $$('.swatch').forEach(x => x.classList.remove('sel')); s.classList.add('sel');
    const cs = s.dataset.c.split(',');
    bands.forEach((b, i) => setTimeout(() => {
      b.style.fill = cs[i % cs.length];
      b.classList.add('pop-b'); setTimeout(() => b.classList.remove('pop-b'), 300);
    }, reduce ? 0 : i * 45));
    const lbl = $('#comboName'); if (lbl) lbl.textContent = s.getAttribute('aria-label');
  }));

  /* ---------- FAQ accordions ---------- */
  $$('.faq-q').forEach(q => q.addEventListener('click', () => {
    const f = q.parentElement, group = f.parentElement, open = f.classList.contains('open');
    $$('.faq', group).forEach(x => { x.classList.remove('open'); $('.faq-q', x).setAttribute('aria-expanded', 'false'); });
    if (!open) { f.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
  }));
  new Set($$('.faq').map(f => f.parentElement)).forEach(g => { const first = $('.faq', g); if (first) { first.classList.add('open'); $('.faq-q', first).setAttribute('aria-expanded', 'true'); } });

  /* ---------- team bios ---------- */
  $$('.bio-q').forEach(b => b.addEventListener('click', () => {
    const card = b.closest('.bio'), open = card.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
    $('.bio-l', b).textContent = open ? 'Hide bio' : 'Read bio';
  }));

  /* ---------- hours highlight, open-now badge, year (Alaska time) ---------- */
  const ak = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Anchorage' }));
  const wd = ak.getDay(), mins = ak.getHours() * 60 + ak.getMinutes();
  const hl = $(`#hrs [data-w="${wd}"]`);
  if (hl) hl.classList.add('text-glacier', 'font-semibold');
  const openNow = wd >= 1 && wd <= 5 && mins >= 540 && mins < 1020;
  $$('.open-now').forEach(el => {
    el.textContent = openNow ? 'Open now' : wd === 6 ? 'Saturday: appointment only' : 'Closed now';
    el.previousElementSibling?.classList.toggle('bg-emerald-400', openNow);
    el.previousElementSibling?.classList.toggle('bg-salmon', !openNow);
  });
  $$('.yr').forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- appointment form (contact page) ---------- */
  const days = $('#days');
  if (!days) return;

  // 1 = open, 2 = Saturday (appointment only), Sunday closed
  const OPEN = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2 };
  const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DF = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const st = { s: null, doc: 'No preference', d: null, t: null, p: 'Child' };
  const base = new Date(); base.setHours(0, 0, 0, 0);

  for (let i = 1; i <= 42; i++) {
    const d = new Date(base); d.setDate(base.getDate() + i);
    const kind = OPEN[d.getDay()] || 0;
    const b = document.createElement('button');
    b.type = 'button'; b.disabled = !kind; b.dataset.t = d.getTime();
    b.className = 'dc shrink-0 w-[86px] rounded-3xl border-2 px-2 py-4 text-center ' + (
      kind === 1 ? 'bg-sand border-kodiak-deep/10 hover:border-kodiak-deep hover:-translate-y-1'
      : kind === 2 ? 'bg-glacier/40 border-transparent hover:border-kodiak-deep hover:-translate-y-1'
      : 'bg-transparent border-dashed border-kodiak-deep/15 text-kodiak-deep/25 cursor-not-allowed');
    b.setAttribute('aria-label', `${DF[d.getDay()]} ${MF[d.getMonth()]} ${d.getDate()}${kind === 2 ? ', by appointment only' : kind ? '' : ', closed'}`);
    b.innerHTML = `<div class="text-[11px] font-bold uppercase tracking-[.15em] opacity-60">${D[d.getDay()]}</div>
      <div class="mt-1 text-3xl font-bold tracking-tight">${d.getDate()}</div>
      <div class="text-xs font-semibold opacity-60">${MF[d.getMonth()].slice(0, 3)}</div>
      ${kind === 2 ? '<div class="mt-1 text-[10px] font-bold leading-tight">Appt only</div>' : `<div class="dot mx-auto mt-2 w-1.5 h-1.5 rounded-full transition ${kind ? 'bg-kodiak-deep/30' : 'bg-transparent'}"></div>`}`;
    if (kind) b.addEventListener('click', () => pickDay(b, d, kind));
    days.appendChild(b);
  }

  const mLabel = () => {
    const r = days.getBoundingClientRect();
    const f = $$('.dc', days).find(c => c.getBoundingClientRect().right > r.left + 20);
    if (f) { const d = new Date(+f.dataset.t); $('#mLbl').textContent = `${MF[d.getMonth()]} ${d.getFullYear()}`; }
  };
  days.addEventListener('scroll', mLabel, { passive: true }); mLabel();
  $('#dPrev').onclick = () => days.scrollBy({ left: -380 });
  $('#dNext').onclick = () => days.scrollBy({ left: 380 });

  const flip = el => { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); };

  function pickDay(btn, d, kind) {
    $$('.dc', days).forEach(x => x.classList.remove('sel'));
    btn.classList.add('sel');
    st.d = d; st.t = null;
    $('#cM').textContent = MF[d.getMonth()].slice(0, 3);
    $('#cD').textContent = d.getDate();
    $('#cW').textContent = DF[d.getDay()];
    flip($('#cal'));
    $('#sF').textContent = `${DF[d.getDay()]}, ${MF[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` + (kind === 2 ? ' · appointment only' : '');
    $('#sT').textContent = '--:--';
    renderSlots(); upd();
  }

  function renderSlots() {
    const w = $('#slots'); w.innerHTML = '';
    [['Morning', 9 * 60, 12 * 60], ['Afternoon', 12 * 60, 16 * 60 + 31]].forEach(([g, a, z], gi) => {
      const box = document.createElement('div'); box.className = 'mb-4';
      box.innerHTML = `<div class="text-xs font-bold uppercase tracking-[.18em] text-kodiak-deep/45 mb-2">${g}</div><div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2"></div>`;
      const row = box.lastElementChild; let i = 0;
      for (let m = a; m < z; m += 30) {
        const h = Math.floor(m / 60), mm = m % 60;
        const lab = `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
        const s = document.createElement('button');
        s.type = 'button'; s.textContent = lab;
        s.className = 'ts pop rounded-2xl border-2 border-kodiak-deep/10 bg-sand py-3 text-sm font-semibold hover:border-kodiak-deep transition';
        s.style.animationDelay = (gi * .15 + i++ * .03) + 's';
        s.onclick = () => {
          $$('.ts', w).forEach(x => x.classList.remove('sel'));
          s.classList.add('sel'); st.t = lab;
          $('#sT').textContent = lab; flip($('#sT')); upd();
        };
        row.appendChild(s);
      }
      w.appendChild(box);
    });
  }

  const choose = (wrap, key, out) => $$(wrap + ' .pill').forEach(p => p.onclick = () => {
    $$(wrap + ' .pill').forEach(x => x.classList.remove('sel'));
    p.classList.add('sel');
    st[key] = p.textContent.trim();
    if (out) $(out).textContent = st[key];
    upd();
  });
  choose('#svc', 's', '#sS');
  choose('#doc', 'doc', '#sDoc');
  choose('#pt', 'p', '#sP');
  $('#nm').oninput = e => { $('#sN').textContent = e.target.value || '—'; upd(); };
  $('#ph').oninput = upd;

  function upd() {
    const done = [!!st.s, !!st.d, !!st.t, !!($('#nm').value.trim() && $('#ph').value.trim())];
    $$('#meter span').forEach((s, i) => s.className = 'h-2 rounded-full transition-colors duration-500 ' + (done[i] ? 'bg-kodiak-deep' : 'bg-mist'));
    const n = done.filter(Boolean).length;
    $('#meterTxt').textContent = n === 4 ? 'Ready ✦' : `Step ${Math.min(n + 1, 4)}/4`;
    $('#pct').textContent = Math.round(n / 4 * 100) + '%';
  }

  $('#bk').addEventListener('submit', e => {
    e.preventDefault();
    const miss = [];
    if (!st.s) miss.push('a reason');
    if (!st.d) miss.push('a day & date');
    if (!st.t) miss.push('a time');
    if (!$('#nm').value.trim()) miss.push('your name');
    if (!$('#ph').value.trim()) miss.push('your phone');
    const er = $('#err');
    if (miss.length) {
      er.textContent = 'Please add ' + miss.join(', ') + '.';
      er.classList.remove('hidden');
      er.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 350 });
      return;
    }
    er.classList.add('hidden');
    $('#okT').textContent = `${st.s} · ${st.p} · with ${st.doc === 'No preference' ? 'the first available doctor' : st.doc} on ${DF[st.d.getDay()]}, ${MF[st.d.getMonth()]} ${st.d.getDate()} at ${st.t}. We'll contact ${$('#ph').value.trim()} to confirm.`;
    const ok = $('#ok'); ok.classList.remove('hidden'); ok.classList.add('flex');
    $('#chk').animate([{ strokeDashoffset: 40 }, { strokeDashoffset: 0 }], { duration: 700, delay: 200, fill: 'forwards', easing: 'ease-out' });
  });
  $('#again').onclick = () => { const ok = $('#ok'); ok.classList.add('hidden'); ok.classList.remove('flex'); };
})();
