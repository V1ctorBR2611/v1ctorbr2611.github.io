// Página do Hookline GP: engrenagens, pistas, garagem, regras, galeria e a pista de treino do gancho.
(function () {
  'use strict';
  var D = window.HOOKLINE || { pistas: [], carros: [], atributos: [], regras: [] };
  var NS = 'http://www.w3.org/2000/svg';
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // ---------------- Engrenagens (o desenho de ui/arte/engrenagem.js do jogo) ----------------
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  defs.innerHTML = '<defs><linearGradient id="hl-latao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".3" stop-color="#ffd75f"/><stop offset=".65" stop-color="#f5ab2c"/><stop offset="1" stop-color="#b96914"/></linearGradient></defs>';
  document.body.appendChild(defs);
  function f(n) { return Math.round(n * 100) / 100; }
  function circulo(r) { return 'M' + f(r) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(-2 * r) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(2 * r) + ' 0z'; }
  function engrenagem(dentes, miolo) {
    var R = 100, raiz = R * (1 - Math.min(0.2, 2.2 / dentes)), passo = Math.PI * 2 / dentes, d = '';
    for (var i = 0; i < dentes; i++) {
      [[raiz, 0], [R, 0.16], [R, 0.44], [raiz, 0.6]].forEach(function (p) {
        var a = i * passo + passo * p[1];
        d += (d ? 'L' : 'M') + f(p[0] * Math.cos(a)) + ' ' + f(p[0] * Math.sin(a));
      });
    }
    d += 'z';
    var h = '<path class="corpo" fill-rule="evenodd" d="' + d + (miolo ? circulo(R * miolo) : circulo(16)) + '"/>';
    h += '<circle class="friso" r="' + f(raiz * 0.9) + '"/>';
    if (!miolo) {
      for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; h += '<circle class="furo" cx="' + f(raiz * 0.55 * Math.cos(a)) + '" cy="' + f(raiz * 0.55 * Math.sin(a)) + '" r="' + f(raiz * 0.14) + '"/>'; }
      h += '<circle class="cubo" r="26"/><circle class="furo" r="11"/>';
    }
    return '<svg viewBox="-104 -104 208 208" aria-hidden="true">' + h + '</svg>';
  }
  document.querySelectorAll('.hl-eng').forEach(function (e) { e.innerHTML = engrenagem(+e.dataset.dentes || 12, +e.dataset.miolo || 0); });

  // ---------------- Pistas ----------------
  var zoom = document.querySelector('.hl-zoom');
  var zoomImg = zoom.querySelector('img'), zoomLeg = zoom.querySelector('figcaption'), ultimoFoco = null;
  function abrirZoom(p) {
    ultimoFoco = document.activeElement;
    zoomImg.src = 'img/pistas/' + p.id + '.webp'; zoomImg.alt = p.nome;
    zoomLeg.innerHTML = ''; zoomLeg.appendChild(document.createTextNode(p.nome)); zoomLeg.appendChild(el('small', null, p.tema));
    zoom.hidden = false; zoom.querySelector('.hl-zoom-fechar').focus();
  }
  function fecharZoom() { zoom.hidden = true; if (ultimoFoco) ultimoFoco.focus(); }
  zoom.addEventListener('click', function (ev) { if (ev.target === zoom || ev.target.closest('.hl-zoom-fechar')) fecharZoom(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !zoom.hidden) fecharZoom(); });
  var mundos = document.querySelector('.hl-mundos');
  D.pistas.forEach(function (p) {
    var li = el('li'), b = el('button'), img = el('img'), s = el('span');
    b.type = 'button'; b.setAttribute('aria-label', p.nome + ', ' + p.tema + ': ver maior');
    img.src = 'img/pistas/' + p.id + '-p.webp'; img.alt = ''; img.loading = 'lazy'; img.width = 512; img.height = 256;
    s.appendChild(el('strong', null, p.nome)); s.appendChild(el('small', null, p.tema));
    b.appendChild(img); b.appendChild(s); li.appendChild(b); mundos.appendChild(li);
    b.addEventListener('click', function () { abrirZoom(p); });
  });

  // ---------------- Garagem ----------------
  var lista = document.querySelector('.hl-carros'), barras = document.querySelector('.hl-barras');
  var nome = document.querySelector('.hl-carro-nome'), classe = document.querySelector('.hl-carro-classe');
  var botoes = [];
  function mostrarCarro(i) {
    var c = D.carros[i];
    botoes.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    nome.textContent = c.nome; classe.textContent = 'Classe ' + c.classe;
    barras.innerHTML = '';
    D.atributos.forEach(function (a, k) {
      var dd = el('dd');
      dd.setAttribute('aria-label', a.nome + ': ' + c.pips[k] + ' de 10');
      for (var n = 0; n < 10; n++) dd.appendChild(el('i', n < c.pips[k] ? 'cheio' : ''));
      barras.appendChild(el('dt', null, a.nome)); barras.appendChild(dd);
    });
  }
  D.carros.forEach(function (c, i) {
    var b = el('button', null, c.nome);
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', function () { mostrarCarro(i); });
    b.addEventListener('keydown', function (ev) {
      var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (d) { var n = (i + d + D.carros.length) % D.carros.length; mostrarCarro(n); botoes[n].focus(); ev.preventDefault(); }
    });
    botoes.push(b); lista.appendChild(b);
  });
  if (D.carros.length) mostrarCarro(Math.max(0, D.carros.findIndex(function (c) { return c.id === 'cunha'; })));

  // ---------------- Regras do Desafio do Dia ----------------
  var regras = document.querySelector('.hl-regras');
  D.regras.forEach(function (r) {
    var a = el('article', 'hl-regra surge');
    a.appendChild(el('h3', null, r.nome)); a.appendChild(el('p', null, r.desc));
    regras.appendChild(a);
  });

  // ---------------- Galeria ----------------
  var itens = [].slice.call(document.querySelectorAll('.hl-gal-miniaturas li'));
  var galImg = document.querySelector('.hl-gal-img'), galNum = document.querySelector('.hl-gal-num');
  var galTit = document.querySelector('.hl-gal-legenda h3'), galTxt = document.querySelector('.hl-gal-legenda p');
  var galAtual = 0, galTimer = null;
  function galIr(n, auto) {
    n = (n + itens.length) % itens.length;
    var li = itens[n];
    galImg.classList.add('trocando');
    setTimeout(function () { galImg.src = li.dataset.tela; galImg.alt = li.dataset.titulo; galImg.classList.remove('trocando'); }, auto === 0 ? 0 : 200);
    galNum.textContent = (n + 1) + ' / ' + itens.length;
    galTit.textContent = li.dataset.titulo; galTxt.textContent = li.dataset.texto;
    itens.forEach(function (x, i) { x.firstChild.setAttribute('aria-current', i === n ? 'true' : 'false'); });
    galAtual = n;
    clearTimeout(galTimer);
    if (!reduz) galTimer = setTimeout(function () { galIr(galAtual + 1, true); }, 6000);
  }
  itens.forEach(function (li, i) {
    var b = el('button'), img = el('img');
    b.type = 'button'; b.setAttribute('aria-label', li.dataset.titulo);
    img.src = li.dataset.tela; img.alt = ''; img.loading = 'lazy';
    b.appendChild(img); li.appendChild(b);
    b.addEventListener('click', function () { galIr(i); });
  });
  document.querySelector('.hl-gal-seta.ant').addEventListener('click', function () { galIr(galAtual - 1); });
  document.querySelector('.hl-gal-seta.prox').addEventListener('click', function () { galIr(galAtual + 1); });
  if (itens.length) galIr(0, 0);

  // ---------------- Pista de treino: o gancho ----------------
  // Mundo de 1000 × 560. A pista é uma curva suave pelos pontos de controle; o muro é a distância
  // ao traçado. O carro acelera sozinho e anda reto; segurando, o cabo prende na torre em mira e o
  // carro gira em volta dela no raio da hora em que prendeu; soltando, sai na tangente.
  var canvas = document.querySelector('.hl-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 1000, H = 560, LARG = 62, RAIO_CARRO = 11, ALCANCE = 270;
  var VMAX = 440, ACEL = 320, TURBO = 150;
  // Pista de estádio: duas retas e uma meia-volta em cada ponta, com uma torre só no centro de cada
  // meia-volta. O traçado vai no sentido da corrida e cada ponto sabe qual é a curva que vem pela
  // frente (`canto`): a torre em mira é sempre a dessa curva.
  var X0 = 100, X1 = 900, Y0 = 95, Y1 = 465, RC = (Y1 - Y0) / 2, YM = (Y0 + Y1) / 2;
  var TORRES = [[X1 - RC, YM], [X0 + RC, YM]];
  var trilha = [], canto = [];
  (function () {
    var PASSO = 8;
    function reta(ax, ay, bx, by, c) {
      var n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / PASSO));
      for (var k = 0; k < n; k++) { trilha.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); canto.push(c); }
    }
    function meiaVolta(c, a0) {
      var t = TORRES[c], n = Math.round(RC * Math.PI / PASSO);
      for (var k = 0; k < n; k++) { var a = a0 - k / n * Math.PI; trilha.push([t[0] + RC * Math.cos(a), t[1] + RC * Math.sin(a)]); canto.push(c); }
    }
    // (y para baixo) embaixo para a direita, meia-volta à direita, em cima para a esquerda, meia-volta à esquerda
    reta(X0 + RC, Y1, X1 - RC, Y1, 0); meiaVolta(0, Math.PI / 2);
    reta(X1 - RC, Y0, X0 + RC, Y0, 1); meiaVolta(1, -Math.PI / 2);
  })();
  var N = trilha.length;
  /** O ponto do traçado mais perto de (x, y): índice, distância, ponto e direção do traçado. */
  function maisPerto(x, y) {
    var melhor = { d: 1e9 };
    for (var i = 0; i < N; i++) {
      var a = trilha[i], b = trilha[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
      var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
      var px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(x - px, y - py);
      if (d < melhor.d) { var l = Math.sqrt(l2); melhor = { d: d, i: i + t, px: px, py: py, tx: dx / l, ty: dy / l }; }
    }
    return melhor;
  }

  var estado, segurando = false, melhorVolta = null, ultimo = 0, visivel = false, rodando = false;
  var elVolta = document.querySelector('.hl-volta'), elTempo = document.querySelector('.hl-tempo'), elMelhor = document.querySelector('.hl-melhor');
  var aviso = document.querySelector('.hl-aviso'), recado = document.querySelector('.hl-recado'), recadoTimer = null;
  function reiniciar() {
    var a = trilha[0], b = trilha[1], h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    estado = { x: a[0] + 20, y: a[1], h: h, v: 0, preso: null, mira: null, cabo: 0, comecou: false, tempo: 0, volta: 0, prog: 0, ultimoIdx: 0,
      rastro: [], turbo: 0, batidas: 0, inicioVolta: 0 };
  }
  reiniciar();
  function formatar(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
  function dizer(txt) { recado.textContent = txt; recado.classList.add('mostra'); clearTimeout(recadoTimer); recadoTimer = setTimeout(function () { recado.classList.remove('mostra'); }, 1100); }

  function escolherMira(e) {
    var m = maisPerto(e.x, e.y), c = canto[Math.floor(m.i) % N], t = TORRES[c];
    return Math.hypot(t[0] - e.x, t[1] - e.y) <= ALCANCE ? c : null;
  }

  function passo(dt) {
    var e = estado;
    if (!e.comecou) { e.mira = escolherMira(e); return; }
    e.tempo += dt;
    var vAlvo = VMAX + (e.turbo > 0 ? TURBO : 0);
    e.turbo = Math.max(0, e.turbo - dt);
    if (e.v < vAlvo) e.v = Math.min(vAlvo, e.v + ACEL * (e.preso != null ? 0.5 : 1) * dt);
    else e.v = Math.max(vAlvo, e.v - 260 * dt);
    e.mira = e.preso != null ? e.preso.i : escolherMira(e);

    if (segurando && e.preso == null && e.mira != null) {
      var t = TORRES[e.mira], rx = e.x - t[0], ry = e.y - t[1];
      var lado = rx * Math.sin(e.h) - ry * Math.cos(e.h) >= 0 ? 1 : -1;
      e.preso = { i: e.mira, r: Math.hypot(rx, ry), a: Math.atan2(ry, rx), lado: lado, desde: e.tempo, giro: 0 };
      e.cabo = 0;
    } else if (!segurando && e.preso != null) {
      soltar(true);
    }
    if (e.preso != null) {
      var p = e.preso, tt = TORRES[p.i], w = e.v / p.r * p.lado;
      p.a += w * dt; p.giro += Math.abs(w * dt);
      e.x = tt[0] + p.r * Math.cos(p.a); e.y = tt[1] + p.r * Math.sin(p.a);
      e.h = p.a + p.lado * Math.PI / 2;
      e.cabo = Math.min(1, e.cabo + dt * 14);
    } else {
      e.x += Math.cos(e.h) * e.v * dt; e.y += Math.sin(e.h) * e.v * dt;
      e.cabo = Math.max(0, e.cabo - dt * 10);
    }
    // muro
    var m = maisPerto(e.x, e.y), lim = LARG - RAIO_CARRO;
    if (m.d > lim) {
      if (e.preso != null) soltar(false);
      var nx = (e.x - m.px) / m.d, ny = (e.y - m.py) / m.d;
      e.x = m.px + nx * (lim - 0.5); e.y = m.py + ny * (lim - 0.5);
      var vx = Math.cos(e.h), vy = Math.sin(e.h), vn = vx * nx + vy * ny;
      var tx = vx - vn * nx, ty = vy - vn * ny, tl = Math.hypot(tx, ty);
      // desliza junto do muro, no sentido da pista
      if (tl < 0.25 || tx * m.tx + ty * m.ty < 0) { tx = m.tx; ty = m.ty; tl = 1; }
      e.h = Math.atan2(ty / tl, tx / tl);
      e.v *= Math.max(0.35, 1 - Math.abs(vn) * 0.9);
      e.turbo = 0;
      if (Math.abs(vn) > 0.3 && e.tempo - (e.ultimaBatida || -9) > 0.4) { e.batidas++; e.ultimaBatida = e.tempo; }
    }
    // progresso e voltas (pelo índice no traçado, que dá a volta em N)
    var di = m.i - e.ultimoIdx;
    if (di > N / 2) di -= N; else if (di < -N / 2) di += N;
    e.prog += di; e.ultimoIdx = m.i;
    if (e.prog >= N * (e.volta + 1)) {
      var tv = e.tempo - e.inicioVolta;
      if (melhorVolta == null || tv < melhorVolta) { melhorVolta = tv; elMelhor.textContent = formatar(tv); dizer('Melhor volta! ' + formatar(tv)); }
      else dizer('Volta ' + formatar(tv));
      e.volta++; e.inicioVolta = e.tempo;
      elVolta.textContent = e.volta + 1;
    }
    e.rastro.push([e.x, e.y]); if (e.rastro.length > 26) e.rastro.shift();
  }
  function soltar(peloJogador) {
    var e = estado, p = e.preso;
    e.preso = null;
    if (!peloJogador || p.giro < 0.6) return;
    var m = maisPerto(e.x, e.y), alinh = Math.cos(e.h) * m.tx + Math.sin(e.h) * m.ty;
    if (alinh > 0.965) { e.turbo = 1.1; dizer('Saída perfeita! Turbo!'); }
  }

  // ---------- desenho ----------
  var escala = 1, dpr = 1;
  function medir() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = canvas.clientWidth || W;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * dpr * H / W);
    escala = canvas.width / W;
  }
  var chao = null;
  function prepararChao() {
    chao = document.createElement('canvas'); chao.width = canvas.width; chao.height = canvas.height;
    var c = chao.getContext('2d');
    c.setTransform(escala, 0, 0, escala, 0, 0);
    var g = c.createRadialGradient(500, 280, 60, 500, 280, 620);
    g.addColorStop(0, '#15404e'); g.addColorStop(1, '#06161d');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // ladrilhos da oficina
    c.strokeStyle = 'rgba(134,241,255,.05)'; c.lineWidth = 1;
    for (var x = 0; x <= W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (var y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    function caminho() { c.beginPath(); trilha.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    caminho(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = LARG * 2 + 34; c.stroke();
    caminho(); c.strokeStyle = '#f3e9d6'; c.lineWidth = LARG * 2 + 16; c.stroke();
    caminho(); c.lineCap = 'butt'; c.setLineDash([16, 16]); c.strokeStyle = '#e0303a'; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
    caminho(); c.strokeStyle = '#2a333b'; c.lineWidth = LARG * 2; c.stroke();
    caminho(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.setLineDash([22, 26]); c.stroke(); c.setLineDash([]);
    // largada: quadriculado atravessando a pista
    var a = trilha[0], b = trilha[1], h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.save(); c.translate(a[0], a[1]); c.rotate(h);
    for (var i = 0; i < 12; i++) for (var k = 0; k < 3; k++) { c.fillStyle = (i + k) % 2 ? '#1b1b1b' : '#f5f5f5'; c.fillRect(k * 10 - 15, -LARG + i * (LARG * 2 / 12), 10, LARG * 2 / 12); }
    c.restore();
  }
  function torre(t, acesa, presa) {
    ctx.save(); ctx.translate(t[0], t[1]);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(4, 6, 24, 0, Math.PI * 2); ctx.fill();
    // engrenagem de latão deitada
    ctx.beginPath();
    for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2, r = i % 2 ? 18 : 23; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = '#d98b1f'; ctx.fill(); ctx.strokeStyle = '#3a1a04'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fillStyle = '#5c3a14'; ctx.fill();
    // lâmpada
    if (acesa) { ctx.shadowColor = '#1fd0f0'; ctx.shadowBlur = presa ? 30 : 20; }
    var g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
    g.addColorStop(0, acesa ? '#e6fdff' : '#cfd9db'); g.addColorStop(1, acesa ? '#1fd0f0' : '#5d6f74');
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
  function desenhar() {
    var e = estado;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!chao || chao.width !== canvas.width) prepararChao();
    ctx.drawImage(chao, 0, 0);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    // rastro
    for (var i = 1; i < e.rastro.length; i++) {
      ctx.strokeStyle = e.turbo > 0 ? 'rgba(134,241,255,' + (i / e.rastro.length * 0.6) + ')' : 'rgba(255,255,255,' + (i / e.rastro.length * 0.18) + ')';
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(e.rastro[i - 1][0], e.rastro[i - 1][1]); ctx.lineTo(e.rastro[i][0], e.rastro[i][1]); ctx.stroke();
    }
    // cabo
    if (e.preso != null || e.cabo > 0) {
      var ti = e.preso != null ? e.preso.i : e.mira;
      if (ti != null) {
        var t = TORRES[ti], k = e.cabo;
        var cx = e.x + (t[0] - e.x) * k, cy = e.y + (t[1] - e.y) * k;
        ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    TORRES.forEach(function (t, i) { torre(t, i === e.mira, e.preso != null && e.preso.i === i); });
    // carro (vermelho, sem piloto, cabine de vidro)
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.h);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.roundRect(-18, -9, 40, 22, 6); ctx.fill();
    if (e.turbo > 0) { ctx.shadowColor = '#1fd0f0'; ctx.shadowBlur = 18; }
    ctx.fillStyle = '#e8262e'; ctx.beginPath(); ctx.roundRect(-20, -11, 40, 22, 6); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff6a5c'; ctx.fillRect(-16, -11, 30, 3);
    ctx.fillStyle = '#9fd8e6'; ctx.beginPath(); ctx.roundRect(-6, -8, 14, 16, 3); ctx.fill();
    ctx.fillStyle = '#1b262c'; ctx.fillRect(-20, -12.5, 8, 3); ctx.fillRect(-20, 9.5, 8, 3); ctx.fillRect(10, -12.5, 8, 3); ctx.fillRect(10, 9.5, 8, 3);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(17, -9, 3, 5); ctx.fillRect(17, 4, 3, 5);
    ctx.restore();
    elTempo.textContent = formatar(e.comecou ? e.tempo - (e.inicioVolta || 0) : 0);
  }

  function quadro(agora) {
    if (!visivel) { rodando = false; return; }
    var dt = Math.min(0.05, (agora - ultimo) / 1000 || 0); ultimo = agora;
    // passos fixos curtos: o giro preso fica estável mesmo com o quadro longo
    var n = Math.ceil(dt / 0.008); for (var i = 0; i < n; i++) passo(dt / n);
    desenhar();
    requestAnimationFrame(quadro);
  }
  function ligar() { if (rodando || !visivel) return; rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }

  function apertar(ev) {
    if (ev) ev.preventDefault();
    segurando = true;
    if (!estado.comecou) { estado.comecou = true; estado.v = 120; estado.inicioVolta = 0; elVolta.textContent = '1'; aviso.classList.add('some'); }
  }
  function largar() { segurando = false; }
  canvas.addEventListener('pointerdown', function (ev) { canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId); apertar(ev); });
  canvas.addEventListener('pointerup', largar);
  canvas.addEventListener('pointercancel', largar);
  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  var noTreino = false;
  new IntersectionObserver(function (es) { es.forEach(function (x) { visivel = x.isIntersecting; noTreino = x.intersectionRatio > 0.5; }); ligar(); }, { threshold: [0, 0.5] }).observe(canvas);
  document.addEventListener('keydown', function (ev) { if ((ev.code === 'Space' || ev.key === ' ') && noTreino && !ev.repeat) { apertar(ev); } });
  document.addEventListener('keyup', function (ev) { if (ev.code === 'Space' || ev.key === ' ') largar(); });
  window.addEventListener('resize', function () { medir(); chao = null; desenhar(); });
  medir(); desenhar();
  window.hooklineTreino = { estado: function () { return estado; }, torres: TORRES, trilha: trilha, largura: LARG, passo: passo, desenhar: desenhar,
    segurar: function (v) { if (v) apertar(); else largar(); } };
})();
