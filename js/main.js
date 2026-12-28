(() => {
  const PHONE = '917200700398';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const waLink = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  /* Menu button (phones) */
  const toggle = $('.nav-toggle'), nav = $('#nav');
  const setNav = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close page links' : 'Open page links');
  };
  toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && setNav(false));
  document.addEventListener('pointerdown', e => {
    if (nav.classList.contains('open') && !e.target.closest('.top')) setNav(false);
  });
  let navY = 0;
  toggle.addEventListener('click', () => { navY = scrollY; });
  addEventListener('scroll', () => {
    if (nav.classList.contains('open') && Math.abs(scrollY - navY) > 80) setNav(false);
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); }
  });

  /* Dish picker: ticked dishes flow into the action bar, the form and the message */
  const boxes = $$('.dishes input, .extra input'), bar = $('.bar'), barSend = $('#bar-send'), barLabel = $('#bar-label');
  const status = $('#pick-status'), chips = $('#chips');
  const form = $('#enquiry-form'), f = form.elements;
  const isExtra = b => Boolean(b.closest('.extra'));
  const nonVeg = b => !isExtra(b) && !$('.mark', b.parentElement).classList.contains('veg');
  const pickedOf = extra => boxes.filter(b => b.checked && isExtra(b) === extra).map(b => b.value);
  let cleared = [];
  const picked = () => boxes.filter(b => b.checked).map(b => b.value);
  const syncClash = () => {
    $('#clash').hidden = !(f.pref.value === 'Veg' && boxes.some(b => b.checked && nonVeg(b)));
  };
  /* Gentle prompts when the order type and the selection do not fit together */
  const BIRYANI = ['Mutton Biryani', 'Chicken Biryani'], FUNCTION_ONLY = ['Stage decoration', 'Chenda melam', 'DJ', 'Teddy dance'];
  const syncHints = () => {
    const list = picked(), type = f.type.value;
    $('#which-biryani').hidden = !(type.startsWith('Home') && !list.some(d => BIRYANI.includes(d)));
    $('#event-hint').hidden = !(/^(Home|Bulk)/.test(type) && list.some(d => FUNCTION_ONLY.includes(d)));
  };
  $('#which-biryani').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    boxes.find(x => x.value === b.dataset.pick).checked = true;
    syncPicks(true); save();
    $('#chosen-title').focus({ preventScroll: true });
  });
  const syncPicks = announce => {
    const list = picked(), n = list.length;
    const dishes = pickedOf(true).length ? `${n} ${n === 1 ? 'item' : 'items'}` : `${n} ${n === 1 ? 'dish' : 'dishes'}`;
    bar.classList.toggle('has-picks', n > 0);
    barLabel.textContent = n ? `Quote for ${dishes}` : 'WhatsApp us';
    barSend.href = n ? '#enquiry-form' : waLink('Hi MD Ali Catering, I would like to enquire about catering for my function.');
    if (n) { barSend.removeAttribute('target'); } else { barSend.target = '_blank'; }
    $('#bar-icon').style.display = n ? 'none' : '';
    chips.replaceChildren(...list.map(name => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.dataset.dish = name;
      b.setAttribute('aria-label', `Remove ${name}`);
      li.append(b);
      return li;
    }));
    if (n) cleared = [];
    $('#more-dishes').textContent = n ? 'Add more dishes' : 'Choose dishes from the menu';
    $('#clear-picks').hidden = !n;
    $('#undo-clear').hidden = !cleared.length;
    syncClash(); syncHints();
    if (announce) status.textContent = n ? `${dishes} selected` : 'Nothing selected';
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    boxes.find(x => x.value === b.dataset.dish).checked = false;
    syncPicks(true); save();
    $('#chosen-title').focus({ preventScroll: true });
  });
  /* a picked dish drops from its row into the bar */
  const dropIntoBar = box => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = $('.tick', box.parentElement).getBoundingClientRect();
    requestAnimationFrame(() => {
      const to = barSend.getBoundingClientRect(), dot = document.createElement('i');
      const endY = Math.min(to.top + to.height / 2, innerHeight - 40);
      dot.className = 'drop'; dot.style.left = `${from.left}px`; dot.style.top = `${from.top}px`;
      document.body.append(dot);
      const x = to.left + to.width / 2 - from.left - 16, y = endY - from.top - 16;
      dot.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${x * .35}px, ${Math.min(-26, y * .1)}px) scale(.9)`, opacity: 1, offset: .35 },
        { transform: `translate(${x}px, ${y}px) scale(.35)`, opacity: .9 }
      ], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
        dot.remove();
        barSend.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: 260 });
      };
    });
  };
  boxes.forEach(b => b.addEventListener('change', () => { syncPicks(true); save(); if (b.checked) dropIntoBar(b); }));
  $('#clear-picks').addEventListener('click', () => {
    cleared = picked();
    boxes.forEach(b => { b.checked = false; });
    syncPicks(true); save();
    $('#undo-clear').focus({ preventScroll: true });
  });
  $('#undo-clear').addEventListener('click', () => {
    boxes.forEach(b => { b.checked = cleared.includes(b.value); });
    syncPicks(true); save();
    $('#chosen-title').focus({ preventScroll: true });
  });
  $('#clash-fix').addEventListener('click', () => {
    f.pref.value = 'Veg and Non-Veg';
    syncClash(); save();
    $('.pref :checked').focus();
  });
  form.addEventListener('change', syncClash);

  /* The words on two fields follow the kind of order */
  const syncType = () => {
    const [qty, hint, place] = {
      'Home order (from 1 KG)': ['Quantity in KG', '2 KG', 'Delivery area'],
      'Bulk parcels': ['Number of parcels', '100 parcels', 'Delivery place']
    }[f.type.value] || ['Guests or KG', '300 guests, or 5 KG', 'Venue or town'];
    $('#l-guests').textContent = qty; f.guests.placeholder = hint; $('#l-location').textContent = place;
    syncHints();
  };
  /* 300 guests must never turn into 300 KG: a number typed for another kind of order is cleared */
  const kindOf = type => (type.match(/^(Home|Bulk)/) || ['Function'])[0];
  const FITS = { Home: /kg|kilo|கிலோ/i, Bulk: /parcel|pack|பார்சல்/i, Function: /guest|people|pax|kg|kilo|பேர்|கிலோ/i };
  let kind = 'Function';
  const changeType = () => {
    const next = kindOf(f.type.value);
    const clear = next !== kind && f.guests.value && !FITS[next].test(f.guests.value);
    if (clear) f.guests.value = '';
    kind = next;
    syncType();
    if (clear || f.guests.getAttribute('aria-invalid') === 'true') check('guests');
  };
  f.type.addEventListener('change', changeType);
  $$('.go[data-type]').forEach(a => a.addEventListener('click', () => {
    if (a.dataset.type) f.type.value = a.dataset.type;
    else if (/^(Home|Bulk)/.test(f.type.value)) f.type.value = '';
    changeType(); save();
  }));

  /* Keep the enquiry if the phone reloads the page (this tab only) */
  const KEY = 'mdali-enquiry', FIELDS = ['name', 'phone', 'type', 'date', 'guests', 'location', 'pref', 'notes'];
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ picks: picked(), ...Object.fromEntries(FIELDS.map(k => [k, f[k].value])) })); } catch {}
  }
  const restore = () => {
    try {
      const d = JSON.parse(sessionStorage.getItem(KEY));
      if (d) {
        FIELDS.forEach(k => { if (d[k]) f[k].value = d[k]; });
        boxes.forEach(b => { b.checked = d.picks.includes(b.value); });
      }
    } catch {}
    kind = kindOf(f.type.value);
    syncType(); syncPicks(false);
  };
  form.addEventListener('input', save);
  form.addEventListener('change', save);
  addEventListener('pageshow', restore);
  restore();

  /* Action bar: hidden while the hero buttons or the form are on screen */
  const onScreen = new Set();
  const barWatch = new IntersectionObserver(entries => {
    entries.forEach(e => onScreen[e.isIntersecting ? 'add' : 'delete'](e.target));
    bar.classList.toggle('show', onScreen.size === 0);
  });
  [$('.hero-actions'), $('#enquiry')].forEach(el => barWatch.observe(el));

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The pot: opens once on arrival, then on tap. Steam and rice are drawn on a canvas. */
  const pot = $('.pot'), lid = $('.lid'), potBtn = $('.pot-toggle');
  const steam = calm ? null : makeSteam($('#steam'), pot);
  const setPot = open => {
    lid.classList.remove('simmer');
    pot.classList.toggle('sealed', !open);
    potBtn.setAttribute('aria-label', open ? 'Close the pot' : 'Open the pot');
    if (steam) steam.set(open);
  };
  potBtn.addEventListener('click', () => setPot(pot.classList.contains('sealed')));
  if (!calm) {
    pot.classList.add('sealed');
    lid.classList.add('simmer');
    const photo = $('.pot-body img');
    const ready = photo.decode ? photo.decode().catch(() => {}) : Promise.resolve();
    Promise.all([ready, new Promise(r => setTimeout(r, 750))]).then(() => setPot(true));
  }

  function makeSteam(canvas, target) {
    const ctx = canvas.getContext('2d'), hero = canvas.parentElement;
    const puff = document.createElement('canvas');
    puff.width = puff.height = 128;
    const p = puff.getContext('2d'), g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,244,224,.5)');
    g.addColorStop(.45, 'rgba(255,240,215,.18)');
    g.addColorStop(1, 'rgba(255,240,215,0)');
    p.fillStyle = g; p.fillRect(0, 0, 128, 128);

    const COLOURS = ['#fff3d8', '#f6cf7a', '#e9a63c', '#fbe3ab'];
    let puffs = [], grains = [], w = 0, h = 0, cx = 0, cy = 0, r = 0;
    let open = false, visible = true, frame = 0, last = 0, due = 0;
    const rand = (a, b) => a + Math.random() * (b - a);

    const measure = () => {
      const box = hero.getBoundingClientRect(), t = target.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = box.width; h = box.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      r = t.width / 2; cx = t.left - box.left + r; cy = t.top - box.top + r;
    };
    const addPuff = burst => {
      const a = rand(0, Math.PI * 2), d = rand(r * .55, r * .92);
      puffs.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * .8, s: rand(.27, .43) * r, vx: rand(-9, 9), vy: -rand(.18, .34) * r * (burst ? 1.7 : 1), age: 0, life: rand(2.6, 4.4), sway: rand(0, 6) });
    };
    const throwRice = () => {
      for (let i = 0; i < 70; i++) {
        const a = rand(0, Math.PI * 2), v = rand(.5, 2.1) * r;
        grains.push({ x: cx + Math.cos(a) * r * .5, y: cy + Math.sin(a) * r * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r * .7, rot: a, vr: rand(-7, 7), len: rand(.022, .034) * r + 2, c: COLOURS[i % 4], age: 0, life: rand(1.5, 2.6) });
      }
    };
    const draw = now => {
      frame = 0;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      ctx.clearRect(0, 0, w, h);
      due -= dt;
      if (open && due <= 0 && puffs.length < 18) { addPuff(false); due = .2; }
      puffs = puffs.filter(q => (q.age += dt) < q.life);
      for (const q of puffs) {
        const t = q.age / q.life;
        q.x += (q.vx + Math.sin(q.age * 1.6 + q.sway) * 12) * dt; q.y += q.vy * dt;
        const size = q.s * (1 + t * 1.7);
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, t * 1.15)) * .62 * Math.max(0, Math.min(1, (q.y - size * .1) / (r * .3)));
        ctx.drawImage(puff, q.x - size, q.y - size, size * 2, size * 2);
      }
      grains = grains.filter(q => (q.age += dt) < q.life);
      for (const q of grains) {
        q.vy += r * 2.3 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
        ctx.globalAlpha = Math.min(1, (q.life - q.age) * 2.5);
        ctx.fillStyle = q.c;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.len, q.len * .27, q.rot, 0, 6.3); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (visible && (open || puffs.length || grains.length)) next();
    };
    const next = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const wake = () => { last = performance.now(); next(); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(hero);
    new ResizeObserver(measure).observe(hero);
    measure();
    return {
      set(state) {
        open = state; measure();
        if (open) setTimeout(() => { throwRice(); for (let i = 0; i < 9; i++) addPuff(true); wake(); }, 380);
        wake();
      }
    };
  }

  /* Clips: posters load when near, video only when seen. Light files for phones; tap to play on slow data. */
  const clips = $$('video[data-clip]'), playBtn = $('#clips-toggle'), net = navigator.connection;
  let playing = !(calm || net?.saveData || /2g|3g/.test(net?.effectiveType || ''));
  const visible = new Set();
  /* the story video is clipped to nothing until its step, so its frame is watched instead */
  const frameOf = v => v.closest('.stage-pot') || v;
  const syncClips = () => {
    clips.forEach(v => {
      const hiddenStep = v.closest('.stage-pot') && !v.classList.contains('on');
      if (!playing || !visible.has(frameOf(v)) || hiddenStep) { v.pause(); return; }
      if (!v.src) v.src = `${v.dataset.clip}${innerWidth < 640 ? '-phone' : ''}.mp4`;
      v.play().catch(() => {});
    });
    playBtn.textContent = playing ? 'Pause clips' : 'Play clips';
  };
  const posterWatch = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    $$('video', e.target).forEach(v => { v.poster = `${v.dataset.clip}.webp`; });
    $$('img', e.target).forEach(i => { i.loading = 'eager'; });  /* clipped until their step, so lazy loading would fetch them late */
    posterWatch.unobserve(e.target);
  }), { rootMargin: '900px' });
  const clipWatch = new IntersectionObserver(entries => {
    entries.forEach(e => visible[e.isIntersecting ? 'add' : 'delete'](e.target));
    syncClips();
  }, { threshold: .4 });
  [$('.stage'), $('.rail')].forEach(el => posterWatch.observe(el));
  clips.forEach(v => clipWatch.observe(frameOf(v)));
  playBtn.addEventListener('click', () => { playing = !playing; syncClips(); });
  syncClips();

  /* The pot, stage by stage (desktop): the round picture follows the text being read */
  const stages = $$('.stages li'), shots = $$('.stage-pot img, .stage-pot video'), ring = $('.stage-pot .fill');
  const setStage = i => {
    shots.forEach((el, k) => { el.classList.toggle('on', k <= i); });
    ring.style.strokeDashoffset = 100 - (100 * (i + 1)) / stages.length;
    syncClips();
  };
  let stageNow = -1, stageTick = 0;
  const trackStage = () => {
    stageTick = 0;
    const line = innerHeight * .5;
    const i = Math.max(0, stages.filter(li => li.getBoundingClientRect().top <= line).length - 1);
    if (i !== stageNow) { stageNow = i; setStage(i); }
  };
  addEventListener('scroll', () => { stageTick ||= requestAnimationFrame(trackStage); }, { passive: true });
  trackStage();

  /* Extra services: each picture makes its own entrance once, then plays again on hover or when picked */
  if (!calm) {
    const extras = $$('.extra');
    $('.extras').classList.add('will-animate');
    const play = el => {
      el.classList.remove('play');
      void el.offsetWidth;
      el.classList.add('play');
    };
    const extraWatch = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      extraWatch.unobserve(e.target);
      const show = () => { e.target.classList.add('in'); play(e.target); };
      $('img', e.target).decode().then(show, show);  /* never animate a picture that has not arrived */
    }), { threshold: .35 });
    /* a picture hidden for its entrance may be skipped by lazy loading, so it is fetched when near */
    const extraLoad = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      extraLoad.unobserve(e.target);
      $('img', e.target).loading = 'eager';
    }), { rootMargin: '900px' });
    extras.forEach(el => {
      extraLoad.observe(el);
      extraWatch.observe(el);
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && el.classList.contains('in')) play(el); });
      $('input', el).addEventListener('change', e => { if (e.target.checked) play(el); });
    });
  }

  /* Enquiry form: checks the essentials, then opens WhatsApp with the message written */
  const now = new Date();
  f.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const rules = {
    name: v => v ? '' : 'Please enter your name.',
    guests: v => {
      const kind = kindOf(f.type.value), n = parseFloat((v.replace(/,/g, '').match(/\d+(\.\d+)?/) || [])[0]);
      if (!(n > 0)) return { Home: 'Please enter the quantity in KG, such as 2 KG.', Bulk: 'Please enter the number of parcels, such as 100.', Function: 'Please enter a number, such as 300 guests or 5 KG.' }[kind];
      if (kind === 'Home' && n < 1) return 'Home orders start from 1 KG.';
      if (kind === 'Function' && n > 5000 && !/kg|kilo|கிலோ/i.test(v)) return 'We serve up to 5,000 guests at one function. Please call us for a larger one.';
      return '';
    },
    location: v => v ? '' : 'Please enter your venue or town.',
    date: v => !v || v >= f.date.min ? '' : 'This date has passed. Please choose another.',
    phone: v => !v || /^\d{8,15}$/.test(v.replace(/\D/g, '')) ? '' : 'Please enter a valid phone number.'
  };
  const check = key => {
    const msg = rules[key](f[key].value.trim());
    f[key].setAttribute('aria-invalid', Boolean(msg));
    $(`#err-${key}`).textContent = msg;
    return !msg;
  };
  Object.keys(rules).forEach(k => f[k].addEventListener('input', () => f[k].getAttribute('aria-invalid') === 'true' && check(k)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) { f[bad[0]].focus(); return; }
    const val = k => f[k].value.trim();
    const date = f.date.value
      ? new Date(`${f.date.value}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Not decided';
    const message = [
      '*New Catering Enquiry*',
      `Name: ${val('name')}`,
      val('phone') && `Phone: ${val('phone')}`,
      `Occasion: ${f.type.value || 'Not decided'}`,
      `Date: ${date}`,
      `Guests / Qty: ${val('guests')}`,
      `Location: ${val('location')}`,
      `Food: ${f.pref.value || 'Not decided'}`,
      pickedOf(false).length && `Dishes: ${pickedOf(false).join(', ')}`,
      pickedOf(true).length && `Other services: ${pickedOf(true).join(', ')}`,
      val('notes') && `Notes: ${val('notes')}`
    ].filter(Boolean).join('\n');
    const url = waLink(message);
    $('#sent-link').href = url;
    $('#sent').hidden = false;
    const tab = window.open(url, '_blank');
    if (tab) tab.opener = null; else location.href = url;  /* popup blocked, as in some in-app browsers */
    $('#sent').focus({ preventScroll: true });
    $('#sent').scrollIntoView({ block: 'nearest' });
  });

  $('#year').textContent = now.getFullYear();
})();
