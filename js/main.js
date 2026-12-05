 /* =========================================================
   HID Clothes · Interactividade
   Sem dependências. Cada módulo corre isolado: um erro
   numa parte não derruba as restantes.
   ========================================================= */

/* ---------- Configuração ---------- */

// TROCAR pelo número real da HID Clothes (formato internacional, sem + nem espaços).
const WHATSAPP = '244000000000';
const SLIDE_MS = 6500;
const BAG_KEY = 'hid-pedido';

// Imagens: card-1.webp a card-6.webp (pasta do projecto).
// Confirmar que cada nome e categoria corresponde à foto certa.
// Preços em kwanzas (Kz).
const PRODUTOS = [
  { id: 'sap-1', nome: 'Sapato Oxford em Couro', cat: 'sapatos', preco: 85000, badge: 'Limitado', hot: true,
    desc: 'Couro liso com sola fina, para o escritório e para os eventos.', detalhe: 'Forro respirável e palmilha removível.',
    tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'card-1.webp' },
  { id: 'sap-2', nome: 'Mocassim Premium', cat: 'sapatos', preco: 88000, badge: 'Novo',
    desc: 'Camurça macia com sola de borracha clara, sem cordões.', detalhe: 'Peso leve, conforto para o dia todo.',
    tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'card-2.webp' },
  { id: 'sap-3', nome: 'Ténis Camurça Bege', cat: 'sapatos', preco: 68000, badge: '',
    desc: 'Ténis casual em camurça bege, fácil de combinar com tudo.', detalhe: 'Sola de borracha com bom grip.',
    tamanhos: ['39', '40', '41', '42', '43', '44'], img: 'card-3.webp' },
  { id: 'oc-1', nome: 'Óculos Redondos Âmbar', cat: 'oculos', preco: 16000, badge: 'Mais pedido', hot: true,
    desc: 'Armação translúcida em tom âmbar, com lentes escuras.', detalhe: 'Proteção UV.',
    tamanhos: ['Único'], img: 'card-4.webp' },
  { id: 'cam-1', nome: 'Camisa Azul Gola Mao', cat: 'camisas', preco: 25000, badge: 'Novo',
    desc: 'Algodão leve, corte regular e gola mao. Fica bem sem gravata.', detalhe: 'Lavagem fácil, botões no mesmo tom.',
    tamanhos: ['S', 'M', 'L', 'XL', 'XXL'], img: 'card-5.webp' },
  { id: 'sap-4', nome: 'Ténis Clássico Branco', cat: 'sapatos', preco: 40000, badge: '',
    desc: 'Modelo leve e versátil para o dia a dia.', detalhe: 'Atacadores e sola de borracha.',
    tamanhos: ['39', '40', '41', '42', '43', '44', '45'], img: 'card-6.webp' }
];

const CAT_NOME = { sapatos: 'Sapatos', oculos: 'Óculos', camisas: 'Camisas' };

/* ---------- Utilitários ---------- */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 85000 -> "85.000 Kz"
function kz(valor) {
  return String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Kz';
}

function produtoPorId(id) {
  return PRODUTOS.find((p) => p.id === id);
}

function mostrarToast(msg) {
  const t = $('[data-toast]');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(mostrarToast.t);
  mostrarToast.t = setTimeout(() => t.classList.remove('is-on'), 2200);
}

// Imagem que desaparece se o ficheiro não existir; por baixo fica a marca "HID".
function imagem(src, alt) {
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.classList.add('is-broken')">`;
}

/* ---------- Animação por palavra e por frase ---------- */

