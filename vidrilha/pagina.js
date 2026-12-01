// Página do Vidrilha. Cores, ilhas e oficinas vêm do próprio jogo (dados.js, gerado por
// ferramentas/vidrilha-midia.mjs); as bolinhas são os retratos do shader de vidro do jogo.
(function () {
  'use strict';
  var D = window.VIDRILHA;
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var corPorId = {};
  D.cores.forEach(function (c) { corPorId[c.id] = c; });
  function num(n) { return Number(n).toLocaleString('pt-BR'); }
  function srcBola(id) { return 'img/bolinha-' + id + '.webp'; }

  // ======================= Experimente: uma fase de separar cores =======================
  var CAP = 4, NCORES = 4, NVAZIOS = 2;
  var caixa = document.querySelector('.vd-tubos'), bancada = document.querySelector('.vd-bancada');
  var placar = document.querySelector('.vd-jogadas'), bDesfazer = document.querySelector('.vd-desfazer');
  var vitoria = document.querySelector('.vd-vitoria'), vitoriaTxt = document.querySelector('.vd-vitoria-txt');
  var tubos = [], els = [], erguido = -1, historico = [], jogadas = 0, ocupado = false;

  function embaralhar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function completo(t) { return t.length === CAP && t.every(function (c) { return c === t[0]; }); }
  function pode(de, para, ts) {
    var a = ts[de], b = ts[para];
    if (de === para || !a.length || b.length >= CAP || completo(a)) return false;
    return !b.length || b[b.length - 1] === a[a.length - 1];
  }
  // a fase sorteada só vale se tiver solução (busca em profundidade com memória)
  function temSolucao(ini) {
    var vistos = {}, pilha = [ini.map(function (t) { return t.slice(); })], passos = 0;
    while (pilha.length && passos++ < 60000) {
      var ts = pilha.pop();
      if (ts.every(function (t) { return !t.length || completo(t); })) return true;
      var chave = ts.map(function (t) { return t.join(','); }).sort().join('|');
      if (vistos[chave]) continue; vistos[chave] = 1;
      for (var i = 0; i < ts.length; i++) for (var j = 0; j < ts.length; j++) {
        if (!pode(i, j, ts)) continue;
        var uni = ts[i].every(function (c) { return c === ts[i][0]; });
        if (uni && !ts[j].length) continue; // mover um tubo de uma cor só para um vazio não muda nada
        var n = ts.map(function (t) { return t.slice(); }); n[j].push(n[i].pop()); pilha.push(n);
      }
    }
    return false;
  }
  function sortear() {
    for (var tent = 0; tent < 200; tent++) {
      var cores = embaralhar(D.cores.map(function (c) { return c.id; })).slice(0, NCORES);
      var bolas = []; cores.forEach(function (c) { for (var k = 0; k < CAP; k++) bolas.push(c); });
      embaralhar(bolas);
      var ts = []; for (var i = 0; i < NCORES; i++) ts.push(bolas.slice(i * CAP, (i + 1) * CAP));
      for (var v = 0; v < NVAZIOS; v++) ts.push([]);
      if (ts.some(function (t) { return t.length && t.every(function (c) { return c === t[0]; }); })) continue;
      if (temSolucao(ts)) return ts;
    }
    return ts;
  }
  function rotulo(i) {
    var t = tubos[i];
    els[i].setAttribute('aria-label', 'Tubo ' + (i + 1) + (t.length ? ': ' + t.map(function (c) { return corPorId[c].nome; }).join(', ') + ' (de baixo para cima)' : ': vazio') + (completo(t) ? ', fechado' : ''));
  }
  function atualizarPlacar() {
    placar.textContent = jogadas + (jogadas === 1 ? ' jogada' : ' jogadas');
    bDesfazer.disabled = !historico.length || ocupado;
  }
  function novaFase() {
    tubos = sortear(); historico = []; jogadas = 0; erguido = -1; ocupado = false;
    caixa.innerHTML = ''; els = [];
    vitoria.hidden = true; bancada.classList.remove('venceu');
    tubos.forEach(function (t, i) {
      var b = el('button', 'vd-tubo', '<span class="vd-rolha" aria-hidden="true"></span><span class="vd-tubo-vidro" aria-hidden="true"></span>');
      b.type = 'button';
      t.forEach(function (c) { b.appendChild(bola(c)); });
      b.addEventListener('click', function () { tocar(i); });
      caixa.appendChild(b); els.push(b); rotulo(i);
    });
    atualizarPlacar();
  }
  function bola(c) { var im = el('img', 'vd-b'); im.src = srcBola(c); im.alt = ''; im.draggable = false; return im; }
  function bolasDe(i) { return els[i].querySelectorAll('.vd-b'); }
  function erguer(i) {
    erguido = i;
    var bs = bolasDe(i), topo = bs[bs.length - 1];
    topo.style.setProperty('--sobe', (CAP - tubos[i].length + 1.15).toFixed(2));
    topo.classList.add('erguida'); els[i].classList.add('ativo');
  }
  function baixar() {
    if (erguido < 0) return;
    var bs = bolasDe(erguido); if (bs.length) bs[bs.length - 1].classList.remove('erguida');
    els[erguido].classList.remove('ativo'); erguido = -1;
  }
  function tremer(i) { var e = els[i]; e.classList.remove('treme'); void e.offsetWidth; e.classList.add('treme'); }

  // move a bolinha de verdade (o mesmo <img>) e anima o voo com FLIP: sobe, atravessa e pousa
  function mover(de, para, depois) {
    var bs = bolasDe(de), b = bs[bs.length - 1];
    var ini = b.getBoundingClientRect();
    b.style.transition = 'none';
    b.classList.remove('erguida'); els[de].classList.remove('ativo');
    tubos[para].push(tubos[de].pop());
    els[para].appendChild(b);
    var fim = b.getBoundingClientRect(); void b.offsetWidth; b.style.transition = '';
    var tubo = els[para].getBoundingClientRect();
    var dx = ini.left - fim.left, dy = ini.top - fim.top, alto = (tubo.top - fim.height * 1.15) - fim.top;
    rotulo(de); rotulo(para);
    if (reduz || !b.animate) { depois(); return; }
    ocupado = true;
    var a = b.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px)' },
      { transform: 'translate(0px,' + Math.min(alto, dy) + 'px)', offset: 0.55 },
      { transform: 'translate(0,0)' }
    ], { duration: 430, easing: 'cubic-bezier(.3,.7,.4,1)' });
    a.onfinish = function () { ocupado = false; b.classList.remove('pousa'); void b.offsetWidth; b.classList.add('pousa'); depois(); };
  }
  function fechar(i) {
    els[i].style.setProperty('--brilho', corPorId[tubos[i][0]].casca);
    els[i].classList.add('fechado');
    if (reduz) return;
    for (var k = 0; k < 9; k++) {
      var f = el('i', 'vd-caco');
      f.style.cssText = '--x:' + ((Math.random() - 0.5) * 120).toFixed(0) + 'px;--y:' + (-40 - Math.random() * 70).toFixed(0) + 'px;--r:' + (Math.random() * 360).toFixed(0) + 'deg;background:' + corPorId[tubos[i][0]].casca;
      els[i].appendChild(f);
      setTimeout(function (f) { f.remove(); }.bind(null, f), 900);
    }
  }
  function conferir(para) {
    if (completo(tubos[para])) fechar(para);
    if (tubos.every(function (t) { return !t.length || completo(t); })) {
      vitoriaTxt.textContent = 'Em ' + jogadas + (jogadas === 1 ? ' jogada.' : ' jogadas.') + ' No jogo são ' + num(D.ilhas[D.ilhas.length - 1].ate) + ' fases como esta, com cada vez mais cores e novidades.';
      setTimeout(function () { bancada.classList.add('venceu'); vitoria.hidden = false; vitoria.querySelector('button').focus({ preventScroll: true }); }, reduz ? 0 : 500);
    }
    atualizarPlacar();
  }
  function tocar(i) {
    if (ocupado || !vitoria.hidden) return;
    if (erguido < 0) {
      if (!tubos[i].length || completo(tubos[i])) { tremer(i); return; }
      erguer(i); return;
    }
    if (erguido === i) { baixar(); return; }
    if (!pode(erguido, i, tubos)) { baixar(); tremer(i); return; }
    var de = erguido; erguido = -1;
    historico.push([de, i]); jogadas++;
    mover(de, i, function () { conferir(i); });
    atualizarPlacar();
  }
  bDesfazer.addEventListener('click', function () {
    if (ocupado || !historico.length) return;
    baixar();
    var m = historico.pop();
    els[m[1]].classList.remove('fechado');
    jogadas = Math.max(0, jogadas - 1);
    mover(m[1], m[0], function () { atualizarPlacar(); });
    atualizarPlacar();
  });
  document.querySelector('.vd-nova').addEventListener('click', novaFase);
  document.querySelector('.vd-de-novo').addEventListener('click', novaFase);
  novaFase();

  // ======================= Cores: vitrine com o desenho de cada uma =======================
  var vitrine = document.querySelector('.vd-vitrine'), dImg = document.querySelector('.vd-cor-img');
  var dNome = document.querySelector('.vd-cor-nome'), dDes = document.querySelector('.vd-cor-desenho'), dCaixa = document.querySelector('.vd-cor-destaque');
  var corAtual = 0, girando = null;
  D.cores.forEach(function (c, k) {
    var li = el('li'), b = el('button', '', '<img src="' + srcBola(c.id) + '" alt="" loading="lazy"><span>' + esc(c.nome) + '</span>');
    b.type = 'button'; b.setAttribute('aria-label', c.nome + ', desenho ' + c.desenho);
    b.addEventListener('click', function () { parar(); mostrarCor(k); });
    li.appendChild(b); vitrine.appendChild(li);
  });
  function mostrarCor(k) {
    var c = D.cores[k]; corAtual = k;
    dImg.src = srcBola(c.id); dNome.textContent = c.nome; dDes.textContent = 'Desenho: ' + c.desenho;
    dCaixa.style.setProperty('--c', c.casca);
    dImg.classList.remove('troca'); void dImg.offsetWidth; dImg.classList.add('troca');
    Array.prototype.forEach.call(vitrine.querySelectorAll('button'), function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
  }
  function parar() { if (girando) { clearInterval(girando); girando = null; } }
  mostrarCor(0);
  if (!reduz && 'IntersectionObserver' in window) {
    var mexeu = false;
    vitrine.addEventListener('pointerdown', function () { mexeu = true; parar(); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !girando && !mexeu) girando = setInterval(function () { mostrarCor((corAtual + 1) % D.cores.length); }, 2200);
        else if (!e.isIntersecting) parar();
      });
    }, { threshold: 0.4 }).observe(vitrine);
  }

  // ======================= Arquipélago =======================
  var arq = document.querySelector('.vd-arquipelago');
  D.ilhas.forEach(function (il, k) {
    var pecas = il.oficina.slice(0, 3).join(', ') + (il.oficina.length > 3 ? ' e mais ' + (il.oficina.length - 3) : '');
    var li = el('li', 'vd-ilha surge',
      '<div class="vd-ilha-janela" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<div class="vd-ilha-info"><span class="vd-ilha-num">Ilha ' + (k + 1) + ' · fases ' + num(il.de) + '–' + num(il.ate) + '</span>' +
      '<h3>' + esc(il.nome) + '</h3>' +
      '<span class="vd-ilha-novo">' + esc(il.estreia) + '</span>' +
      '<p><b>Oficina:</b> ' + esc(pecas) + '</p>' +
      '<p><b>Som:</b> ' + esc(il.som) + '</p></div>');
    li.style.setProperty('--j1', il.janela[0]); li.style.setProperty('--j2', il.janela[1]);
    li.style.setProperty('--bk', il.bokeh); li.style.setProperty('--luz', il.luz);
    arq.appendChild(li);
  });
  var mar = el('li', 'vd-ilha vd-ilha-mar surge',
    '<div class="vd-ilha-janela" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<div class="vd-ilha-info"><span class="vd-ilha-num">Depois da fase ' + num(D.ilhas[D.ilhas.length - 1].ate) + '</span><h3>Mar Aberto</h3>' +
    '<span class="vd-ilha-novo">Fases novas sem fim</span><p>Terminou o arquipélago? O vidro continua soprando fases novas para sempre.</p></div>');
  arq.appendChild(mar);
  document.querySelector('.vd-ilhas-resumo').textContent = 'Hoje são ' + num(D.ilhas[D.ilhas.length - 1].ate) + ' fases em ' + D.ilhas.length + ' ilhas, cada uma com luz, música, clima e oficina próprios. E depois, o Mar Aberto.';
  // ======================= Galeria: celular em destaque, legenda e miniaturas =======================
  var gal = document.querySelector('.vd-gal');
  if (gal) {
    var telas = Array.prototype.map.call(gal.querySelectorAll('.vd-gal-dados li'), function (li) {
      return { src: li.dataset.tela, titulo: li.querySelector('strong').textContent, texto: li.querySelector('span').textContent };
    });
    var BRILHO = ['#7fe3ff', '#ff9a3c', '#c78bff', '#4cc4ff', '#ffc46b', '#ff7ab8', '#9fe8d0', '#ffb35a'];
    var imgs = gal.querySelectorAll('.vd-gal-img'), cel = gal.querySelector('.vd-gal-cel'), leg = gal.querySelector('.vd-gal-legenda');
    var minis = gal.querySelectorAll('.vd-gal-miniaturas button'), gAtual = 0, frente = 0, tempo = null, TEMPO = 5000;
    gal.style.setProperty('--tempo', TEMPO + 'ms');
    function mostrarTela(k) {
      k = (k + telas.length) % telas.length;
      var t = telas[k];
      if (k !== gAtual) {
        var nova = imgs[1 - frente], velha = imgs[frente];
        nova.src = t.src; nova.alt = t.titulo + ': ' + t.texto; nova.removeAttribute('aria-hidden');
        velha.alt = ''; velha.setAttribute('aria-hidden', 'true');
        nova.classList.add('atual'); velha.classList.remove('atual'); frente = 1 - frente;
        cel.classList.toggle('vira', k % 2 === 1);
      }
      gAtual = k;
      leg.querySelector('.vd-gal-num').textContent = (k + 1) + ' / ' + telas.length;
      leg.querySelector('h3').textContent = t.titulo; leg.querySelector('p').textContent = t.texto;
      leg.classList.remove('troca'); void leg.offsetWidth; leg.classList.add('troca');
      gal.style.setProperty('--gal', BRILHO[k % BRILHO.length]);
      Array.prototype.forEach.call(minis, function (b, j) {
        if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        var pr = b.querySelector('.vd-gal-prog'); pr.style.animation = 'none'; void pr.offsetWidth; pr.style.animation = '';
      });
    }
    function pararGal() { if (tempo) { clearInterval(tempo); tempo = null; } gal.classList.remove('tocando'); }
    function tocarGal() { if (reduz || tempo) return; gal.classList.add('tocando'); tempo = setInterval(function () { mostrarTela(gAtual + 1); }, TEMPO); }
    var mexeuGal = false;
    function escolherTela(k) { mexeuGal = true; pararGal(); mostrarTela(k); }
    Array.prototype.forEach.call(minis, function (b, j) { b.addEventListener('click', function () { escolherTela(j); }); });
    gal.querySelector('.vd-gal-seta.ant').addEventListener('click', function () { escolherTela(gAtual - 1); });
    gal.querySelector('.vd-gal-seta.prox').addEventListener('click', function () { escolherTela(gAtual + 1); });
    // arrastar o celular para o lado troca de tela
    var palcoG = gal.querySelector('.vd-gal-palco'), x0 = null;
    palcoG.addEventListener('pointerdown', function (e) { if (!e.target.closest('button')) x0 = e.clientX; });
    palcoG.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) escolherTela(gAtual + (dx < 0 ? 1 : -1)); });
    palcoG.addEventListener('pointercancel', function () { x0 = null; });
    telas.forEach(function (t) { var im = new Image(); im.src = t.src; });
    mostrarTela(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !mexeuGal) tocarGal(); else if (!e.isIntersecting) pararGal(); });
      }, { threshold: 0.45 }).observe(gal);
    }
  }
})();
