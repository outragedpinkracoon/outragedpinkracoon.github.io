// The Questionable Advent. Any door opens any time; today (UK time) is highlighted.
// Preview another date with ?today=2026-12-07
(() => {
  const root = document.querySelector('.advent');
  if (!root) return;
  const year = Number(root.dataset.year);
  const status = root.querySelector('.advent-status');
  const storeKey = `questionable-advent-${year}`;

  const londonToday = () => {
    const override = new URLSearchParams(location.search).get('today');
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) {
      const [y, m, d] = override.split('-').map(Number);
      return { y, m, d };
    }
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).map(p => [p.type, Number(p.value)])
    );
    return { y: parts.year, m: parts.month, d: parts.day };
  };

  const today = londonToday();
  const daysOpen = today.y > year ? 24 : today.y < year || today.m < 12 ? 0 : Math.min(today.d, 24);
  const isToday = n => today.y === year && today.m === 12 && today.d === n;

  let opened = new Set();
  try { opened = new Set(JSON.parse(localStorage.getItem(storeKey) || '[]')); } catch {}
  const save = () => { try { localStorage.setItem(storeKey, JSON.stringify([...opened])); } catch {} };

  const say = text => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = text; }); };

  // Every door opens whenever. Opening one early just earns a look.
  const earlyLines = [
    'Planning ahead. Very organised.',
    'Peeking. Fine. I saw nothing.',
    'Advent is about waiting. Apparently not for you.',
    'Bold. I respect it.',
  ];
  // Only the odd peek gets a comment, so it stays a surprise.
  const noteOn = [1, 5, 12, 20];
  let early = 0;
  const isFuture = n => daysOpen < n;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let audio;
  const honk = () => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      [0, 0.22].forEach(offset => {
        const osc = audio.createOscillator();
        const filter = audio.createBiquadFilter();
        const gain = audio.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(330, t + offset);
        osc.frequency.exponentialRampToValueAtTime(270, t + offset + 0.18);
        filter.type = 'bandpass'; filter.frequency.value = 900; filter.Q.value = 2;
        gain.gain.setValueAtTime(0.0001, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.35, t + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.18);
        osc.connect(filter).connect(gain).connect(audio.destination);
        osc.start(t + offset); osc.stop(t + offset + 0.2);
      });
    } catch {}
  };

  const noteEl = document.createElement('span');
  noteEl.className = 'door-note';
  noteEl.setAttribute('aria-hidden', 'true');
  root.append(noteEl);
  const note = (door, text) => {
    noteEl.textContent = text;
    const box = root.getBoundingClientRect();
    const r = door.getBoundingClientRect();
    const w = noteEl.offsetWidth;
    const h = noteEl.offsetHeight;
    const pad = 8;
    const minLeft = pad - box.left;
    const maxLeft = document.documentElement.clientWidth - pad - w - box.left;
    const left = Math.max(minLeft, Math.min(r.left + r.width / 2 - w / 2 - box.left, maxLeft));
    noteEl.style.left = `${left}px`;
    noteEl.style.top = `${r.top - box.top - h * 0.7}px`;
    noteEl.classList.add('is-showing');
    clearTimeout(noteEl.hideTimer);
    noteEl.hideTimer = setTimeout(() => noteEl.classList.remove('is-showing'), 2600);
  };

  root.querySelectorAll('.door').forEach(door => {
    const n = Number(door.dataset.day);
    const prompt = door.querySelector('.door-prompt').textContent;
    const setOpen = open => {
      door.classList.toggle('is-open', open);
      door.setAttribute('aria-expanded', String(open));
      door.setAttribute('aria-label', open ? `Day ${n}: ${prompt}` : `Day ${n}`);
    };

    if (isToday(n)) door.classList.add('is-today');
    if (opened.has(n)) setOpen(true);

    door.addEventListener('click', () => {
      const open = !door.classList.contains('is-open');
      setOpen(open);
      if (open) {
        opened.add(n);
        say(`Day ${n}: ${prompt}.`);
        if (isFuture(n)) {
          early += 1;
          const which = noteOn.indexOf(early);
          if (which !== -1) note(door, earlyLines[which]);
        }
        if (n === 7) {
          honk();
          if (!reducedMotion.matches) {
            const slot = door.closest('.door-slot');
            slot.classList.remove('is-honking'); void slot.offsetWidth; slot.classList.add('is-honking');
          }
        }
      } else {
        opened.delete(n);
      }
      save();
    });
  });

  const reset = root.querySelector('.advent-reset');
  reset?.addEventListener('click', () => {
    root.querySelectorAll('.door.is-open').forEach(door => {
      const n = door.dataset.day;
      door.classList.remove('is-open');
      door.setAttribute('aria-expanded', 'false');
      door.setAttribute('aria-label', `Day ${n}`);
    });
    opened.clear();
    early = 0;
    save();
    say('All doors shut. Nobody saw anything.');
  });

  // The list link (or arriving at #the-list) opens the list as well as jumping to it.
  const list = root.querySelector('#the-list');
  const openList = () => { if (list) list.open = true; };
  root.querySelector('.advent-list-link')?.addEventListener('click', openList);
  if (location.hash === '#the-list') openList();

  const copy = root.querySelector('.copy-tag');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.tag);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Copy failed, sorry';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
  });
})();