// Parte o texto de um elemento em palavras (cada uma num "mask" para subir),
// mantendo <em> e <br>. Devolve o número de palavras.
function palavrasDe(el) {
  const origem = el.innerHTML;
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const modelo = document.createElement('template');
  modelo.innerHTML = origem;
  let i = 0;
  const saida = document.createDocumentFragment();

  function caminhar(no, destino) {
    if (no.nodeType === Node.TEXT_NODE) {
      no.textContent.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { destino.appendChild(document.createTextNode(' ')); return; }
        const wd = document.createElement('span');
        wd.className = 'wd';
        wd.setAttribute('aria-hidden', 'true');
        const wi = document.createElement('span');
        wi.className = 'wi';
        wi.style.setProperty('--i', i++);
        wi.textContent = tok;
        wd.appendChild(wi);
        destino.appendChild(wd);
      });
    } else if (no.nodeType === Node.ELEMENT_NODE) {
      if (no.tagName === 'BR') { destino.appendChild(document.createElement('br')); return; }
      const c = document.createElement(no.tagName.toLowerCase());
      if (no.className) c.className = no.className;
      destino.appendChild(c);
      no.childNodes.forEach((f) => caminhar(f, c));
    }
  }

  modelo.content.childNodes.forEach((no) => caminhar(no, saida));
  el.textContent = '';
  el.appendChild(saida);
  return i;
}

// Parte um parágrafo em frases (por vírgula, ponto, etc.) para entrarem uma a uma.
function frasesDe(el) {
  const texto = el.textContent.replace(/\s+/g, ' ').trim();
  const partes = texto.split(/(?<=[,.;:!?])\s+/);
  el.setAttribute('aria-label', texto);
  el.textContent = '';
  partes.forEach((p, k) => {
    const s = document.createElement('span');
    s.className = 'fr';
    s.style.setProperty('--i', k);
    s.setAttribute('aria-hidden', 'true');
    s.textContent = p + ' ';
    el.appendChild(s);
  });
}

/* ---------- 1. Cabeçalho, menu e secção activa ---------- */

function initCabecalho() {
  const header = $('.site-header');
  const nav = $('#nav');
  const burger = $('[data-burger]');
  let ultimoY = window.scrollY;
  let aguarda = false;

  function aoRolar() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    const a_descer = y > ultimoY && y > 460;
    header.classList.toggle('is-hidden', a_descer && !nav.classList.contains('is-open'));
    ultimoY = y;
    aguarda = false;
  }

  window.addEventListener('scroll', () => {
    if (!aguarda) { requestAnimationFrame(aoRolar); aguarda = true; }
  }, { passive: true });

  function fechar() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  burger.addEventListener('click', () => {
    const abrir = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', abrir);
    burger.setAttribute('aria-expanded', String(abrir));
    header.classList.remove('is-hidden');
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });

  // Destacar o link da secção que está no ecrã
  const links = $$('.nav a');
  const secoes = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach((s) => io.observe(s));
}

/* ---------- 2. Carrossel do hero ---------- */

function initHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const slides = $$('[data-slide]', hero);
  const frames = $$('[data-frame]', hero);
  const tabs = $$('.hero-tab', hero);
  const contador = $('[data-current]', hero);
  const prev = $('[data-prev]', hero);
  const next = $('[data-next]', hero);
  const pausas = new Set(); // 'rato', 'foco', 'toque', 'oculto'
  let atual = 0;
  let timer = null;

  // Títulos por palavra; textos por frase
  $$('[data-split]', hero).forEach(palavrasDe);
  $$('.slide-text', hero).forEach(frasesDe);
  hero.style.setProperty('--dur', SLIDE_MS + 'ms');

  function mostrar(i) {
    atual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === atual;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
    });
    frames.forEach((f, k) => f.classList.toggle('is-active', k === atual));
    tabs.forEach((t, k) => {
      const on = k === atual;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.classList.remove('is-paused');
      // Reinicia a barra de progresso do separador activo
      const barra = $('.tab-bar', t);
      barra.style.display = 'none';
      void barra.offsetWidth;
      barra.style.display = '';
    });
    contador.textContent = String(atual + 1).padStart(2, '0');
    contador.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
    agendar();
    if (pausas.size) tabs[atual].classList.add('is-paused');
  }

  function agendar() {
    clearTimeout(timer);
    if (pausas.size) return;
    timer = setTimeout(() => mostrar(atual + 1), SLIDE_MS);
  }

  function pausar(motivo) {
    pausas.add(motivo);
    clearTimeout(timer);
    tabs.forEach((t) => { if (t.classList.contains('is-active')) t.classList.add('is-paused'); });
  }

  function retomar(motivo) {
    pausas.delete(motivo);
    if (pausas.size) return;
    tabs.forEach((t) => t.classList.remove('is-paused'));
    agendar();
  }

  prev.addEventListener('click', () => mostrar(atual - 1));
  next.addEventListener('click', () => mostrar(atual + 1));
  tabs.forEach((t, k) => t.addEventListener('click', () => mostrar(k)));

  hero.addEventListener('mouseenter', () => pausar('rato'));
  hero.addEventListener('mouseleave', () => retomar('rato'));
  hero.addEventListener('focusin', () => pausar('foco'));
  hero.addEventListener('focusout', () => retomar('foco'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar('oculto'); else retomar('oculto');
  });

  // Deslizar no telemóvel
  let x0 = null;
  hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; pausar('toque'); }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 45) mostrar(atual + (dx < 0 ? 1 : -1));
    retomar('toque');
  });

  // Setas do teclado quando o foco está no hero
  hero.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });

  // Imagem que acompanha o rato (paralaxe suave, sem zoom)
  const media = $('.hero-media', hero);
  if (media && ponteiroFino && !reduzir) {
    media.addEventListener('pointermove', (e) => {
      const r = media.getBoundingClientRect();
      media.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      media.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    media.addEventListener('pointerleave', () => {
      media.style.setProperty('--px', 0);
      media.style.setProperty('--py', 0);
    });
  }

  // Botões que seguem o rato ligeiramente (efeito magnético)
  if (ponteiroFino && !reduzir) {
    $$('.slide-cta .btn', hero).forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
        btn.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--mx', '0px');
        btn.style.setProperty('--my', '0px');
      });
    });
  }

  mostrar(0);
}

/* ---------- 3. Revelações ---------- */

