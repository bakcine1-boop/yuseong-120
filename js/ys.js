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

  /* route map */
  const stops = $$('.stops li'), pins = $$('.map .pin');
  const setStop = id => {
    stops.forEach(s => s.classList.toggle('on', s.dataset.id === id));
    pins.forEach(p => p.querySelector('circle.ring').setAttribute('r', p.dataset.id === id ? 22 : 0));
  };
  stops.forEach(s => { s.addEventListener('mouseenter', () => setStop(s.dataset.id)); s.addEventListener('click', () => setStop(s.dataset.id)); });
  pins.forEach(p => p.addEventListener('click', () => setStop(p.dataset.id)));
  if (stops[0]) setStop(stops[0].dataset.id);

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

  /* quiz */
  const Q = [
    { q: '1907년 4월 2일, 다섯 사람이 처음 예배를 드린 곳은 어디일까요?', o: ['원동리 이영서의 집', '봉명리 적산가옥', '과수원 예배당'], a: 0, e: '회덕군 현내면 원동리 이영서의 집입니다. 지금의 유성구 상대동이에요.' },
    { q: '창립 이듬해인 1908년, 교회가 마을 사람들을 위해 연 것은 무엇일까요?', o: ['유치원', '야학(한글·한문 강습소)', '무료급식소'], a: 1, e: '야학입니다. 한글과 한문을 가르쳐 글을 모르는 이웃을 도왔어요.' },
    { q: '이도명 전도사의 기념비(1939)를 세운 사람은 누구일까요?', o: ['선교사들', '교회 청년회', '박광희 옹'], a: 2, e: '박광희 옹이 비문을 짓고 비용을 스스로 들여 세웠다고 교회 연혁은 적고 있어요.' },
    { q: '1954년에 문을 열어 1987년까지 33년 동안 아이들을 길러 낸 곳은?', o: ['유성유치원', '성서연구원', '사랑 나눔의 집'], a: 0, e: '유성유치원입니다. 교회 연혁은 ‘대덕군에서 최초의 유치원’이라고 적고 있어요.' },
    { q: '1968년 10월에 봉헌한 흙벽돌 예배당의 넓이는?', o: ['23평', '70평', '403평'], a: 1, e: '70평입니다. 403평은 1986년에 봉헌한 지금의 예배당이에요.' }
  ];
  const qn = $('#qn'), qq = $('#qq'), qo = $('#qo'), qf = $('#qf'), qx = $('#qx');
  if (qq) {
    let i = 0, score = 0, done = false;
    const show = () => {
      const it = Q[i];
      qn.textContent = i + 1; qq.textContent = it.q; qf.textContent = ''; qx.hidden = true; qo.innerHTML = '';
      it.o.forEach((t, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
        b.addEventListener('click', () => {
          const ok = k === it.a; if (ok) score++;
          $$('button', qo).forEach((x, j) => { x.disabled = true; if (j === it.a) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
          qf.textContent = (ok ? '맞았어요. ' : '아쉬워요. ') + it.e;
          qx.hidden = false; qx.textContent = i < Q.length - 1 ? '다음 문제' : '결과 보기';
          qx.focus({ preventScroll: true });
        });
        qo.appendChild(b);
      });
    };
    qx.addEventListener('click', () => {
      if (done) { done = false; i = 0; score = 0; show(); return; }
      if (i < Q.length - 1) { i++; show(); return; }
      qn.textContent = '끝'; qq.textContent = `다섯 문제 중 ${score}문제를 맞혔어요.`;
      qo.innerHTML = ''; qf.textContent = score === 5 ? '120년의 이야기를 잘 알고 있네요. 이 이야기를 다음 세대에게 전해 주세요.' : '페이지 위쪽의 여덟 개의 방을 다시 걸어 보면 답이 모두 있어요.';
      qx.textContent = '처음부터 다시'; done = true;
    });
    show();
  }

  /* countdown */
  const dd = $('#dday');
  if (dd) {
    const target = new Date('2027-04-02T00:00:00+09:00').getTime();
    const days = Math.ceil((target - Date.now()) / 86400000);
    dd.textContent = days > 0 ? days : (days === 0 ? 'D-Day' : '120');
    const lbl = $('#ddayLbl'); if (days <= 0 && lbl) lbl.textContent = '창립 120주년을 맞았습니다';
  }
})();
