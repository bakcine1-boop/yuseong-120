(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav */
  const nav = $('#nav');
  const darkSecs = $$('.ledger, .voices, .epi, footer');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  function onScroll() {
    const probe = 40;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    nav.classList.toggle('dark', overDark);
    nav.classList.toggle('solid', !overDark && scrollY > 30);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mobile menu */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* reveal */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rvs.forEach(el => io.observe(el));
  }

  /* places: 지도 핀과 이야기 연결 */
  const places = $$('.place'), pins = $$('.map .pin');
  const setStop = id => {
    places.forEach(s => s.classList.toggle('on', s.dataset.id === id));
    pins.forEach(p => { p.classList.toggle('on', p.dataset.id === id); p.querySelector('circle.ring').setAttribute('r', p.dataset.id === id ? 28 : 0); });
  };
  if (places.length) {
    const pio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStop(e.target.dataset.id); }), { rootMargin: '-45% 0px -50% 0px' });
    places.forEach(p => pio.observe(p));
    pins.forEach(p => p.addEventListener('click', () => { const t = document.getElementById(p.dataset.id); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }));
    setStop('p1');
  }

  /* youtube */
  $$('.yt').forEach(b => {
    const go = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on');
      const f = document.createElement('iframe');
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label') || '영상';
      f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      b.innerHTML = ''; b.appendChild(f);
    };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  /* 비문 열한 글자 */
  const CH = [
    ['傳', '전할 전', '전하다. 복음을 전하는 사람이라는 뜻의 첫 글자입니다.'],
    ['道', '길 도', '길, 가르침. 傳道는 ‘가르침을 전한다’, 곧 복음을 전한다는 말입니다.'],
    ['師', '스승 사', '스승. 傳道師는 복음을 전하는 사람, 전도사입니다.'],
    ['李', '오얏 리(이)', '성씨 이(李). 여기서부터 이름입니다.'],
    ['道', '길 도', '이름의 가운데 글자. 傳道의 道와 같은 글자예요. 찾았나요?'],
    ['明', '밝을 명', '밝다. 이름 이도명(李道明)의 마지막 글자입니다.'],
    ['先', '먼저 선', '먼저. 先生은 ‘먼저 난 사람’, 존경하는 어른을 부르는 말입니다.'],
    ['生', '날 생', '나다, 살다. 先生 두 글자로 그를 높여 불렀습니다.'],
    ['記', '기록할 기', '적다, 기록하다. 記念은 ‘적어 두고 마음에 새긴다’는 뜻입니다.'],
    ['念', '생각 념', '생각하다. 記念은 오늘 말로 ‘기념’입니다.'],
    ['碑', '비석 비', '비석. 돌에 새겨 세운 기록입니다.']
  ];
  const col = $('#insCol');
  if (col) {
    const seen = new Set();
    const icCh = $('#icCh'), icRd = $('#icRd'), icTx = $('#icTx'), insN = $('#insN');
    CH.forEach((c, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.type = 'button'; b.textContent = c[0];
      b.setAttribute('aria-label', `${i + 1}번째 글자 ${c[0]}, ${c[1]}`);
      b.addEventListener('click', () => {
        seen.add(i); b.classList.add('read');
        $$('button', col).forEach(x => x.classList.toggle('cur', x === b));
        icCh.textContent = c[0]; icRd.textContent = c[1]; icTx.textContent = c[2];
        insN.textContent = seen.size;
        if (seen.size === CH.length) {
          icRd.textContent = '傳道師 李道明 先生 記念碑';
          icTx.textContent = '“복음을 전한 이도명 선생을 기억하는 비.” 1939년 박광희 옹이 비문을 짓고 비용을 스스로 들여 교회 땅에 세웠다고 교회 연혁은 적습니다. 열한 글자를 모두 읽었어요.';
          $('.ins-card').classList.add('done');
        }
      });
      li.appendChild(b); col.appendChild(li);
    });
  }

  /* countdown: 한국 시간 자정 기준 날짜 차이 */
  const dd = $('#dday');
  if (dd) {
    const kst = new Date(Date.now() + 9 * 3600e3);
    const today0 = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
    const target0 = Date.UTC(2027, 3, 2);
    const days = Math.round((target0 - today0) / 864e5);
    const lbl = $('#ddayLbl');
    if (days > 0) dd.textContent = days;
    else if (days === 0) { dd.textContent = '오늘'; dd.nextElementSibling.textContent = ''; if (lbl) lbl.textContent = '창립 만 120년이 되는 날'; }
    else { dd.parentElement.textContent = '2027년 4월 2일, 창립 120주년을 맞았습니다.'; }
  }
})();