// Títulos de secção entram palavra a palavra, ao chegar ao ecrã.
function initTitulos() {
  const titulos = $$('.section-title');
  titulos.forEach((t) => { palavrasDe(t); t.classList.add('words'); });
  if (reduzir || !('IntersectionObserver' in window)) {
    titulos.forEach((t) => t.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  titulos.forEach((t) => io.observe(t));
}

// Entrada em cascata: cada elemento que chega ao ecrã entra com o seu atraso.
function entradaEmCascata(seletor, classeAtiva = 'is-in', passo = 110) {
  const itens = $$(seletor);
  if (reduzir || !('IntersectionObserver' in window)) {
    itens.forEach((el) => el.classList.add(classeAtiva));
    return;
  }
  const io = new IntersectionObserver((entradas) => {
    const chegaram = entradas.filter((en) => en.isIntersecting).map((en) => en.target);
    chegaram.sort((a, b) => itens.indexOf(a) - itens.indexOf(b));
    chegaram.forEach((el, k) => {
      el.style.transitionDelay = (k * passo) + 'ms';
      el.classList.add(classeAtiva);
      io.unobserve(el);
      setTimeout(() => { el.style.transitionDelay = ''; }, 1400 + k * passo);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  itens.forEach((el) => io.observe(el));
}

function initRevelacao() {
  const itens = $$('.reveal');
  if (reduzir || !('IntersectionObserver' in window)) {
    itens.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  itens.forEach((el) => io.observe(el));
}

function initContadores() {
  const formatar = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const animar = (el) => {
    const fim = Number(el.dataset.count);
    if (reduzir) { el.textContent = formatar(fim); return; }
    const inicio = performance.now();
    const dur = 1600;
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / dur, 1);
      el.textContent = formatar(Math.round(fim * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { animar(en.target); io.unobserve(en.target); }
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => io.observe(el));
}

/* ---------- 4. Pedido (gaveta e localStorage) ---------- */

let pedido = [];

function carregarPedido() {
  try {
    const guardado = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
    pedido = Array.isArray(guardado) ? guardado.filter((l) => produtoPorId(l.id) && l.qtd > 0) : [];
  } catch (_) {
    pedido = [];
  }
}

function guardarPedido() {
  try { localStorage.setItem(BAG_KEY, JSON.stringify(pedido)); } catch (_) { /* modo privado: sem gravação */ }
}

function totalPedido() {
  return pedido.reduce((soma, l) => soma + produtoPorId(l.id).preco * l.qtd, 0);
}

function adicionarAoPedido(id, tamanho, qtd = 1) {
  const linha = pedido.find((l) => l.id === id && l.tamanho === tamanho);
  if (linha) linha.qtd += qtd;
  else pedido.push({ id, tamanho, qtd });
  guardarPedido();
  renderPedido();
  const badge = $('[data-bag-count]');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  mostrarToast(`${produtoPorId(id).nome} adicionado`);
}

function renderPedido() {
  const lista = $('[data-bag-list]');
  const count = pedido.reduce((s, l) => s + l.qtd, 0);
  const badge = $('[data-bag-count]');
  badge.textContent = count;
  badge.classList.toggle('has-items', count > 0);

  lista.innerHTML = pedido.map((l, i) => {
    const p = produtoPorId(l.id);
    const tam = l.tamanho !== 'Único' ? `Tamanho ${esc(l.tamanho)} · ` : '';
    return `<li>
      <div class="meta">
        <strong>${esc(p.nome)}</strong>
        <span>${tam}${kz(p.preco)}</span>
        <div class="qty">
          <button type="button" data-qty="-1" data-i="${i}" aria-label="Diminuir quantidade">−</button>
          <span>${l.qtd}</span>
          <button type="button" data-qty="1" data-i="${i}" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <div><span class="price">${kz(p.preco * l.qtd)}</span><br>
      <button class="remove" type="button" data-remove="${i}">Remover</button></div>
    </li>`;
  }).join('');

  $('[data-bag-empty]').hidden = pedido.length > 0;
  $('[data-bag-total]').textContent = kz(totalPedido());
  $('[data-bag-send]').disabled = pedido.length === 0;
}

function abrirPedido(abrir) {
  const gaveta = $('[data-drawer]');
  gaveta.classList.toggle('is-open', abrir);
  gaveta.setAttribute('aria-hidden', String(!abrir));
  $('[data-overlay]').hidden = !abrir;
  if (abrir) {
    renderPedido();
    $('[data-bag-close]').focus({ preventScroll: true });
  } else {
    $('[data-bag-open]').focus({ preventScroll: true });
  }
}

function enviarPedidoWhatsApp() {
  if (!pedido.length) return;
  const linhas = pedido.map((l) => {
    const p = produtoPorId(l.id);
    const tam = l.tamanho !== 'Único' ? ` (tamanho ${l.tamanho})` : '';
    return `• ${l.qtd}x ${p.nome}${tam} - ${kz(p.preco * l.qtd)}`;
  });
  const msg = `Olá, HID Clothes! Quero fazer este pedido:\n\n${linhas.join('\n')}\n\nTotal: ${kz(totalPedido())}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function initPedido() {
  carregarPedido();
  renderPedido();

  $('[data-bag-open]').addEventListener('click', () => abrirPedido(true));
  $('[data-bag-close]').addEventListener('click', () => abrirPedido(false));
  $('[data-overlay]').addEventListener('click', () => abrirPedido(false));
  $('[data-bag-send]').addEventListener('click', enviarPedidoWhatsApp);
  $('[data-bag-clear]').addEventListener('click', () => {
    pedido = [];
    guardarPedido();
    renderPedido();
  });

  $('[data-bag-list]').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.remove !== undefined) {
      pedido.splice(Number(btn.dataset.remove), 1);
    } else if (btn.dataset.qty) {
      const i = Number(btn.dataset.i);
      pedido[i].qtd += Number(btn.dataset.qty);
      if (pedido[i].qtd < 1) pedido.splice(i, 1);
    }
    guardarPedido();
    renderPedido();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('[data-drawer]').classList.contains('is-open')) abrirPedido(false);
  });
}

/* ---------- 5. Catálogo: cartões, filtros e pesquisa ---------- */

let filtroAtual = 'todos';
let pesquisaAtual = '';

function cartaoHTML(p) {
  const badge = p.badge ? `<span class="badge${p.hot ? ' is-hot' : ''}">${esc(p.badge)}</span>` : '';
  const soUnico = p.tamanhos.length === 1 && p.tamanhos[0] === 'Único';
  return `<article class="card" data-id="${p.id}" data-cat="${p.cat}">
    <button class="card-media" type="button" data-ver="${p.id}" aria-label="Ver detalhes de ${esc(p.nome)}">
      <span class="ph" aria-hidden="true">HID</span>
      ${imagem(p.img, p.nome)}
      ${badge}
    </button>
    <div class="card-body">
      <span class="card-cat">${esc(CAT_NOME[p.cat])}</span>
      <h3>${esc(p.nome)}</h3>
      <p class="card-desc">${esc(p.desc)}</p>
      <div class="card-foot">
        <span class="price">${kz(p.preco)}</span>
        <button class="add-btn" type="button" data-add="${p.id}" data-solo="${soUnico}">${soUnico ? 'Adicionar' : 'Escolher'}</button>
      </div>
    </div>
  </article>`;
}

function aplicarFiltros() {
  const termo = pesquisaAtual.trim().toLowerCase();
  let visiveis = 0;
  $$('.card', $('[data-grid]')).forEach((card) => {
    const p = produtoPorId(card.dataset.id);
    const ok = (filtroAtual === 'todos' || p.cat === filtroAtual) &&
      (!termo || (p.nome + ' ' + p.desc + ' ' + CAT_NOME[p.cat]).toLowerCase().includes(termo));
    card.classList.toggle('is-out', !ok);
    if (ok) visiveis++;
  });
  $('[data-empty]').hidden = visiveis > 0;
}

function marcarAdicionado(btn) {
  const txt = btn.textContent;
  btn.classList.add('is-added');
  btn.textContent = 'Adicionado';
  setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = txt; }, 1400);
}

// Inclinação 3D do cartão que segue o rato
function inclinarCartao(card) {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
    card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}

function initCatalogo() {
  const grid = $('[data-grid]');
  grid.innerHTML = PRODUTOS.map(cartaoHTML).join('');
  aplicarFiltros();

  // Cartões entram um a um, em cascata, ao aparecerem no ecrã
  entradaEmCascata('.card', 'is-in', 120);
  if (ponteiroFino && !reduzir) $$('.card', grid).forEach(inclinarCartao);

  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    filtroAtual = btn.dataset.filter;
    $$('[data-filter]').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    aplicarFiltros();
  }));

  const pesquisa = $('[data-search]');
  let t;
  pesquisa.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { pesquisaAtual = pesquisa.value; aplicarFiltros(); }, 120);
  });

  grid.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = produtoPorId(add.dataset.add);
      if (add.dataset.solo === 'true') {
        adicionarAoPedido(p.id, 'Único');
        marcarAdicionado(add);
      } else {
        abrirDetalhe(p.id);
      }
      return;
    }
    const ver = e.target.closest('[data-ver]');
    if (ver) abrirDetalhe(ver.dataset.ver);
  });

  // Lista de produtos no formulário de contacto
  const select = $('[data-select-produto]');
  if (select) {
    select.insertAdjacentHTML('beforeend', PRODUTOS.map((p) =>
      `<option value="${esc(p.nome)}">${esc(p.nome)}</option>`).join(''));
  }
}

/* ---------- 6. Detalhe do produto (modal) ---------- */

function abrirDetalhe(id) {
  const p = produtoPorId(id);
  const modal = $('[data-modal]');
  const soUnico = p.tamanhos.length === 1 && p.tamanhos[0] === 'Único';

  const tamanhosHTML = soUnico ? '' : `
    <fieldset>
      <legend>Tamanho</legend>
      <div class="sizes">
        ${p.tamanhos.map((t, k) => `<label class="size-opt">
          <input type="radio" name="tamanho" value="${esc(t)}" ${k === 0 ? 'checked' : ''}>
          <span>${esc(t)}</span></label>`).join('')}
      </div>
    </fieldset>`;

  $('[data-modal-body]').innerHTML = `
    <div class="modal-media"><span class="ph" aria-hidden="true">HID</span>${imagem(p.img, p.nome)}</div>
    <div class="modal-info">
      <span class="card-cat">${esc(CAT_NOME[p.cat])}</span>
      <h2 id="modal-nome">${esc(p.nome)}</h2>
      <span class="price">${kz(p.preco)}</span>
      <p class="lead">${esc(p.desc)}</p>
      <p class="meta-list">${esc(p.detalhe)}</p>
      ${tamanhosHTML}
      <div>
        <span class="card-cat" style="display:block;margin-bottom:8px">Quantidade</span>
        <div class="qty">
          <button type="button" data-m-qty="-1" aria-label="Diminuir quantidade">−</button>
          <span data-m-qtd>1</span>
          <button type="button" data-m-qty="1" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <button class="btn btn-solid btn-block" type="button" data-m-add>Adicionar ao pedido</button>
    </div>`;

  let qtd = 1;
  const qtdEl = $('[data-m-qtd]', modal);
  modal.querySelectorAll('[data-m-qty]').forEach((b) => b.addEventListener('click', () => {
    qtd = Math.max(1, qtd + Number(b.dataset.mQty));
    qtdEl.textContent = qtd;
  }));
  $('[data-m-add]', modal).addEventListener('click', () => {
    const escolhido = modal.querySelector('input[name="tamanho"]:checked');
    adicionarAoPedido(p.id, escolhido ? escolhido.value : 'Único', qtd);
    modal.close();
  });

  modal.showModal();
}

function initModal() {
  const modal = $('[data-modal]');
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
}

/* ---------- 7. Formulário de contacto → WhatsApp ---------- */

function initFormulario() {
  const form = $('[data-form]');
  if (!form) return;

  const regras = {
    nome: (v) => v.trim().length >= 3 ? '' : 'Escreva o seu nome (mínimo 3 letras).',
    telefone: (v) => /^9\d{8}$/.test(v.replace(/\s+/g, '')) ? '' : 'Use um número angolano de 9 dígitos, a começar por 9.'
  };

  function validar(campo) {
    const msg = regras[campo.name] ? regras[campo.name](campo.value) : '';
    const erro = form.querySelector(`[data-err="${campo.name}"]`);
    if (erro) erro.textContent = msg;
    campo.closest('.field').classList.toggle('has-error', !!msg);
    campo.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }

  ['nome', 'telefone'].forEach((n) => {
    const campo = form.elements[n];
    campo.addEventListener('blur', () => validar(campo));
    campo.addEventListener('input', () => {
      if (campo.closest('.field').classList.contains('has-error')) validar(campo);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = ['nome', 'telefone'].map((n) => validar(form.elements[n])).every(Boolean);
    if (!ok) {
      form.querySelector('.has-error input')?.focus();
      return;
    }
    const dados = new FormData(form);
    const linhas = [
      'Olá, HID Clothes!',
      `Nome: ${dados.get('nome').trim()}`,
      `Telefone: ${dados.get('telefone').trim()}`
    ];
    if (dados.get('produto')) linhas.push(`Produto: ${dados.get('produto')}`);
    if (dados.get('mensagem').trim()) linhas.push(`Mensagem: ${dados.get('mensagem').trim()}`);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
    mostrarToast('A abrir o WhatsApp…');
  });
}

/* ---------- 8. Passos e detalhes ---------- */

function initPassos() {
  entradaEmCascata('.step', 'is-in', 160);
}

function initDetalhes() {
  const ano = $('[data-year]');
  if (ano) ano.textContent = new Date().getFullYear();
}

/* ---------- Arranque: cada módulo isolado ---------- */

function seguro(nome, fn) {
  try { fn(); } catch (err) { console.error(`[HID Clothes] ${nome}:`, err); }
}

document.addEventListener('DOMContentLoaded', () => {
  seguro('cabecalho', initCabecalho);
  seguro('hero', initHero);
  seguro('titulos', initTitulos);
  seguro('revelacao', initRevelacao);
  seguro('contadores', initContadores);
  seguro('catalogo', initCatalogo);
  seguro('passos', initPassos);
  seguro('modal', initModal);
  seguro('pedido', initPedido);
  seguro('formulario', initFormulario);
  seguro('detalhes', initDetalhes);
});