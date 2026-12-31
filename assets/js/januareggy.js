// Januar-eggy. One polaroid lands per day (UK time). Preview with ?today=2027-01-15
(() => {
  const root = document.querySelector('.eggy');
  if (!root) return;
  const year = Number(root.dataset.year);
  const override = new URLSearchParams(location.search).get('today');
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(override || '')
    ? override
    : new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  const [y, m, d] = iso.split('-').map(Number);
  // Before January there is still one egg out, so the table is never bare.
  const landed = y > year || (y === year && m > 1) ? 31 : y < year ? 1 : d;

  const snaps = [...root.querySelectorAll('.snap')];
  const more = root.querySelector('.eggy-more');
  snaps.forEach(snap => {
    const n = Number(snap.dataset.day);
    snap.hidden = n > landed;
    if (n === landed && landed < 31) snap.classList.add('is-fresh');
  });
  if (landed < 31) {
    more.hidden = false;
    more.querySelector('.eggy-count').textContent = `${31 - landed} eggs still in the box.`;
  }
  more.querySelector('.eggy-all').addEventListener('click', () => {
    const first = snaps.find(s => s.hidden);
    snaps.forEach(s => { s.hidden = false; });
    more.hidden = true;
    first?.querySelector('button').focus();
  });

  const big = root.querySelector('.eggy-big');
  snaps.forEach(snap => snap.querySelector('button').addEventListener('click', () => {
    const prompt = snap.querySelector('.snap-prompt').textContent;
    const img = big.querySelector('img');
    img.src = snap.querySelector('img').src;
    img.alt = `Reference photo for ${prompt}`;
    big.querySelector('h2').textContent = `${snap.dataset.day} Jan: ${prompt}`;
    big.querySelector('p').innerHTML = snap.querySelector('.snap-credit').innerHTML;
    big.showModal();
  }));
  big.addEventListener('click', e => { if (e.target === big) big.close(); });
})();
