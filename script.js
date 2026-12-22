const $ = s => document.querySelector(s), sik = (a, x, b) => Math.max(a, Math.min(b, x));
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Ana sayfa: harf panosu döner, uçak parmağı izler
const baslik = $('.pist h1');
if (baslik) {
  const harf = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', yazi = baslik.dataset.yazi.split('|');
  const kutular = [];
  yazi.forEach(s => { const d = document.createElement('span'); d.className = 'satir'; d.ariaHidden = 'true';
    [...s].forEach(h => { const k = document.createElement('span'); k.className = 'kapak'; k.textContent = sakin ? h : 'A'; d.append(k); kutular.push([k, h]); }); baslik.append(d); });
  if (!sakin) kutular.forEach(([k, h], i) => { let n = 0; const son = 7 + i * 2;
    const z = setInterval(() => { k.classList.remove('don'); void k.offsetWidth; k.classList.add('don');
      if (++n >= son) { k.textContent = h; clearInterval(z); } else k.textContent = harf[Math.floor(Math.random() * harf.length)]; }, 75); });
  const pist = $('.pist'), jet = $('.jet'); let eski = 0, don;
  pist.addEventListener('pointermove', e => {
    const r = pist.getBoundingClientRect(), y = sik(-.16, (e.clientY - r.top) / r.height - .58, .2) * r.height;
    jet.style.transform = `translate(-50%,calc(-50% + ${y}px)) rotate(${sik(-9, (y - eski) * .5, 9)}deg)`; eski = y;
    clearTimeout(don); don = setTimeout(() => jet.style.transform = `translate(-50%,calc(-50% + ${y}px))`, 220);
  });
}

// Rüzgâr tüneli
const tunel = $('.tunel svg');
if (tunel) {
  const kanat = $('#kanat'), hiz = $('#hiz'), aci = $('#aci'), cizgiler = [...document.querySelectorAll('.hava')], ok = $('#kaldirma');
  let kay = 0, once = performance.now();
  const ciz = z => {
    const v = +hiz.value, a = +aci.value, dt = Math.min(.05, (z - once) / 1000); once = z;
    if (!sakin) kay -= v * 1.5 * dt;
    const stall = a > 15;
    cizgiler.forEach((c, i) => {
      const y0 = 34 + i * 34, u = y0 - 172, ust = u < 0, yakin = Math.exp(-Math.abs(u) / 75);
      let d = '';
      for (let x = -40; x <= 840; x += 20) {
        const tum = Math.exp(-(((x - 390) / 135) ** 2)), arka = 1 / (1 + Math.exp(-(x - 470) / 45));
        let y = y0 + (ust ? -1 : 1) * yakin * tum * (ust ? 40 + a * 1.2 : 26 + a * 1.1) + arka * yakin * (stall ? 6 : a * 3.2);
        if (stall && ust && arka > .3) y += Math.sin(x / 19 + kay / 40 + i) * 17 * yakin * arka;
        d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      c.setAttribute('d', d); c.style.strokeDashoffset = kay * (ust ? 1.15 : .95);
    });
    kanat.setAttribute('transform', `rotate(${a} 390 172)`);
    const cl = stall ? Math.max(.5, 1.7 - (a - 15) * .3) : .25 + a * .097, L = cl * (v / 300) ** 2, boy = sik(0, L * 80, 138);
    ok.setAttribute('d', `M390 ${160}V${160 - boy}`); $('#uc').setAttribute('transform', `translate(390 ${160 - boy})`);
    $('#hizd').textContent = v + ' km/sa'; $('#acid').textContent = a + '°';
    const m = stall ? 'Tutunma kaybı: hava kanadın üstünden koptu, kaldırma düştü. Pilot burnu indirip açıyı azaltır.'
      : L < .45 ? 'Kaldırma az. Uçak havalanmak için daha hızlı gitmeli ya da burnunu biraz kaldırmalı.'
      : 'Kanat havayı aşağı itiyor, hava da kanadı yukarı itiyor. Üstteki hava daha hızlı, basıncı daha düşük.';
    if ($('#sonuc').textContent !== m) $('#sonuc').textContent = m;
    requestAnimationFrame(ciz);
  };
  requestAnimationFrame(ciz);
}

// Tarihçe: uçaklar görününce yandan gelir, küçük uçak yolu izler
const cizgi = $('.cizgi');
if (cizgi) {
  const g = new IntersectionObserver(l => l.forEach(x => x.isIntersecting && x.target.classList.add('geldi')), {threshold: .25});
  document.querySelectorAll('.olay').forEach(o => g.observe(o));
  const git = () => { const r = cizgi.getBoundingClientRect(); $('.gezgin').style.transform = `translateY(${sik(10, innerHeight * .45 - r.top, r.height - 80)}px)`; };
  addEventListener('scroll', git, {passive: true}); addEventListener('resize', git); git();
}

// Uçuş: kaydırdıkça uçak rotada ilerler
const rota = $('#rota');
if (rota) {
  const boy = rota.getTotalLength(), ucak = $('#ucak'), as = [...document.querySelectorAll('.asama')], iz = $('#iz');
  const YUK = [0, 0, 4500, 11000, 3000, 0], HIZ = [25, 270, 600, 850, 450, 230], YER = [0, .2, .38, .54, .8, 1];
  iz.style.strokeDasharray = boy;
  const git = () => {
    const tepe = innerHeight * .56, ilk = as[0].getBoundingClientRect().top, son = as[5].getBoundingClientRect().top;
    const t = sik(0, (tepe - ilk) / (son - ilk) * 5, 5), i = Math.min(4, Math.floor(t)), f = t - i, ara = d => d[i] + (d[i + 1] - d[i]) * f;
    const u = ara(YER) * boy, p = rota.getPointAtLength(u), a = rota.getPointAtLength(Math.max(0, u - 4)), b = rota.getPointAtLength(Math.min(boy, u + 4));
    ucak.setAttribute('transform', `translate(${p.x} ${p.y - 9}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 57.3}) scale(1.15)`);
    iz.style.strokeDashoffset = boy - u;
    $('#yuk').textContent = Math.round(ara(YUK) / 100) * 100 + ' m'; $('#sur').textContent = Math.round(ara(HIZ) / 10) * 10 + ' km/sa';
  };
  addEventListener('scroll', git, {passive: true}); addEventListener('resize', git); git();
}

// İletişim: biniş kartı yazdıkça dolar, gönderilince kâğıt uçak havalanır
const form = $('form');
if (form) {
  const yenile = () => {
    $('#k-ad').textContent = form.ad.value || 'Adın burada';
    $('#k-konu').textContent = form.konu.value; $('#k-mesaj').textContent = form.mesaj.value || 'Mesajın burada görünecek.';
  };
  const kutla = () => {
    const r = form.querySelector('button').getBoundingClientRect();
    document.body.insertAdjacentHTML('beforeend', `<svg class="kagit" style="left:${r.left}px;top:${r.top - 40}px" viewBox="0 0 90 70"><path d="M2 34L88 4L58 64L36 44Z" fill="#fff" stroke="#0f2f5f" stroke-width="3" stroke-linejoin="round"/><path d="M88 4L36 44V66L46 53" fill="#ffc71f" stroke="#0f2f5f" stroke-width="3" stroke-linejoin="round"/></svg>`);
    const k = document.body.lastElementChild; k.onanimationend = () => k.remove();
  };
  $('#k-tarih').textContent = new Date().toLocaleDateString('tr-TR', {day: 'numeric', month: 'long'});
  form.oninput = yenile; yenile();
  form.onsubmit = async e => {
    e.preventDefault(); const dugme = form.querySelector('button'), soz = $('#sonuc2');
    dugme.disabled = true; soz.textContent = 'Gönderiliyor…';
    try {
      // Netlify Forms: site yayındayken mesajlar Netlify panelindeki Forms bölümüne düşer
      const y = await fetch('/', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams(new FormData(form)).toString()});
      if (!y.ok) throw 0;
      soz.textContent = 'Mesajın gönderildi, teşekkürler.'; kutla(); form.reset(); yenile();
    } catch { soz.textContent = 'Mesaj gönderilemedi. Form, site Netlify’da yayınlanıp form algılama açılınca çalışır.'; }
    dugme.disabled = false;
  };
}
