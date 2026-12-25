/* Desafio MG · app. JS puro, sem biblioteca. Fala com o Supabase só por funções (RPC). */
(function () {
  'use strict';
  var C = window.MG_CFG;
  var $app = document.getElementById('app');
  var S = { code: null, data: null, erro: null, offline: false, pend: {}, tmp: {}, timers: {}, adm: null, admData: null, admNovo: null, instalar: null };
  var ACTS = {};
  var AREA_IDS = ['fe', 'mente', 'dinheiro', 'corpo'];

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  var REDUZ = false; try { REDUZ = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  function tic(p) { try { if (navigator.vibrate) navigator.vibrate(p || 10); } catch (e) { } }
  function burst(el, n, cores) {
    if (!el || REDUZ) return;
    var r = el.getBoundingClientRect(), c = document.createElement('div'), i, s, a, d;
    cores = cores || ['#ff4331', '#62d48c', '#e8d9a8', '#cfd3dc', '#ffffff'];
    c.className = 'burst'; c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + r.height / 2) + 'px';
    for (i = 0; i < (n || 16); i++) {
      s = document.createElement('i'); a = Math.random() * Math.PI * 2; d = 46 + Math.random() * 92;
      s.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px'); s.style.setProperty('--y', Math.round(Math.sin(a) * d - 34) + 'px');
      s.style.setProperty('--r', Math.round(Math.random() * 600 - 300) + 'deg'); s.style.background = cores[i % cores.length]; s.style.animationDelay = (Math.random() * 0.08) + 's';
      c.appendChild(s);
    }
    document.body.appendChild(c); setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 1200);
  }
  function ripple(b, e) {
    if (REDUZ) return;
    b.classList.add('rp');
    var r = b.getBoundingClientRect(), z = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'rip'; s.style.width = s.style.height = z + 'px';
    s.style.left = ((e.clientX || r.left + r.width / 2) - r.left - z / 2) + 'px'; s.style.top = ((e.clientY || r.top + r.height / 2) - r.top - z / 2) + 'px';
    b.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  }
  function contar(root) {
    if (REDUZ) return;
    Array.prototype.forEach.call(root.querySelectorAll('.big b'), function (b) {
      var n = parseInt(b.textContent, 10); if (!(n > 0) || String(n) !== b.textContent.trim()) return;
      var t0 = performance.now();
      (function f(t) { var p = Math.min(1, (t - t0) / 750); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); else b.textContent = n; })(t0);
    });
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  var MODO_ADMIN = document.documentElement.getAttribute('data-modo') === 'admin';
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } return null; }
  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function parseD(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function diasEntre(a, b) { return Math.round((parseD(b) - parseD(a)) / 86400000); }
  function addDias(s, n) { return new Date(parseD(s) + n * 86400000).toISOString().slice(0, 10); }
  function fmt(s) { if (!s) return ''; var p = String(s).slice(0, 10).split('-'); return p[2] + '/' + p[1]; }
  function deviceHoje() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function waLink(txt, num) { return 'https://wa.me/' + (num || C.WA) + '?text=' + encodeURIComponent(txt); }
  function rpc(fn, args) {
    return fetch(C.SUPA_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': C.ANON, 'Authorization': 'Bearer ' + C.ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && j.message) || 'erro'); return j; }); });
  }
  function render(html, cls) {
    $app.innerHTML = html; window.scrollTo(0, 0); document.body.className = cls || '';
    if (S.tmp.nav) { S.tmp.nav = false; $app.classList.add('na'); clearTimeout(S.tmp.naT); S.tmp.naT = setTimeout(function () { $app.classList.remove('na'); }, 1300); contar($app); }
  }
  function setHtml(html) { var y = window.scrollY; $app.innerHTML = html; window.scrollTo(0, y); }
  function icon(n) {
    var P = {
      hoje: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      jornada: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>',
      perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
      ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var f = ACTS[t.getAttribute('data-act')];
    if (f) { tic(8); if (t.tagName !== 'A') e.preventDefault(); f(t, e); }
  });
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn, .area, .lin, .pst, .gen, .humor button');
    if (b && !b.disabled) ripple(b.parentNode.classList.contains('humor') ? b.firstChild : b, e);
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-in') === 'codigo') {
      var v = t.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      t.value = v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v;
    }
    if (t.getAttribute && t.getAttribute('data-rev')) guardaRev();
  });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.instalar = e; });

  /* ---------- estado do desafio ---------- */
  function hoje() { return S.offline ? deviceHoje() : S.data.hoje; }
  function diaAtual() { var m = S.data.membro; if (!m.inicio) return 0; return Math.max(1, Math.min(90, diasEntre(m.inicio, hoje()) + 1)); }
  function acabou() { var m = S.data.membro; return m.inicio && diasEntre(m.inicio, hoje()) + 1 > 90; }
  /* tarefas de um dia: quem tem 1 área faz 2 tarefas dela; com 2 ou 3 áreas, 1 de cada */
  function tarefas(d) { return ehRevisao(d) ? ['rev'] : d === 90 ? ['final'] : tarefasDe(S.data.membro.areas); }
  function umaArea() { return S.data.membro.areas.length === 1; }
  function marcada(ci, k) { return !!(ci && ci.feito && ci.feito[k]); }
  function tudoFeito(d) { var ci = getCi(d); return tarefas(d).every(function (k) { return marcada(ci, k); }); }
  function getCi(d) { var a = S.data.checkins; for (var i = 0; i < a.length; i++) if (a[i].dia === d) return a[i]; return null; }
  function setCi(d, patch) {
    var c = getCi(d);
    if (!c) { c = { dia: d, feito: {}, humor: null, nota: '' }; S.data.checkins.push(c); }
    for (var k in patch) c[k] = patch[k];
    return c;
  }
  function feitoDia(d) { var c = getCi(d); if (!c || !c.feito) return false; for (var k in c.feito) if (c.feito[k]) return true; return false; }
  /* 1 = feito, 0 = neutro (dia de revisão sem registro não quebra a sequência), -1 = faltou */
  function estadoDia(d) { if (feitoDia(d)) return 1; if (ehRevisao(d)) return 0; return -1; }
  function totalFeitos() { var n = 0; for (var d = 1; d <= 90; d++) if (feitoDia(d)) n++; return n; }
  function sequencia() { var d = diaAtual(), n = 0; if (estadoDia(d) !== 1) d--; while (d >= 1) { var e = estadoDia(d); if (e === 1) n++; else if (e === -1) break; d--; } return n; }
  function melhorSeq() { var b = 0, n = 0; for (var d = 1; d <= 90; d++) { var e = estadoDia(d); if (e === 1) { n++; if (n > b) b = n; } else if (e === -1) n = 0; } return b; }
  function faltasRecentes(d) { var n = 0, x = d - 1; while (x >= 1) { var e = estadoDia(x); if (e === 1) break; if (e === -1) n++; x--; } return { n: n, achou: x >= 1 }; }
  function revisaoDe(sem) { var a = S.data.revisoes; for (var i = 0; i < a.length; i++) if (a[i].semana === sem) return a[i]; return null; }
  function faseDoDia(d) { return SEMANAS[semanaDoDia(d) - 1].fase; }
  function nomeAreas(ids) { return ids.map(function (a) { return AREAS[a].curto; }).join(' · '); }
  function bemVindo() { return S.data.membro.genero === 'a' ? 'Bem-vinda' : 'Bem-vindo'; }
  function genBotoes(sel) { return '<div class="gens"><button type="button" class="gen' + (sel === 'o' ? ' on' : '') + '" data-act="gen" data-g="o">Bem-vindo</button><button type="button" class="gen' + (sel === 'a' ? ' on' : '') + '" data-act="gen" data-g="a">Bem-vinda</button></div>'; }
  function idadeDe(n) {
    if (!n) return null; var a = String(n).slice(0, 10).split('-'), h = String(hoje()).slice(0, 10).split('-'), i = +h[0] - +a[0];
    if (+h[1] < +a[1] || (+h[1] === +a[1] && +h[2] < +a[2])) i--; return i;
  }
  function ehAniversario() { var n = S.data.membro.nascimento; return !!n && String(n).slice(5, 10) === String(hoje()).slice(5, 10); }
  function avatar(cls) {
    var m = S.data.membro, ini = esc(String(primeiroNome()).charAt(0).toUpperCase() || 'M');
    return '<div class="av ' + (cls || '') + '">' + (m.foto ? '<img src="' + esc(m.foto) + '" alt="">' : '<span>' + ini + '</span>') + '</div>';
  }
  function primeiroNome() { var m = S.data.membro, a = String(m.apelido || '').trim(); return a || String(m.nome || '').split(' ')[0]; }

  var MARCOS = { 3: 'Três dias seguidos, {nome}. Já dá pra sentir o ritmo.', 7: 'Sete dias seguidos, {nome}. Uma semana inteira: isso é rotina nascendo.', 14: 'Duas semanas sem quebrar, {nome}. Tu tá provando algo pra ti mesmo.', 21: 'Vinte e um dias seguidos, {nome}. Tá ficando difícil de parar.', 30: 'Trinta dias seguidos, {nome}. Isso poucos fazem.', 45: 'Quarenta e cinco dias seguidos, {nome}. Tu virou outra pessoa nesse ritmo.', 60: 'Sessenta dias seguidos, {nome}. Isso já é identidade.', 75: 'Setenta e cinco dias seguidos, {nome}. Falta pouco, segue firme.', 90: 'Noventa dias seguidos, {nome}. Tu fez o que prometeu.' };
  function comNome(t) { return String(t).replace(/\{nome\}/g, primeiroNome()); }
  /* o que o companheiro diz ao abrir o dia: só fala antes da missão se tiver motivo (voltou depois de faltar ou ontem foi pesado) */
  function falaInicio(d) {
    if (feitoDia(d) || d === 1) return null;
    var fr = faltasRecentes(d), ontem = getCi(d - 1);
    if (!fr.achou) return { t: comNome('Tu começou, {nome}, mas ainda não marcou nenhum dia. Sem drama: faz só a versão mínima agora e o desafio começa de verdade.'), tipo: 'retomada' };
    if (fr.n >= 1) return { t: comNome('Tu ficou ' + fr.n + (fr.n === 1 ? ' dia' : ' dias') + ' sem marcar, {nome}, e tá tudo bem. O que importa é voltar. Hoje, só a versão mínima já conta.'), tipo: 'retomada' };
    if (ontem && ontem.humor && ontem.humor <= 2) return { t: comNome('Ontem tu marcou um dia pesado, {nome}. Hoje vai leve: faz o essencial e respira. Dia ruim também faz parte.'), tipo: 'leve' };
    return null;
  }
  /* o que o companheiro diz com o dia fechado: marco da sequência ou a frase do dia, uma frase por linha */
  function fraseFecho(d) {
    var t = MARCOS[sequencia()] || MSG_DIA[d - 1] ||
      (tudoFeito(d) ? 'Dia completo, {nome}. Tudo marcado. Descansa que amanhã tem mais.' : 'Dia ' + d + ' registrado, {nome}. Cada dia marcado conta. Amanhã a gente segue.');
    return t.replace(/^Dia \d+\.\s*/, '').replace(/([.!?]) +/g, '$1\n').split('\n').map(function (x) { return '<span>' + esc(comNome(x)) + '</span>'; }).join(' ');
  }

  /* ---------- salvar com fila (funciona mesmo com sinal ruim) ---------- */
  function persistPend() { ls('mg_pend', JSON.stringify(S.pend)); }
  function loadPend() { try { S.pend = JSON.parse(ls('mg_pend') || '{}'); } catch (e) { S.pend = {}; } }
  function agendar(d) { clearTimeout(S.timers[d]); S.timers[d] = setTimeout(function () { enfileirar(d); }, 450); }
  function enfileirar(d) {
    var c = getCi(d); if (!c) return;
    S.pend[d] = { feito: c.feito || {}, humor: c.humor || null, nota: c.nota || '' };
    persistPend(); flush();
  }
  function flush() {
    if (!S.code) return;
    Object.keys(S.pend).forEach(function (k) {
      var o = S.pend[k];
      rpc('salvar_checkin', { p_codigo: S.code, p_dia: +k, p_feito: o.feito, p_humor: o.humor, p_nota: o.nota }).then(function (r) {
        if (r.ok) { if (S.pend[k] === o) { delete S.pend[k]; persistPend(); } toast('Salvo'); }
        else if (r.erro === 'dia_invalido') { delete S.pend[k]; persistPend(); }
        else if (r.erro === 'vencido' || r.erro === 'inativo') { carregar().then(route); }
      }).catch(function () { toast('Sem conexão. Guardei no aparelho e envio depois.'); });
    });
  }
  window.addEventListener('online', flush);

  /* ---------- carregar dados ---------- */
  /* o que ainda está na fila (sinal ruim) vale por cima do que veio do servidor: o que a pessoa marcou não some da tela */
  function juntaPend() { Object.keys(S.pend).forEach(function (k) { setCi(+k, S.pend[k]); }); }
  function carregar() {
    return rpc('entrar', { p_codigo: S.code }).then(function (r) {
      S.offline = false;
      if (r.ok) { S.data = r; S.erro = null; ls('mg_cache', JSON.stringify(r)); juntaPend(); flush(); }
      else {
        S.erro = r.erro; S.data = null;
        if (r.erro === 'codigo_invalido') { ls('mg_code', null); ls('mg_cache', null); S.code = null; }
      }
      return r;
    }).catch(function () {
      var c = ls('mg_cache');
      if (c) { try { S.data = JSON.parse(c); S.offline = true; S.erro = null; juntaPend(); return { ok: true, offline: true }; } catch (e) { } }
      S.erro = 'sem_conexao'; return { ok: false, erro: 'sem_conexao' };
    });
  }

  /* ---------- rotas ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), p = h.split('/');
    if (p[0] === 'admin') { if (!MODO_ADMIN) { location.replace('../admin/'); return; } return telaAdmin(); }
    if (!S.code) return conviteDaUrl() ? telaConvite(conviteDaUrl()) : telaLogin();
    if (!S.data) return S.erro ? telaBloqueio(S.erro) : telaCarregando();
    var m = S.data.membro;
    if (!m.apelido || !m.genero) return telaNome();
    if (!m.areas || !m.areas.length || p[0] === 'areas') return telaAreas();
    if (p[0] === 'jornada') return telaJornada();
    if (p[0] === 'perfil') return telaPerfil();
    if (p[0] === 'semana') return telaSemana(+p[1]);
    if (p[0] === 'resumo') return telaResumo(+p[1]);
    if (acabou() && p[0] !== 'dia') return telaFim();
    return telaDia(p[0] === 'dia' ? +p[1] : 0);
  }
  S.tmp.nav = true;
  window.addEventListener('hashchange', function () { S.tmp.nav = true; if (S.data) soltaHoje(); route(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && S.code && !/^#\/admin/.test(location.hash)) {
      var antes = S.data && S.data.hoje; carregar().then(function () { if (!S.data || S.data.hoje !== antes) route(); else flush(); });
    }
  });

  function nav(on) {
    return '<nav class="nav"><div class="in">' +
      '<a href="#/hoje" class="' + (on === 'hoje' ? 'on' : '') + '">' + icon('hoje') + 'Hoje</a>' +
      '<a href="#/jornada" class="' + (on === 'jornada' ? 'on' : '') + '">' + icon('jornada') + 'Jornada</a>' +
      '<a href="#/perfil" class="' + (on === 'perfil' ? 'on' : '') + '">' + icon('perfil') + 'Perfil</a></div></nav>';
  }
  function topo(dir) { return '<div class="top"><img src="../assets/logo-mg.png" alt="MG"><div>' + (dir || '') + '</div></div>'; }

  /* ---------- login e bloqueio ---------- */
  function telaCarregando() { render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG"><p class="sub">Carregando…</p></div>'); }
  function telaLogin(msg) {
    render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG">' +
      '<h1>Desafio MG</h1><p class="sub">90 dias pra virar quem tu decidiu ser.<br>Entra com teu código de acesso.</p>' +
      '<input class="inp code" data-in="codigo" id="cod" placeholder="XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" maxlength="9">' +
      '<div class="err" id="err">' + esc(msg || '') + '</div>' +
      '<button class="btn block" data-act="entrar" style="margin-top:8px">Entrar</button>' +
      '<button class="btn ghost block" data-act="irConvite" style="margin-top:12px">Tenho um código de convite</button>' +
      '<p class="small muted" style="text-align:center;margin-top:20px">Ainda não tem código?<br><a href="' + waLink('Fala MG! Quero entrar no Desafio MG de 90 dias.') + '">Chama a gente no WhatsApp</a></p></div>', 'nonav');
    var i = $('#cod'); if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ACTS.entrar(); });
  }
  ACTS.entrar = function () {
    var v = ($('#cod').value || '').replace(/[^A-Za-z0-9]/g, '');
    if (v.length < 8) { $('#err').textContent = 'O código tem 8 letras e números. Confere aí.'; return; }
    var b = $('[data-act=entrar]'); b.disabled = true; b.textContent = 'Entrando…';
    S.code = $('#cod').value.toUpperCase();
    carregar().then(function (r) {
      if (r.ok) { ls('mg_code', S.code); location.hash = '#/hoje'; route(); return; }
      if (r.erro === 'codigo_invalido') return telaLogin('Código não encontrado. Confere se digitou certo.');
      if (r.erro === 'sem_conexao') { S.code = null; return telaLogin('Sem conexão. Tenta de novo quando o sinal voltar.'); }
      if (r.erro === 'muitas_tentativas') { S.code = null; return telaLogin('Muitas tentativas. Espera uns minutos e tenta de novo.'); }
      ls('mg_code', S.code); telaBloqueio(r.erro);
    });
  };
  /* ---------- entrada por convite (7 dias grátis, 1 área) ---------- */
  function conviteDaUrl() { var x = /[?&]c=([A-Za-z0-9-]{6,9})(&|$)/.exec(location.search); return x ? x[1].toUpperCase() : ''; }
  function limparUrl() { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
  function telaConvite(cod, msg) {
    render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG">' +
      '<h1 style="font-size:28px">Tu ganhou 7 dias</h1><p class="sub">De graça no Desafio MG, com acompanhamento em 1 área que tu escolher.</p>' +
      '<label class="lb">Teu nome</label><input class="inp" id="cnm" maxlength="30" autocomplete="given-name" placeholder="Como tu te chama">' +
      '<label class="lb">Código de convite</label><input class="inp" id="ccv" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="MG-XXXXXX" value="' + esc(cod || '') + '">' +
      '<div class="err" id="err">' + esc(msg || '') + '</div>' +
      '<button class="btn block" data-act="cadastrar" style="margin-top:8px">Começar de graça</button>' +
      '<button class="btn ghost block" data-act="irLogin" style="margin-top:12px">Já tenho código de acesso</button></div>', 'nonav');
  }
  ACTS.irConvite = function () { telaConvite(conviteDaUrl()); };
  ACTS.irLogin = function () { limparUrl(); telaLogin(); };
  ACTS.cadastrar = function (t) {
    var nome = ($('#cnm').value || '').trim(), cv = ($('#ccv').value || '').trim();
    if (nome.length < 2) { $('#err').textContent = 'Coloca o teu nome.'; return; }
    if (cv.replace(/[^A-Za-z0-9]/g, '').length < 6) { $('#err').textContent = 'Confere o código de convite.'; return; }
    t.disabled = true; t.textContent = 'Entrando…';
    function falhou(txt) { t.disabled = false; t.textContent = 'Começar de graça'; $('#err').textContent = txt; }
    rpc('cadastrar_convite', { p_convite: cv, p_nome: nome }).then(function (r) {
      if (!r.ok) {
        var E = { convite_invalido: 'Esse código de convite não existe. Confere com quem te mandou.', convite_indisponivel: 'Esse convite não está valendo agora. Fala com quem te mandou.', limite: 'O limite de convites grátis foi atingido por agora. Chama a gente no WhatsApp.', muitas_tentativas: 'Muitas tentativas. Espera uns minutos.', nome_vazio: 'Coloca o teu nome.' };
        return falhou(E[r.erro] || 'Não deu. Tenta de novo.');
      }
      ls('mg_cache', null); ls('mg_pend', null); S.pend = {}; ls('mg_code', r.codigo); limparUrl(); telaMeuCodigo(r.codigo);
    }).catch(function () { falhou('Sem conexão. Tenta de novo.'); });
  };
  function telaMeuCodigo(cod) {
    render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG"><h1 style="font-size:28px">Guarda teu código</h1><p class="sub">É com ele que tu entra de novo, em outro celular ou depois de instalar o app. Tira um print.</p>' +
      '<div class="codebox">' + esc(cod) + '</div><button class="btn ghost block" data-act="convCopiar" data-c="' + esc(cod) + '">Copiar código</button>' +
      '<button class="btn block" data-act="comecar" data-c="' + esc(cod) + '" style="margin-top:12px">Já guardei, continuar</button></div>', 'nonav');
  }
  ACTS.comecar = function (t) { S.code = t.getAttribute('data-c'); telaCarregando(); carregar().then(function () { location.hash = '#/hoje'; route(); }); };
  function telaBloqueio(erro) {
    var tit = 'Acesso pausado', txt = 'Teu acesso está pausado no momento. Fala com a gente pra resolver.';
    if (erro === 'vencido') { tit = 'Teu acesso venceu'; txt = 'Teus dados estão guardados. Renova com a gente no WhatsApp e tu continua de onde parou.'; }
    if (erro === 'sem_conexao') { tit = 'Sem conexão'; txt = 'Não consegui falar com o servidor. Confere a internet e tenta de novo.'; }
    if (erro === 'muitas_tentativas') { tit = 'Calma aí'; txt = 'Muitas tentativas seguidas. Espera uns minutos e tenta de novo.'; }
    render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG"><h1>' + tit + '</h1><p class="sub">' + txt + '</p>' +
      (erro === 'sem_conexao' ? '<button class="btn block" data-act="tentar">Tentar de novo</button>' : '<a class="btn block" href="' + waLink('Fala MG! Preciso falar sobre o meu acesso ao Desafio MG.') + '">Falar no WhatsApp</a>') +
      '<button class="btn ghost block" data-act="sair" style="margin-top:12px">Sair</button></div>', 'nonav');
  }
  ACTS.tentar = function () { telaCarregando(); carregar().then(route); };
  ACTS.sair = function () { ls('mg_code', null); ls('mg_cache', null); ls('mg_pend', null); S.code = null; S.data = null; S.erro = null; S.pend = {}; location.hash = ''; telaLogin(); };

  /* ---------- nome da pessoa (antes de entrar no acompanhamento) ---------- */
  function telaNome() {
    var m = S.data.membro, sug = String(m.apelido || m.nome || '').split(' ')[0];
    S.tmp = S.tmp || {}; S.tmp.gen = m.genero || null;
    render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG"><h1 style="font-size:28px">Qual é o teu nome?</h1><p class="sub">É assim que o app vai te chamar todo dia.</p>' +
      '<input class="inp" id="nm" maxlength="30" autocomplete="given-name" value="' + esc(sug) + '" placeholder="Teu nome">' +
      '<p class="sub" style="margin:18px 0 8px">Como tu prefere ser recebido?</p>' + genBotoes(S.tmp.gen) +
      '<div class="err" id="err" style="text-align:center"></div>' +
      '<button class="btn block" data-act="nomeOk">Continuar</button></div>', 'nonav');
  }
  ACTS.gen = function (t) {
    S.tmp = S.tmp || {}; S.tmp.gen = t.getAttribute('data-g');
    var bs = document.querySelectorAll('.gens .gen'); for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i] === t);
    var e = $('#err'); if (e) e.textContent = '';
  };
  function salvarNome(v, g, t, rotulo, fim) {
    t.disabled = true; t.textContent = 'Salvando…';
    rpc('salvar_nome', { p_codigo: S.code, p_nome: v, p_genero: g }).then(function (r) {
      t.disabled = false; t.textContent = rotulo;
      if (!r.ok) { fim(false); return; }
      S.data.membro.apelido = r.apelido; S.data.membro.genero = r.genero || g; ls('mg_cache', JSON.stringify(S.data)); fim(true);
    }).catch(function () { t.disabled = false; t.textContent = rotulo; fim(false, 'Sem conexão. Tenta de novo.'); });
  }
  ACTS.nomeOk = function (t) {
    var v = ($('#nm').value || '').trim(); if (!v) { $('#err').textContent = 'Escreve teu nome.'; return; }
    var g = S.tmp && S.tmp.gen; if (!g) { $('#err').textContent = 'Escolhe como tu prefere ser recebido.'; return; }
    salvarNome(v, g, t, 'Continuar', function (ok, msg) { if (ok) route(); else $('#err').textContent = msg || 'Não deu pra salvar. Tenta de novo.'; });
  };
  ACTS.nomePerfil = function (t) {
    var v = ($('#nmp').value || '').trim(); if (!v) { toast('Escreve teu nome.'); return; }
    var g = (S.tmp && S.tmp.gen) || S.data.membro.genero || 'o', ne = $('#nasc'), nv = ne ? ne.value : '', ant = String(S.data.membro.nascimento || '').slice(0, 10);
    salvarNome(v, g, t, 'Salvar', function (ok, msg) {
      if (!ok) { toast(msg || 'Não deu pra salvar.'); return; }
      if (nv === ant) { toast('Dados salvos'); route(); return; }
      rpc('salvar_nascimento', { p_codigo: S.code, p_data: nv || null }).then(function (r) {
        if (r.ok) { S.data.membro.nascimento = nv || null; ls('mg_cache', JSON.stringify(S.data)); toast('Dados salvos'); route(); }
        else toast(r.erro === 'data_invalida' ? 'Confere a data de aniversário.' : 'O nome foi salvo, mas a data não.');
      }).catch(function () { toast('O nome foi salvo, mas a data não. Sem conexão.'); });
    });
  };
  ACTS.fotoPick = function () { var i = $('#fotoin'); if (i) i.click(); };
  function perfilMantem() { var y = window.scrollY; telaPerfil(); window.scrollTo(0, y); }
  ACTS.fotoSel = function (t) {
    var f = t.files && t.files[0]; if (!f) return;
    toast('Ajustando a foto…');
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var N = 320, c = document.createElement('canvas'); c.width = c.height = N;
      var x = c.getContext('2d'), w = img.naturalWidth, hh = img.naturalHeight, s = Math.min(w, hh);
      x.fillStyle = '#0f0f11'; x.fillRect(0, 0, N, N); x.drawImage(img, (w - s) / 2, (hh - s) / 2, s, s, 0, 0, N, N); URL.revokeObjectURL(url);
      var q = 0.85, d = c.toDataURL('image/jpeg', q); while (d.length > 120000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
      rpc('salvar_foto', { p_codigo: S.code, p_foto: d }).then(function (r) {
        if (r.ok) { S.data.membro.foto = d; ls('mg_cache', JSON.stringify(S.data)); toast('Foto salva'); perfilMantem(); }
        else toast(r.erro === 'foto_grande' ? 'A foto ficou grande demais.' : 'Não deu pra salvar a foto.');
      }).catch(function () { toast('Sem conexão.'); });
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('Não consegui abrir essa imagem.'); };
    img.src = url; t.value = '';
  };
  ACTS.fotoTirar = function () {
    rpc('salvar_foto', { p_codigo: S.code, p_foto: '' }).then(function (r) { if (r.ok) { S.data.membro.foto = null; ls('mg_cache', JSON.stringify(S.data)); toast('Foto removida'); perfilMantem(); } else toast('Não deu pra remover.'); }).catch(function () { toast('Sem conexão.'); });
  };

  /* ---------- escolha de áreas ---------- */
  function telaAreas() {
    var m = S.data.membro, lim = m.limite || 1;
    if (!S.tmp.sel) S.tmp.sel = (m.areas || []).slice();
    var sel = S.tmp.sel, primeira = !m.areas || !m.areas.length;
    var cards = AREA_IDS.map(function (a) {
      var A = AREAS[a], on = sel.indexOf(a) >= 0;
      return '<button class="area ' + (on ? 'on' : '') + '" data-act="areaSel" data-a="' + a + '"><div class="ic" style="color:' + A.cor + '">' + esc(A.curto.charAt(0)) + '</div>' +
        '<div><h3>' + esc(A.nome) + '</h3><p>' + esc(A.desc) + '</p></div><div class="ck"></div></button>';
    }).join('');
    render('<div class="wrap nonav">' + topo() + '<div class="stack">' +
      '<div><h1 style="font-size:30px">' + (primeira ? esc(primeiroNome()) + ', onde tu quer evoluir?' : 'Trocar de área') + '</h1>' +
      '<p class="muted" style="margin-top:8px">' + (lim === 1 ? 'Teu pacote inclui <b class="silver">1 área</b>. Escolhe a que mais pesa na tua vida agora.' : 'Teu pacote inclui <b class="silver">até ' + lim + ' áreas</b>. Dica: quanto menos áreas, mais fácil de manter. Escolhe de 1 a ' + lim + '.') + '</p></div>' +
      cards + (primeira ? '' : '<p class="small muted">Trocar de área não apaga teu histórico nem a contagem dos teus dias.</p>') +
      '</div><div class="sticky"><div class="err" id="err" style="text-align:center"></div><button class="btn block" data-act="areasOk">' + (primeira ? 'Começar meu desafio' : 'Salvar') + '</button>' +
      (primeira ? '' : '<a class="btn ghost block" href="#/perfil" style="margin-top:10px" data-act="areasCancel">Cancelar</a>') + '</div></div>', 'nonav');
  }
  ACTS.areaSel = function (t) {
    var a = t.getAttribute('data-a'), lim = S.data.membro.limite || 1, sel = S.tmp.sel, i = sel.indexOf(a);
    if (i >= 0) sel.splice(i, 1);
    else if (lim === 1) S.tmp.sel = [a];
    else if (sel.length >= lim) { toast('Teu pacote permite até ' + lim + ' áreas.'); return; }
    else sel.push(a);
    var y = window.scrollY; telaAreas(); window.scrollTo(0, y);
  };
  ACTS.areasCancel = function () { S.tmp.sel = null; };
  ACTS.areasOk = function (t) {
    var sel = S.tmp.sel || []; if (!sel.length) { $('#err').textContent = 'Escolhe pelo menos uma área.'; return; }
    var primeira = !(S.data.membro.areas && S.data.membro.areas.length);
    t.disabled = true; t.textContent = 'Salvando…';
    rpc('escolher_areas', { p_codigo: S.code, p_areas: sel }).then(function (r) {
      if (!r.ok) { t.disabled = false; t.textContent = 'Salvar'; $('#err').textContent = r.erro === 'acima_do_limite' ? 'Teu pacote permite até ' + r.limite + ' áreas.' : 'Não deu pra salvar. Tenta de novo.'; return; }
      S.tmp.sel = null; return carregar().then(function () { location.hash = '#/hoje'; route(); });
    }).catch(function () { t.disabled = false; t.textContent = 'Salvar'; $('#err').textContent = 'Sem conexão. Tenta de novo.'; });
  };

  /* ---------- tela do dia ---------- */
  /* Hoje mostra uma coisa por vez. Cada etapa é uma cena: cabeçalho fino, um foco, uma ação e, no pé, links discretos. */
  function checkSvg() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; }
  function chkBtn(k, d, on, solo) {
    var cap = !solo ? (on ? 'Feito' : 'Toca aqui') : on ? '<b>Missão feita</b>Toca no quadrado pra desmarcar.' : '<b>' + (k === 'final' ? 'Escreveu a carta?' : 'Fez a missão?') + '</b>Toca no quadrado.';
    return '<button type="button" class="chk" role="checkbox" aria-checked="' + on + '" aria-label="Marcar como feita" data-act="toggle" data-k="' + k + '" data-d="' + d + '"><span class="box">' + checkSvg() + '</span><span class="cap">' + cap + '</span></button>';
  }
  /* solo = a missão sozinha na tela Hoje; sem solo = cartão menor, pra ajustar um dia que passou; voltou = retomada, a versão mínima já aparece */
  function misCard(k, d, ci, solo, conta, voltou) {
    var fim = k === 'final', A = AREAS[areaDe(k)], M = missaoDoDia(k, d), on = marcada(ci, k), h;
    h = '<div class="tag"><span style="color:' + (fim ? 'var(--red2)' : A.cor) + '">' + (fim ? 'Último dia' : esc(A.nome)) + '</span>' + (conta ? '<span class="n">' + conta + '</span>' : '') + '</div>' +
      '<h3' + (solo ? ' tabindex="-1" data-foco' : '') + '>' + esc(M.titulo) + '</h3><p>' + esc(M.texto) + '</p>';
    if (fim) h += '<p class="obs">Escreve numa nota do celular ou num papel. Isso é só teu.</p>';
    /* a versão mínima é da tarefa principal da área: a segunda tarefa já é curta */
    else if (solo && !on && k === areaDe(k)) {
      var min = '<p class="min"><b>Versão mínima:</b> ' + esc(A.minimo) + '</p>';
      h += voltou ? min : '<details><summary>Sem tempo hoje? Faz só isso</summary>' + min + (k === 'fe' ? '<p class="foco">Foco da semana: ' + esc(SEMANAS[semanaDoDia(d) - 1].fe) + '</p>' : '') + '</details>';
    }
    return '<div class="card mis' + (solo ? ' solo' : '') + (on ? ' feito' : solo ? ' hint' : '') + '"><div class="body">' + h + '</div>' + chkBtn(k, d, on, solo) + '</div>';
  }
  function cabHoje(d) {
    var ola = ehAniversario() ? 'Feliz aniversário, <b>' + esc(primeiroNome()) + '</b>!' : bemVindo() + ', <b>' + esc(primeiroNome()) + '</b>';
    return '<header class="hj">' + avatar() + '<div class="hj-t"><div class="oi">' + ola + '</div><div class="hj-s">' + (S.offline ? 'Sem conexão' : esc(SEMANAS[semanaDoDia(d) - 1].tema)) + '</div></div>' +
      '<h1 class="hj-d">Dia ' + d + ' <span>de 90</span></h1><div class="bar"><i style="width:' + (d / 90 * 100).toFixed(1) + '%"></i></div></header>';
  }
  function linksH(a) { return a.length ? '<div class="links">' + a.map(function (x) { return '<button type="button" data-act="' + x[0] + '"' + (x[2] ? ' data-k="' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' : ''; }
  /* anel do dia: aberto enquanto falta fechar; a peça vermelha fecha ele (prata e vermelho, como a logo) */
  function anel(fechado) {
    return '<svg class="anel" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="anP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".55" stop-color="#a9adb7"/><stop offset="1" stop-color="#6f737d"/></linearGradient></defs>' +
      (fechado ? '<circle class="on" cx="60" cy="60" r="52"/>' : '') + '<circle class="tr" cx="60" cy="60" r="52"/><circle class="pr" cx="60" cy="60" r="52" stroke="url(#anP)" transform="rotate(-61.2 60 60)"/>' +
      '<circle class="' + (fechado ? 'vm' : 'vao') + '" cx="60" cy="60" r="52" transform="rotate(' + (fechado ? -118.8 : -112) + ' 60 60)"/>' + '<path class="ck" d="M41 61.5l13 13 25-27"/></svg>';
  }
  function escala(d, ci) {
    var h = '<div class="humor" role="radiogroup" aria-label="Como foi o dia, de 1 a 5">';
    for (var i = 1; i <= 5; i++) h += '<button type="button" role="radio" aria-checked="' + (ci.humor === i) + '" class="' + (ci.humor === i ? 'on' : '') + '" data-act="humor" data-v="' + i + '" data-d="' + d + '"><i>' + i + '</i>' + HV[i] + '</button>';
    return h + '</div>';
  }
  function campoNota(d, ci) { return '<input class="inp" id="nota" maxlength="140" enterkeyhint="done" aria-label="Uma linha sobre o teu dia (opcional)" placeholder="Uma linha sobre o teu dia (opcional)" value="' + esc(ci.nota || '') + '" data-d="' + d + '">'; }
  function guardaNota() {
    var n = $('#nota'); if (!n) return;
    var d = +n.getAttribute('data-d'), c = getCi(d), v = n.value.slice(0, 140);
    if ((c ? c.nota || '' : '') !== v) { setCi(d, { nota: v }); agendar(d); }
  }
  function ligaNota() {
    var n = $('#nota'); if (!n) return;
    n.addEventListener('blur', guardaNota); n.addEventListener('keydown', function (e) { if (e.key === 'Enter') n.blur(); });
  }
  /* lista das missões de hoje: serve pra escolher a próxima e pra reabrir uma que já foi feita */
  function listaH(d, ts, ci) {
    return '<div class="lista">' + ts.map(function (k, i) {
      var A = AREAS[areaDe(k)], on = marcada(ci, k), uma = umaArea();
      return '<button type="button" class="lin' + (on ? ' ok' : '') + '" data-act="foco" data-k="' + k + '"><span class="ic" style="color:' + A.cor + '">' + (uma ? i + 1 : esc(A.curto.charAt(0))) + '</span><span class="nm">' + esc(uma ? missaoDoDia(k, d).titulo : A.nome) + '</span>' +
        '<span class="go">' + (on ? checkSvg() + '<span class="sr">Feita</span>' : '›') + '</span></button>';
    }).join('') + '</div>';
  }
  /* revisão da semana na tela Hoje: as mesmas 3 perguntas, uma por vez */
  function revisaoH(sem) {
    var rv = revisaoDe(sem) || {}, tm = S.tmp['rev' + sem] || { v: rv.vitoria || '', t: rv.travou || '', a: rv.ajuste || '' }, p = S.tmp.revP || 0;
    return [['v', 'Qual foi tua vitória da semana?'], ['t', 'O que travou?'], ['a', 'O que tu vai ajustar na próxima semana?']].map(function (q, i) {
      return '<div class="qs"' + (i === p ? '' : ' hidden') + '><div class="conta"><span>Revisão da semana ' + sem + '</span><span>' + (i + 1) + ' de 3</span></div><h2 tabindex="-1" data-foco>' + q[1] + '</h2>' +
        '<textarea class="inp" data-rev="' + q[0] + '" maxlength="500" aria-label="' + q[1] + '">' + esc(tm[q[0]]) + '</textarea>' +
        (i < 2 ? '<button type="button" class="btn block" data-act="revPasso" data-i="' + (i + 1) + '">Próxima</button>' : '<button type="button" class="btn block" data-act="salvarRev" data-s="' + sem + '">Salvar revisão</button>') +
        (i ? '<div class="links"><button type="button" data-act="revPasso" data-i="' + (i - 1) + '">Voltar</button></div>' : '') + '</div>';
    }).join('');
  }
  function zapAcomp() { var m = S.data.membro; return waLink('Fala MG! Aqui é ' + m.nome + '. Tô na semana grátis do Desafio MG' + (m.quem ? ', vim pelo convite de ' + m.quem : '') + '. Quero começar o meu acompanhamento.'); }
  function faltaChamar() { return S.data.membro.teste && !ls('mg_chamei_' + S.code); }
  /* convites (WhatsApp do convidado ou lembrete): um só, e só com o dia fechado, quando não disputam com nada */
  function conviteH(semLembrete) {
    if (faltaChamar()) return '<div class="extra"><p>Chama a gente pra começar<br>teu acompanhamento.</p><a class="btn sm dark" data-act="chamei" target="_blank" rel="noopener" href="' + zapAcomp() + '">WhatsApp</a></div>';
    if (!semLembrete && pushSuportado() && Notification.permission === 'default' && !ls('mg_push') && !ls('mg_push_x'))
      return '<div class="extra"><p>Quer um lembrete<br>no fim do dia?</p><button type="button" class="btn sm dark" data-act="pushOn">Ativar</button><button type="button" class="x" data-act="pushX" aria-label="Agora não">×</button></div>';
    return '';
  }
  /* esquece o que estava aberto na tela Hoje (lista, pergunta do dia, missão reaberta) */
  function soltaHoje() { S.tmp.fechar = null; S.tmp.lista = false; if (S.tmp.foco && marcada(getCi(diaAtual()), S.tmp.foco)) S.tmp.foco = null; }

  function telaDia(d) { return d >= 1 && d < diaAtual() ? telaPassado(d) : telaHoje(); }
  function telaHoje() {
    var d = diaAtual(), m = S.data.membro, sem = semanaDoDia(d), nome = esc(primeiroNome()), ci = getCi(d) || { feito: {}, humor: null, nota: '' };
    if (S.tmp.hjd !== d) { S.tmp.hjd = d; S.tmp.foco = null; S.tmp.revP = 0; soltaHoje(); }
    var ts = tarefas(d), pend = ts.filter(function (k) { return !marcada(ci, k); }), feitas = ts.length - pend.length, foco = ts.indexOf(S.tmp.foco) >= 0 ? S.tmp.foco : null;
    var fala = falaInicio(d), celebra = S.tmp.celebra, fechou = S.tmp.fechou, an = S.tmp.anim, c = '', lk = [], et, H = '<h2 tabindex="-1" data-foco>';
    S.tmp.celebra = S.tmp.fechou = false; S.tmp.anim = null;
    /* onde a pessoa está no dia */
    var base = !pend.length ? (S.tmp.fechar ? 'responde' : ci.humor ? 'fechado' : 'fim') : pend.length > 1 && !umaArea() ? 'escolha' : 'missao';
    if (faltaChamar() && !feitoDia(d) && ls('mg_chama_x_' + S.code) !== String(hoje())) et = 'chama';
    else if (ts[0] === 'rev') et = feitas ? 'fechado' : 'revisao';
    else et = foco ? 'missao' : S.tmp.lista && ts.length > 1 && base !== 'escolha' ? 'lista' : base;
    var falaH = fala ? '<p class="fala ' + fala.tipo + '">' + esc(fala.t) + '</p>' : '';

    if (et === 'chama') {
      c = '<div class="card chama">' + H + 'Chama a gente pra começar teu acompanhamento</h2><p>Ele faz parte dos teus 7 dias grátis. A mensagem já vai pronta.</p>' +
        '<a class="btn block" data-act="chamei" target="_blank" rel="noopener" href="' + zapAcomp() + '">Chamar no WhatsApp</a></div>';
      lk = [['chamaDepois', ts[0] === 'rev' ? 'Fazer a revisão da semana' : 'Ver as missões de hoje']];
    } else if (et === 'revisao') {
      c = (S.tmp.revP ? '' : falaH) + revisaoH(sem);
    } else if (et === 'escolha') {
      c = falaH + H + (feitas ? 'Boa! Qual é a próxima?' : 'Por qual área tu quer começar hoje?') + '</h2>' + (feitas || fala ? '' : '<p class="sub">Uma missão por vez.</p>') + listaH(d, ts, ci);
    } else if (et === 'lista') {
      c = H + 'Missões de hoje</h2>' + listaH(d, ts, ci); lk = [['listaVoltar', 'Voltar']];
    } else if (et === 'missao') {
      if (!foco) foco = pend[0];
      var on = marcada(ci, foco);
      c = (base === 'missao' ? falaH : '') + misCard(foco, d, ci, true, ts.length < 2 || on ? '' : (feitas + 1) + ' de ' + ts.length, fala && fala.tipo === 'retomada') +
        (m.gatilho && !on && AREAS[foco] ? '<p class="momento">Teu momento fixo: <b>' + esc(m.gatilho) + '</b></p>' : '');
      if (ts.length > 1) lk = [base === 'escolha' ? ['focoVoltar', 'Escolher outra área'] : ['verLista', 'Ver as missões de hoje']];
      else if (on) lk = [['focoVoltar', 'Voltar']];
    } else if (et === 'fim') {
      c = anel(false) + H + (d === 90 ? 'Carta escrita' : 'Missões concluídas') + '</h2><p class="sub">Boa, ' + nome + '!<br>Falta só contar como foi o teu dia.</p>' +
        '<button type="button" class="btn block" data-act="fechar">Fechar meu dia</button><p class="aviso">Responde só quando o teu dia acabar.</p>';
    } else if (et === 'responde') {
      c = H + 'Como foi o teu dia?</h2>' + (ci.humor && S.tmp.fechar === 'ajuste' ? '' : '<p class="aviso">Responde só quando o teu dia acabar.</p>') + escala(d, ci) +
        '<div class="depois">' + (ci.humor ? campoNota(d, ci) + '<button type="button" class="btn block" data-act="concluir">' + (S.tmp.fechar === 'ajuste' ? 'Salvar' : 'Concluir') + '</button>' : linksH([['fecharVoltar', 'Meu dia ainda não acabou']])) + '</div>';
    } else {
      var rev = ts[0] === 'rev', sq = sequencia();
      c = anel(true) + H + (rev ? 'Semana ' + sem + ' revisada' : 'Dia ' + d + ' fechado') + '</h2>' + (sq > 1 && !MARCOS[sq] ? '<p class="seq">' + sq + ' dias seguidos</p>' : '') +
        '<p class="frase">' + fraseFecho(d) + '</p>';
      lk = rev ? [['revAjustar', 'Ajustar a revisão']] : [['fechar', 'Ajustar resposta']];
    }
    if (et === 'fim' || (et === 'fechado' && ts[0] !== 'rev')) lk.push(ts.length > 1 ? ['verLista', 'Rever missões'] : ['foco', 'Rever a carta', ts[0]]);

    var palco = et === 'fim' || et === 'fechado';
    render('<div class="wrap hoje"><div class="stack">' + cabHoje(d) + '<section class="cena e-' + et + (palco ? ' palco' : '') + (celebra || fechou ? ' anima' : '') + '">' + c + linksH(lk) + (et === 'fechado' ? conviteH(ts[0] === 'rev' || d === 90) : '') + '</section></div></div>' + nav('hoje'));
    ligaNota();

    /* movimento: só em resposta ao que a pessoa fez */
    if (an) Array.prototype.forEach.call($app.querySelectorAll('.cena > *'), function (el, i) { el.classList.add('sl-' + an); el.style.animationDelay = (i * 0.05) + 's'; });
    if (an || celebra || fechou) { var f = $('.cena [data-foco]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }
    if (celebra && et === 'fim') setTimeout(function () { burst($('.anel'), 30); tic([20, 40, 20, 40, 60]); }, 250);
    if ((celebra || fechou) && et === 'fechado') setTimeout(function () { burst($('.anel'), 22, ['#ff4331', '#f4f5f7', '#a9adb7', '#ffffff']); tic([20, 40, 60]); }, 650);
    popHumor();
    if (ehAniversario() && !S.tmp.nivBurst) { S.tmp.nivBurst = true; setTimeout(function () { burst($('.oi'), 40); tic([20, 40, 20, 40, 60]); }, 600); }
    introAuto(true, sem);
  }
  function popHumor() {
    var p = S.tmp.popH, b = $app.querySelector('.humor button.on'), x = $('.depois'); S.tmp.popH = 0; if (!p || !b) return;
    b.classList.add('pop'); if (x && p === 2) x.classList.add('novo'); burst(b.firstChild, 10); try { b.focus({ preventScroll: true }); } catch (e) { }
  }
  /* dia que já passou: ajusta o que marcou e como foi (vem do resumo, na Jornada) */
  function telaPassado(d) {
    var ci = getCi(d) || { feito: {}, humor: null, nota: '' }, sem = semanaDoDia(d), S0 = SEMANAS[sem - 1], h;
    h = '<div class="wrap">' + topo('<a class="chip" href="#/resumo/' + d + '">Ver resumo</a>') + '<div class="stack"><div class="dia-hd"><div class="kick">Semana ' + sem + ' · ' + esc(S0.tema) + '</div>' +
      '<h1>Dia ' + d + ' <span class="muted" style="font-size:18px">' + dataDoDia(d) + '</span></h1><p class="muted" style="margin:6px 0 0">Ajusta o que tu marcou nesse dia.</p></div>';
    if (ehRevisao(d)) {
      var rv = revisaoDe(sem) || {}, tm = S.tmp['rev' + sem] || { v: rv.vitoria || '', t: rv.travou || '', a: rv.ajuste || '' };
      h += '<div class="card mis ' + (feitoDia(d) ? 'feito' : '') + '" style="display:block"><h3>Revisão da semana ' + sem + '</h3><p>' + esc(S0.resumo) + '</p>' + formRev(sem, tm) + '</div>';
    } else {
      tarefas(d).forEach(function (k) { h += misCard(k, d, ci, false); });
      h += '<div class="card"><h3>Como foi esse dia?</h3>' + escala(d, ci) + campoNota(d, ci) + '</div>';
    }
    render(h + '<a class="btn dark block" href="#/hoje">Voltar pra hoje</a></div></div>' + nav('jornada'));
    ligaNota(); popHumor();
  }
  function formRev(sem, tm) {
    return '<label class="lb">Qual foi tua vitória da semana?</label><textarea class="inp" data-rev="v" maxlength="500">' + esc(tm.v) + '</textarea>' +
      '<label class="lb">O que travou?</label><textarea class="inp" data-rev="t" maxlength="500">' + esc(tm.t) + '</textarea>' +
      '<label class="lb">O que tu vai ajustar na próxima semana?</label><textarea class="inp" data-rev="a" maxlength="500">' + esc(tm.a) + '</textarea>' +
      '<button class="btn block" style="margin-top:14px" data-act="salvarRev" data-s="' + sem + '">Salvar revisão</button>';
  }
  function guardaRev() {
    var b = $('[data-act=salvarRev]'), g = function (k) { var e = $('[data-rev=' + k + ']'); return e ? e.value : ''; };
    if (b) S.tmp['rev' + b.getAttribute('data-s')] = { v: g('v'), t: g('t'), a: g('a') };
  }
  function naTelaHoje() { var p = location.hash.replace(/^#\/?/, '').split('/'); return p[0] === '' || p[0] === 'hoje' || (p[0] === 'dia' && +p[1] >= diaAtual()); }
  function vai(an) { clearTimeout(S.tmp.tf); S.tmp.anim = an; telaDia(0); }
  /* toque duplo sem querer no mesmo botão: o segundo não conta, senão desfaz o que a pessoa acabou de marcar */
  function repique(id) { var n = Date.now(), r = S.tmp.rpq === id && n - S.tmp.rpqT < 600; S.tmp.rpq = id; if (!r) S.tmp.rpqT = n; return r; }
  ACTS.toggle = function (t) {
    var d = +t.getAttribute('data-d'), k = t.getAttribute('data-k'), c = getCi(d), f = {};
    if (repique(d + k)) return;
    if (c && c.feito) for (var x in c.feito) f[x] = c.feito[x];
    clearTimeout(S.tmp.tf);
    f[k] = !f[k]; setCi(d, { feito: f }); enfileirar(d);
    var card = t.closest('.mis'), solo = card && card.classList.contains('solo');
    if (card) { card.classList.toggle('feito', !!f[k]); card.classList.toggle('hint', solo && !f[k]); }
    if (f[k]) { burst(t.querySelector('.box'), 18); tic([14, 30, 14]); }
    if (solo) S.tmp.foco = f[k] ? null : k;
    if (f[k] && solo) {
      t.setAttribute('aria-checked', 'true'); t.querySelector('.cap').innerHTML = '<b>Feito</b>';
      S.tmp.lista = false;
      S.tmp.tf = setTimeout(function () { if (naTelaHoje()) { S.tmp.celebra = true; vai('dn'); } }, 850);
      return;
    }
    telaDiaRefresh(d);
  };
  ACTS.foco = function (t) { S.tmp.foco = t.getAttribute('data-k'); vai('dn'); };
  ACTS.focoVoltar = function () { S.tmp.foco = null; vai('dp'); };
  ACTS.verLista = function () { var an = S.tmp.foco || !tudoFeito(diaAtual()) ? 'dp' : 'dn'; S.tmp.foco = null; S.tmp.lista = true; vai(an); };
  ACTS.listaVoltar = function () { S.tmp.lista = false; vai(tudoFeito(diaAtual()) ? 'dp' : 'dn'); };
  ACTS.fechar = function () { var c = getCi(diaAtual()); S.tmp.fechar = c && c.humor ? 'ajuste' : 'novo'; vai('dn'); };
  ACTS.fecharVoltar = function () { S.tmp.fechar = null; vai('dp'); };
  ACTS.concluir = function () {
    var d = diaAtual(), b = $('.humor .on'), n = $('#nota'), p = {};
    if (b) p.humor = +b.getAttribute('data-v'); if (n) p.nota = n.value.slice(0, 140);
    clearTimeout(S.timers[d]); setCi(d, p); enfileirar(d);
    S.tmp.fechou = S.tmp.fechar !== 'ajuste'; S.tmp.fechar = null; vai(S.tmp.fechou ? null : 'dp');
  };
  ACTS.chamei = function () { ls('mg_chamei_' + S.code, '1'); setTimeout(route, 600); };
  ACTS.chamaDepois = function () { ls('mg_chama_x_' + S.code, String(hoje())); vai('dn'); };
  function telaDiaRefresh(d) { var y = window.scrollY, n = $('#nota'); var v = n ? n.value : null; telaDia(d === diaAtual() ? 0 : d); if (v != null && $('#nota')) $('#nota').value = v; window.scrollTo(0, y); }
  ACTS.humor = function (t) {
    var d = +t.getAttribute('data-d'), v = +t.getAttribute('data-v'), c = getCi(d), tinha = c && c.humor, tira = tinha === v;
    if (repique('h' + d + v)) return;
    guardaNota(); setCi(d, { humor: tira ? null : v }); if (!tira) { S.tmp.popH = tinha ? 1 : 2; tic([12, 30, 12]); }
    enfileirar(d); telaDiaRefresh(d);
  };
  ACTS.revPasso = function (t) {
    var i = +t.getAttribute('data-i'), volta = i < (S.tmp.revP || 0), fl = $('.fala'); S.tmp.revP = i; if (fl) fl.hidden = i > 0;
    Array.prototype.forEach.call(document.querySelectorAll('.qs'), function (q, k) { q.hidden = k !== i; q.classList.remove('sl-dn', 'sl-dp'); if (k === i) { q.classList.add(volta ? 'sl-dp' : 'sl-dn'); q.querySelector('h2').focus({ preventScroll: true }); } });
    window.scrollTo(0, 0);
  };
  ACTS.revAjustar = function () { location.hash = '#/semana/' + semanaDoDia(diaAtual()); };
  ACTS.gatChip = function (t) { var i = $('#gat'); if (i) i.value = t.getAttribute('data-t'); var bs = document.querySelectorAll('.momentos .pst'); for (var k = 0; k < bs.length; k++) bs[k].classList.toggle('at', bs[k] === t); };
  ACTS.gatilho = function () {
    var v = ($('#gat').value || '').trim(); if (!v) { toast('Escolhe ou escreve o teu momento primeiro.'); return; }
    rpc('salvar_gatilho', { p_codigo: S.code, p_texto: v }).then(function (r) { if (r.ok) { S.data.membro.gatilho = v.slice(0, 200); ls('mg_cache', JSON.stringify(S.data)); toast('Momento salvo'); route(); } else toast('Não deu pra salvar.'); }).catch(function () { toast('Sem conexão.'); });
  };
  ACTS.salvarRev = function (t) {
    var sem = +t.getAttribute('data-s'), g = function (k) { var e = $('[data-rev=' + k + ']'); return e ? e.value : ''; };
    var v = g('v'), tr = g('t'), a = g('a');
    if (!(v + tr + a).trim()) { toast('Responde pelo menos uma pergunta.'); return; }
    t.disabled = true; t.textContent = 'Salvando…';
    rpc('salvar_revisao', { p_codigo: S.code, p_semana: sem, p_vitoria: v, p_travou: tr, p_ajuste: a }).then(function (r) {
      t.disabled = false; t.textContent = 'Salvar revisão';
      if (!r.ok) { toast('Não deu pra salvar.'); return; }
      var rv = revisaoDe(sem); if (rv) { rv.vitoria = v; rv.travou = tr; rv.ajuste = a; } else S.data.revisoes.push({ semana: sem, vitoria: v, travou: tr, ajuste: a });
      delete S.tmp['rev' + sem];
      var dRev = sem * 7;
      if (sem <= 12 && dRev <= diaAtual()) { var c = getCi(dRev), f = {}; if (c && c.feito) for (var x in c.feito) f[x] = c.feito[x]; f.rev = true; setCi(dRev, { feito: f }); enfileirar(dRev); }
      S.tmp.revP = 0; S.tmp.fechou = naTelaHoje();
      ls('mg_cache', JSON.stringify(S.data)); toast('Revisão salva'); route();
    }).catch(function () { t.disabled = false; t.textContent = 'Salvar revisão'; toast('Sem conexão. Tenta de novo.'); });
  };

  /* ---------- introdução (depois de escolher as áreas) ---------- */
  function semMissoes(a, sem) { var o = [], d, M; for (d = (sem - 1) * 7 + 1; d <= Math.min(sem * 7, 90); d++) { M = missaoDoDia(a, d); if (M.tipo === 'missao') o.push(M.titulo); } return o; }
  function introSlides(modo) {
    var m = S.data.membro, hj = diaAtual(), sem = semanaDoDia(hj), S0 = SEMANAS[sem - 1], fase = FASES[S0.fase], nome = esc(primeiroNome()), sl = [], i;
    var tick = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var logo = '<img class="il" src="../assets/logo-mg.png" alt="MG">';
    if (modo === 'inicio') sl.push({ v: logo, t: 'Bora, ' + nome + '.', p: 'Tu escolheu: <b>' + esc(nomeAreas(m.areas)) + '</b>.<br>Agora são 90 dias, um de cada vez.' });
    if (modo === 'inicio' || sem === 1 || sem === 5 || sem === 9) {
      var bars = '', labs = '';
      for (i = 1; i <= 3; i++) { bars += '<i class="' + (i <= S0.fase ? 'on' : '') + '"></i>'; labs += '<span class="' + (i === S0.fase ? 'on' : '') + '">' + FASES[i].nome + '</span>'; }
      sl.push({ v: '<div class="ph">' + bars + '</div><div class="phl">' + labs + '</div>', t: 'Fase ' + S0.fase + ' · ' + fase.nome, p: esc(fase.frase) + '.' + (S0.fase === 1 ? '<br>Os primeiros 28 dias são pra criar o ritmo.' : '') });
    }
    sl.push({ v: '<div class="wk"><small>Semana</small><b>' + sem + '</b><small>de 13</small></div>', t: esc(S0.tema), p: (modo === 'inicio' ? 'Essa vai ser a tua primeira semana.<br>' : '') + esc(S0.resumo) });
    m.areas.forEach(function (a) {
      var A = AREAS[a];
      sl.push({ v: '<div class="abg" style="color:' + A.cor + ';border-color:' + A.cor + '">' + esc(A.curto.charAt(0)) + '</div>', sm: 1, t: esc(A.nome),
        p: (a === 'fe' ? '<b>Foco da semana:</b> ' + esc(S0.fe) + '<br>' : '') + (umaArea() ? 'Duas tarefas pequenas por dia. A primeira, nesta semana:' : 'Uma tarefa pequena por dia. Nesta semana tu vai fazer:'),
        l: semMissoes(a, sem).map(esc) });
      if (umaArea()) sl.push({ v: '<div class="abg" style="color:' + A.cor + ';border-color:' + A.cor + '">2</div>', sm: 1, t: 'A segunda tarefa', p: 'Um hábito curto na mesma área, pra firmar. Nesta semana:', l: semMissoes(tarefasDe(m.areas)[1], sem).map(esc) });
    });
    if (modo === 'inicio') {
      sl.push({ v: '<div class="mk"><div class="mkb"><b>Fez a missão?</b><small>Toca no quadrado.</small></div><span class="mkbox">' + tick + '</span><span class="mkfi"></span></div>', t: 'Uma missão por vez', p: 'Fez a tarefa? Toca no <b>quadrado da direita</b> e ele fica verde. Aí o app te leva pra próxima, até fechar o dia.' });
    }
    sl.push({ v: logo, t: modo === 'inicio' ? 'Tudo pronto, ' + nome + '.' : 'Bora pra semana ' + sem + ', ' + nome + '.', p: 'O dia ' + hj + ' de 90 te espera.' });
    return sl;
  }
  function introRender() {
    var o = $('#intro'); if (!o) return;
    var sl = introSlides(S.tmp.introM), i = S.tmp.introI || 0, s = sl[i], last = i === sl.length - 1, d = 0.1, h = '';
    var visto = i <= (S.tmp.introMax == null ? -1 : S.tmp.introMax);
    var dots = sl.map(function (x, k) { return '<button class="' + (k === i ? 'on' : '') + '" data-act="introGo" data-i="' + k + '" aria-label="Tela ' + (k + 1) + ' de ' + sl.length + '"></button>'; }).join('');
    h += '<div class="vis rv' + (s.sm ? ' sm' : '') + '" style="--d:' + d + 's">' + s.v + '</div>'; d += 0.6;
    h += '<h2 class="rv" style="--d:' + d + 's">' + s.t + '</h2>'; d += 0.8;
    if (s.p) { h += '<p class="rv" style="--d:' + d + 's">' + s.p + '</p>'; d += 0.9; }
    if (s.l && s.l.length) { h += '<ul class="rl">' + s.l.map(function (x) { var r = '<li class="rv" style="--d:' + d + 's">' + x + '</li>'; d += 0.65; return r; }).join('') + '</ul>'; }
    var hd = d + 0.4, dir = S.tmp.introDir || 0; S.tmp.introDir = 0;
    o.classList.toggle('all', visto);
    S.tmp.introMax = Math.max(S.tmp.introMax == null ? -1 : S.tmp.introMax, i);
    o.innerHTML = '<div class="sk">' + (last ? '' : '<button data-act="introFim">Pular</button>') + '</div><div class="sl' + (dir > 0 ? ' dn' : dir < 0 ? ' dp' : '') + '">' + h + '</div>' +
      '<div class="dots">' + dots + '</div>' +
      (last ? '<button class="btn block nx rv" style="--d:' + hd + 's" data-act="introFim">Começar</button>'
            : '<div class="hint rv" style="--d:' + hd + 's">' + (i > 0 ? '‹ ' : '') + 'Arraste para o lado ›</div>');
  }
  function introMove(dir) {
    var o = $('#intro'); if (!o || o.classList.contains('saindo')) return;
    var n = introSlides(S.tmp.introM).length, i = S.tmp.introI || 0, j = i + dir;
    if (j < 0 || j >= n) { var s = o.querySelector('.sl'); if (s) { s.style.transition = 'transform .2s, opacity .2s'; s.style.transform = ''; s.style.opacity = ''; } return; }
    S.tmp.introI = j; S.tmp.introDir = dir; tic(8); introRender();
  }
  function introGestos(o) {
    var sx = null, sy = null, dx = 0, arr = false;
    o.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; dx = 0; arr = false; });
    o.addEventListener('pointermove', function (e) {
      if (sx == null) return;
      var mx = e.clientX - sx, my = e.clientY - sy;
      if (!arr && Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my)) arr = true;
      if (arr) { dx = mx; var s = o.querySelector('.sl'); if (s) { s.style.animation = 'none'; s.style.transition = 'none'; s.style.transform = 'translateX(' + (dx * 0.7) + 'px)'; s.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 420)); } }
    });
    function solta() {
      if (sx == null) return;
      var foi = arr, d = dx; sx = null; arr = false; dx = 0;
      if (foi && Math.abs(d) > 55) introMove(d < 0 ? 1 : -1); else if (foi) { var s = o.querySelector('.sl'); if (s) { s.style.transition = 'transform .2s, opacity .2s'; s.style.transform = ''; s.style.opacity = ''; } }
    }
    o.addEventListener('pointerup', solta); o.addEventListener('pointercancel', solta);
  }
  document.addEventListener('keydown', function (e) { if (!$('#intro')) return; if (e.key === 'ArrowRight') introMove(1); else if (e.key === 'ArrowLeft') introMove(-1); });
  function showIntro(modo) {
    var o = $('#intro'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'intro'; o.className = 'intro'; document.body.appendChild(o);
    introGestos(o);
    S.tmp.introI = 0; S.tmp.introMax = -1; S.tmp.introDir = 0; S.tmp.introM = modo || (diaAtual() <= 7 ? 'inicio' : 'semana'); introRender();
  }
  function introAuto(eHoje, sem) {
    if (!eHoje || !S.code || $('#intro')) return;
    var v = ls('mg_sem_' + S.code);
    if (v === String(sem)) return;
    showIntro(v == null && diaAtual() <= 7 ? 'inicio' : 'semana');
  }
  ACTS.intro = function () { showIntro(diaAtual() <= 7 ? 'inicio' : 'semana'); };
  ACTS.introGo = function (t) {
    var o = $('#intro'); if (!o || o.classList.contains('saindo')) return;
    var j = +t.getAttribute('data-i'), i = S.tmp.introI || 0; if (j === i) return;
    S.tmp.introDir = j > i ? 1 : -1; S.tmp.introI = j; introRender();
  };
  ACTS.introFim = function (t) {
    var o = $('#intro'); if (!o || o.classList.contains('saindo')) return;
    ls('mg_sem_' + S.code, String(semanaDoDia(diaAtual())));
    var rapido = !!(t && t.textContent && t.textContent.trim() === 'Pular');
    var txt = S.tmp.introM === 'inicio' ? 'Dia ' + diaAtual() + ' de 90' : 'Semana ' + semanaDoDia(diaAtual());
    location.hash = '#/hoje'; route(); window.scrollTo(0, 0);
    o.classList.add('saindo'); o.classList.toggle('rapido', rapido);
    o.innerHTML = rapido ? '' : '<div class="op"><div class="ring"></div><img class="lg" src="../assets/logo-mg.png" alt="MG"><div class="dd">' + esc(txt) + '</div></div>';
    var t1 = rapido ? 20 : 1500;
    setTimeout(function () { document.body.classList.add('entrando'); o.classList.add('fora'); }, t1);
    setTimeout(function () { o.remove(); document.body.classList.remove('entrando'); }, t1 + (rapido ? 450 : 950));
  };


  /* ---------- lembrete do fim do dia (notificação) ---------- */
  function fmtHora(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function horasOpts(sel) { var o = ''; for (var m = 1080; m <= 1380; m += 30) o += '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + fmtHora(m) + '</option>'; return o; }
  function pushSuportado() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function b64u(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function pushReg() { return navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.register('sw.js'); }).then(function () { return navigator.serviceWorker.ready; }); }
  function pushPintar() {
    var box = $('#pushbody'); if (!box) return;
    if (!pushSuportado()) { box.innerHTML = '<p class="small muted">Este navegador não deixa receber lembretes. No iPhone: abre o site no Safari, toca em Compartilhar, depois em <b>Adicionar à Tela de Início</b> e abre o app pelo ícone.</p>'; return; }
    if (Notification.permission === 'denied') { box.innerHTML = '<p class="small muted">As notificações estão bloqueadas neste aparelho. Libera nas configurações do navegador (ou do app) e volta aqui.</p>'; return; }
    box.innerHTML = '<p class="small muted">Carregando…</p>';
    pushReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return { sub: null };
      return rpc('status_push', { p_codigo: S.code, p_endpoint: sub.endpoint }).then(function (r) { return { sub: sub, st: r }; });
    }).then(function (x) {
      if (!$('#pushbody')) return;
      if (x.sub && x.st && x.st.ativo) {
        $('#pushbody').innerHTML = '<p style="margin:0 0 10px">Ligado: todo dia às <b>' + fmtHora(x.st.hora) + '</b>.</p><label class="lb">Mudar o horário</label><select class="inp" data-chg="pushHora">' + horasOpts(x.st.hora) + '</select>' +
          '<button class="btn ghost block" style="margin-top:12px" data-act="pushOff">Desligar lembrete</button>';
      } else {
        $('#pushbody').innerHTML = '<label class="lb">Que horas te avisar?</label><select class="inp" id="pushh">' + horasOpts(1260) + '</select>' +
          '<button class="btn block" style="margin-top:12px" data-act="pushOn">Ativar notificações</button>';
      }
    }).catch(function () { if ($('#pushbody')) $('#pushbody').innerHTML = '<p class="small muted">Não deu pra carregar agora. Tenta de novo daqui a pouco.</p>'; });
  }
  ACTS.pushOn = function (t) {
    var sel = $('#pushh'), hora = sel ? +sel.value : 1260, rot = t.textContent;
    t.disabled = true; t.textContent = 'Ativando…';
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw 'perm';
      return pushReg();
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(C.VAPID) }); }).then(function (sub) {
        return rpc('salvar_push', { p_codigo: S.code, p_sub: sub.toJSON(), p_hora: hora }).then(function (r) {
          if (!r.ok) throw 'srv';
          ls('mg_push', '1');
          try { reg.showNotification('Desafio MG', { body: 'Lembrete ligado. Todo dia às ' + fmtHora(hora) + ' eu te lembro de contar como foi o teu dia.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'ligado' }).catch(function () { }); } catch (e) { }
        });
      });
    }).then(function () { toast('Lembrete ligado'); route(); }).catch(function (e) {
      t.disabled = false; t.textContent = rot;
      toast(e === 'perm' ? 'Sem permissão. Libera as notificações pra ativar.' : 'Não deu pra ativar. Tenta de novo.');
    });
  };
  ACTS.pushHora = function (el) {
    var hora = +el.value;
    pushReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) throw 'sem';
      return rpc('salvar_push', { p_codigo: S.code, p_sub: sub.toJSON(), p_hora: hora });
    }).then(function (r) { if (!r.ok) throw 'srv'; toast('Horário salvo: ' + fmtHora(hora)); route(); }).catch(function () { toast('Não deu pra salvar o horário.'); });
  };
  ACTS.pushOff = function (t) {
    t.disabled = true;
    pushReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      return rpc('desligar_push', { p_codigo: S.code, p_endpoint: sub.endpoint }).then(function () { return sub.unsubscribe(); });
    }).then(function () { ls('mg_push', null); toast('Lembrete desligado'); route(); }).catch(function () { t.disabled = false; toast('Não deu pra desligar agora.'); });
  };
  ACTS.pushX = function () { ls('mg_push_x', '1'); route(); };
  document.addEventListener('change', function (e) { var t = e.target, c = t.getAttribute && t.getAttribute('data-chg'); if (c === 'pushHora') ACTS.pushHora(t); else if (c === 'fotoSel') ACTS.fotoSel(t); });

  /* ---------- jornada ---------- */
  function telaJornada() {
    var hj = diaAtual(), areas = S.data.membro.areas, h = '<div class="wrap">' + topo();
    h += '<div class="stack"><div><h1 style="font-size:30px">Tua jornada</h1><p class="muted" style="margin-top:6px">Toca num dia que já passou pra ver o resumo e o diagnóstico dele.</p></div>';
    h += '<div class="big"><div><b>' + totalFeitos() + '</b><span>dias feitos</span></div><div><b>' + sequencia() + '</b><span>sequência</span></div><div><b>' + melhorSeq() + '</b><span>melhor sequência</span></div></div>';
    h += '<div class="legend"><span><i style="background:var(--red)"></i>feito</span><span><i style="border:1px solid #2c2c33;background:#101012"></i>não marcado</span><span><i style="outline:2px solid var(--silver);outline-offset:-1px"></i>hoje</span><span><i style="background:var(--silver);border-radius:50%;width:7px;height:7px"></i>revisão</span></div>';
    var faseAtual = 0;
    for (var s = 1; s <= 13; s++) {
      var W = SEMANAS[s - 1];
      if (W.fase !== faseAtual) { faseAtual = W.fase; var F = FASES[faseAtual], ini = (faseAtual === 1 ? 1 : faseAtual === 2 ? 29 : 57), fim = (faseAtual === 1 ? 28 : faseAtual === 2 ? 56 : 90); h += '<div class="fase-h"><h2>Fase ' + faseAtual + ' · ' + esc(F.nome) + '</h2><span>dias ' + ini + ' a ' + fim + '</span></div>'; }
      var cells = '', ds = (s - 1) * 7 + 1, de = Math.min(90, s * 7);
      for (var d = ds; d <= de; d++) {
        var cl = 'dd', ok = feitoDia(d);
        if (ok) cl += ' ok'; if (ehRevisao(d)) cl += ' rev';
        if (d === hj) cl += ' hoje'; else if (d < hj) cl += ' past'; else cl += ' fut';
        cells += '<button class="' + cl + '" ' + (d <= hj ? 'data-act="abrirDia" data-d="' + d + '"' : 'disabled') + '>' + d + '</button>';
      }
      var rv = revisaoDe(s), podeRev = hj >= ds && (s === 13 ? hj >= 85 : true);
      h += '<div class="card sem"><div class="t"><b>SEMANA ' + s + '</b><span>' + esc(W.tema) + '</span></div><div class="grid7">' + cells + '</div>' +
        (podeRev ? '<a class="revlink" href="#/semana/' + s + '">' + (rv ? 'Revisão feita. Ver ou editar' : (s * 7 <= hj || s === 13 ? 'Fazer a revisão da semana' : 'Revisão desta semana')) + '</a>' : '') + '</div>';
    }
    h += '<p class="small muted">Áreas: ' + esc(nomeAreas(areas)) + '</p></div></div>' + nav('jornada');
    render(h);
  }
  ACTS.abrirDia = function (t) { var d = +t.getAttribute('data-d'); location.hash = d < diaAtual() ? '#/resumo/' + d : '#/hoje'; };
  /* ---------- resumo de um dia que já passou ---------- */
  var HV = ['', 'Pesado', 'Ruim', 'Ok', 'Bom', 'Ótimo'], DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function dataDoDia(d) {
    var p = String(S.data.membro.inicio).slice(0, 10).split('-'), x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + d - 1));
    var z = function (n) { return (n < 10 ? '0' : '') + n; };
    return DSEM[x.getUTCDay()] + ', ' + z(x.getUTCDate()) + '/' + z(x.getUTCMonth() + 1);
  }
  function seqAte(d) { var n = 0, x = d; while (x >= 1) { var e = estadoDia(x); if (e === 1) n++; else if (e === -1) break; x--; } return n; }
  function listaE(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  function diagnosticoDia(d, ci, tipo) {
    var h = ci.humor, nota = String(ci.nota || ''), t = [], tag, cls;
    if (tipo === 'revisao') {
      var sem = semanaDoDia(d), rv = revisaoDe(sem), n = 0, x;
      for (x = d - 6; x < d; x++) if (feitoDia(x)) n++;
      var preench = rv && (rv.vitoria || rv.travou || rv.ajuste);
      tag = preench ? 'Revisão feita' : 'Revisão em branco'; cls = preench ? 'forte' : 'branco';
      t.push('Nesta semana tu fez missão em ' + n + ' de 6 dias' + (n >= 5 ? ': semana forte.' : n >= 3 ? ': dá pra subir um pouco.' : ': foi uma semana difícil, e tudo bem recomeçar.'));
      t.push(preench ? 'Tu apontou o que deu certo, o que travou e o ajuste. Leva esse ajuste pra semana que vem.' : 'A revisão leva 2 minutos e mostra o que ajustar. Dá pra fazer agora.');
      return { tag: tag, cls: cls, texto: t.join(' ') };
    }
    if (tipo === 'final') {
      var ok = ci.feito && ci.feito.final;
      return { tag: ok ? 'Desafio fechado' : 'Carta pendente', cls: ok ? 'forte' : 'parcial', texto: ok ? 'Tu chegou ao dia 90 com ' + totalFeitos() + ' dias de missão feitos. Isso é prova, não discurso.' : 'Falta a carta pra ti mesmo. Escreve numa nota do celular e marca aqui.' };
    }
    var ts = tarefas(d), falt = ts.filter(function (k) { return !marcada(ci, k); }), n2 = ts.length, f = n2 - falt.length;
    falt = falt.map(function (k) { return umaArea() ? '“' + missaoDoDia(k, d).titulo + '”' : AREAS[k].curto; });
    if (f === n2) {
      if (h >= 4) { tag = 'Dia forte'; cls = 'forte'; t.push('Tu cumpriu tudo e fechou o dia com a cabeça boa. Esse é o ritmo que vira hábito.'); }
      else if (h === 3) { tag = 'Dia sólido'; cls = 'forte'; t.push('Tu cumpriu tudo, num dia só ok. Constância vale mais que empolgação: manter nesse nível já constrói o hábito.'); }
      else if (h) { tag = 'Dia pesado, cumprido'; cls = 'forte'; t.push('Tu cumpriu tudo mesmo num dia pesado. Isso é constância de verdade. Descansa, e se precisar, amanhã começa pela versão mínima.'); }
      else { tag = 'Dia cumprido'; cls = 'forte'; t.push('Tu cumpriu tudo. Só faltou contar como foi o dia: é isso que fecha o dia e mostra o teu padrão.'); }
    } else if (f > 0) {
      tag = 'Dia parcial'; cls = 'parcial';
      t.push('Tu fez ' + f + ' de ' + n2 + ' missões. Ficou faltando ' + listaE(falt) + '. Parcial conta: o que importa é não zerar.');
      if (h && h <= 2) t.push('O dia foi pesado, então fazer parte já foi uma vitória.');
      else t.push('Quando faltar tempo, começa pela versão mínima.');
    } else {
      tag = h ? 'Dia sem missão' : 'Dia em branco'; cls = 'branco';
      t.push(h ? 'Tu contou como foi o dia, mas não marcou missão.' : 'Esse dia ficou em branco.');
      t.push('Acontece, e um dia isolado não decide nada. O que decide é voltar: na próxima, vai de versão mínima.');
    }
    var sq = seqAte(d); if (f > 0 && sq >= 2) t.push('Sequência: ' + sq + ' dias seguidos até aqui.');
    if (/cansad|exaust|sono|dormi mal|sem energia/i.test(nota)) t.push('Tu falou de cansaço: dorme cedo e faz a missão logo no começo do dia, quando a energia é maior.');
    else if (/sem tempo|correria|corrido|trabalh|prova|faculdade/i.test(nota)) t.push('Tu falou de falta de tempo: trava um horário fixo pra missão ou usa a versão mínima.');
    return { tag: tag, cls: cls, texto: t.join(' ') };
  }
  function telaResumo(d) {
    var hj = diaAtual();
    if (!d || d < 1) { location.hash = '#/jornada'; return; }
    if (d >= hj && !acabou()) { location.hash = d === hj ? '#/hoje' : '#/jornada'; return; }
    var m = S.data.membro, areas = m.areas, ci = getCi(d) || { feito: {}, humor: null, nota: '' }, sem = semanaDoDia(d), S0 = SEMANAS[sem - 1];
    var tipo = missaoDoDia(areas[0], d).tipo, dg = diagnosticoDia(d, ci, tipo), li = [], k = 0;
    function L(cls, html) { li.push('<li class="' + cls + ' rv" style="--d:' + (0.25 + 0.09 * k++).toFixed(2) + 's">' + html + '</li>'); }
    if (tipo === 'revisao') {
      var rv = revisaoDe(sem) || {};
      L(rv.vitoria ? 'ok' : 'no', '<b>Vitória da semana:</b> ' + (rv.vitoria ? esc(rv.vitoria) : 'não respondeu'));
      L(rv.travou ? 'ok' : 'no', '<b>O que travou:</b> ' + (rv.travou ? esc(rv.travou) : 'não respondeu'));
      L(rv.ajuste ? 'ok' : 'no', '<b>Ajuste pra próxima semana:</b> ' + (rv.ajuste ? esc(rv.ajuste) : 'não respondeu'));
    } else if (tipo === 'final') {
      L(ci.feito && ci.feito.final ? 'ok' : 'no', '<b>Carta pra ti mesmo:</b> ' + (ci.feito && ci.feito.final ? 'feita' : 'não marcada'));
    } else {
      var ts = tarefas(d);
      L('inf', '<b>Missões:</b> ' + ts.filter(function (k) { return marcada(ci, k); }).length + ' de ' + ts.length);
      ts.forEach(function (k, i) { var on = marcada(ci, k); L(on ? 'ok' : 'no', '<b>' + (umaArea() ? 'Missão ' + (i + 1) : esc(AREAS[k].curto)) + ':</b> ' + esc(missaoDoDia(k, d).titulo) + (on ? '' : ' (não registrada)')); });
    }
    if (tipo !== 'revisao') {
      L(ci.humor ? 'inf' : 'no', ci.humor ? '<b>Como foi o dia:</b> ' + ci.humor + ' · ' + HV[ci.humor] : '<b>Como foi o dia:</b> não respondeu');
      if (ci.nota) L('inf', '<b>Tua nota:</b> “' + esc(ci.nota) + '”');
    }
    var h = '<div class="wrap">' + topo('<a class="chip" href="#/jornada">Voltar</a>') + '<div class="stack">' +
      '<div class="dia-hd"><div class="kick">Semana ' + sem + ' · ' + esc(S0.tema) + '</div><h1>Dia ' + d + ' <span class="muted" style="font-size:18px">' + dataDoDia(d) + '</span></h1></div>' +
      '<div class="card"><h3>Resumo do dia</h3><ul class="topicos">' + li.join('') + '</ul></div>' +
      '<div class="card diag ' + dg.cls + '"><span class="tagd">' + esc(dg.tag) + '</span><h3>Diagnóstico</h3><p>' + esc(dg.texto) + '</p></div>' +
      '<div class="acts"><a class="btn dark block" href="#/' + (tipo === 'revisao' ? 'semana/' + sem : 'dia/' + d) + '">' + (tipo === 'revisao' ? 'Ver ou editar a revisão' : 'Ajustar esse dia') + '</a></div>' +
      '</div></div>' + nav('jornada');
    render(h);
  }
  function telaSemana(sem) {
    if (!sem || sem < 1 || sem > 13) { location.hash = '#/jornada'; return; }
    var W = SEMANAS[sem - 1], rv = revisaoDe(sem) || {}, tm = S.tmp['rev' + sem] || { v: rv.vitoria || '', t: rv.travou || '', a: rv.ajuste || '' };
    render('<div class="wrap">' + topo('<a class="chip" href="#/jornada">Voltar</a>') + '<div class="stack"><div><div class="kick" style="color:var(--red2);font-size:12.5px;letter-spacing:.16em;text-transform:uppercase;font-weight:700">Semana ' + sem + '</div><h1 style="font-size:30px;margin-top:4px">' + esc(W.tema) + '</h1></div>' +
      '<div class="card"><p>' + esc(W.resumo) + '</p>' + formRev(sem, tm) + '</div></div></div>' + nav('jornada'));
  }

  /* ---------- perfil ---------- */
  function telaPerfil() {
    S.tmp = S.tmp || {}; S.tmp.gen = S.data.membro.genero || null;
    var m = S.data.membro, pk = C.PACOTES[m.pacote] || C.PACOTES[1], rest = m.valido_ate ? diasEntre(hoje(), m.valido_ate) : null;
    var idade = idadeDe(m.nascimento), mom = ['Quando eu acordar', 'Depois do almoço', 'Quando eu chegar em casa', 'Antes de dormir'];
    var h = '<div class="wrap">' + topo() + '<div class="stack">';
    h += '<div class="card hero eu"><div class="euT"><div class="avw" data-act="fotoPick">' + avatar('lg') + '<span class="camb">' + '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>' + '</span></div>' +
      '<div class="hi"><h2>' + esc(primeiroNome()) + '</h2><p class="muted">' + esc(m.nome) + (idade != null ? ' · ' + idade + ' anos' : '') + '</p><span class="badge ativo">' + (m.teste ? 'Convidado' : esc(pk.nome)) + '</span>' +
      '</div></div>' +
      '<div class="fa">' + (m.foto ? '<button class="lk" data-act="fotoPick">Trocar foto</button><button class="lk" data-act="fotoTirar">Remover foto</button>' : '<button class="lk" data-act="fotoPick">Colocar foto</button>') + '</div>' +
      '<input type="file" id="fotoin" accept="image/*" hidden data-chg="fotoSel">' +
      '<div class="euF"><div class="euL"><label for="nmp">Como te chamar</label><input class="inp" id="nmp" maxlength="30" value="' + esc(m.apelido || '') + '"></div>' +
      '<div class="euL"><label for="nasc">Aniversário (opcional)</label><input class="inp" type="date" id="nasc" min="1930-01-01" max="' + esc(String(hoje()).slice(0, 10)) + '" value="' + esc(String(m.nascimento || '').slice(0, 10)) + '"></div>' +
      '<div class="euL"><label>Como te receber</label>' + genBotoes(m.genero) + '</div>' +
      '<button class="btn sm block" data-act="nomePerfil">Salvar</button></div>' +
      '<details class="euA"><summary class="btn sm dark block">' + (m.areas.length === 1 ? 'Tua área no acompanhamento' : 'Tuas áreas no acompanhamento') + '</summary>' +
      '<p class="small muted" style="margin:12px 0 6px">' + (m.teste ? 'Semana grátis' : esc(pk.nome)) + ' · ' + m.areas.length + ' de ' + pk.areas + (pk.areas === 1 ? ' área' : ' áreas') + '</p>' +
      '<div class="alist">' + m.areas.map(function (a) { var A = AREAS[a]; return '<div class="ai"><div class="ic" style="color:' + A.cor + '">' + esc(A.curto.charAt(0)) + '</div><div><b>' + esc(A.nome) + '</b><small>' + esc(A.desc) + '</small></div></div>'; }).join('') + '</div>' +
      (m.valido_ate ? '<p style="margin:6px 0 0">Acesso até <b>' + fmt(m.valido_ate) + '</b>' + (rest != null ? ' <span class="muted">(' + (rest >= 0 ? rest + ' dias' : 'vencido') + ')</span>' : '') + '</p>' : '') +
      '<div class="acts"><a class="btn sm dark" href="#/areas" data-act="trocarAreas">Trocar áreas</a></div></details></div>';
    h += '<div class="card"><h3>Teu momento fixo</h3><p class="small muted" style="margin:6px 0 12px">Escolhe um momento do teu dia pra fazer a missão, sempre o mesmo. Quem decide isso antes cumpre mais, porque não precisa pensar na hora.</p>' +
      '<div class="passos momentos">' + mom.map(function (x) { return '<button class="pst ' + (m.gatilho === x ? 'at' : '') + '" data-act="gatChip" data-t="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<input class="inp" id="gat" maxlength="120" style="margin-top:12px" value="' + esc(m.gatilho || '') + '" placeholder="Ou escreve o teu. Ex.: depois do treino"><button class="btn sm" style="margin-top:10px" data-act="gatilho">Salvar</button></div>';
    h += '<div class="card"><h3>Lembrete do fim do dia</h3><p class="small muted" style="margin:6px 0 12px">Todo dia, no horário que tu escolher, o app te avisa pra contar como foi o teu dia. Se tu já respondeu, não manda.</p><div id="pushbody"></div></div>';
    h += '<div class="card"><h3>Acompanhamento pessoal</h3><p class="muted" style="margin:6px 0 12px">' + (m.teste ? 'Tua semana grátis' : 'Tua assinatura') + ' inclui o nosso acompanhamento. Conta como tá indo, tira dúvida ou pede ajuste.</p>' +
      '<a class="btn block" href="' + waLink('Fala MG! Aqui é ' + m.nome + ', do Desafio MG. ') + '">Falar com a gente</a>' +
      (m.teste ? '<a class="btn ghost block" style="margin-top:10px" href="' + waLink('Fala MG! Aqui é ' + m.nome + '. Tô na semana grátis e quero assinar o Desafio MG.') + '">Quero assinar</a>' :
      m.pacote === 1 ? '<a class="btn ghost block" style="margin-top:10px" href="' + waLink('Fala MG! Aqui é ' + m.nome + '. Quero passar pro Pacote 2 (até 3 áreas).') + '">Quero mais áreas</a>' : '') + '</div>';
    h += '<div class="card"><h3>Teu código de acesso</h3><p class="small muted" style="margin:6px 0 0">Guarda pra entrar de novo. É só teu, não compartilha.</p><div class="codebox cv">' + esc(S.code) + '</div><button class="btn sm dark" data-act="convCopiar" data-c="' + esc(S.code) + '">Copiar</button></div>';
    h += '<div class="card"><h3>Instalar no celular</h3>' + (S.instalar ? '<button class="btn sm" style="margin-top:10px" data-act="instalar">Instalar app</button>' : '<p class="small muted" style="margin:6px 0 0">iPhone: toca em Compartilhar e depois em <b>Adicionar à Tela de Início</b>.<br>Android: menu do navegador e <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>') + '</div>';
    h += '<div class="card conv" id="convcard">' + convHtml() + '</div>';
    h += '<button class="btn ghost block" data-act="intro">Rever a introdução</button>';
    h += '<button class="btn ghost block" data-act="sair">Sair deste aparelho</button>';
    h += '<p class="small muted">O Desafio MG é um programa de hábitos e desenvolvimento pessoal. Não substitui acompanhamento médico, psicológico, nutricional ou financeiro profissional. Na área Corpo, consulta um profissional de saúde antes de mudar treino ou alimentação, principalmente se tiver dor ou alguma condição.</p></div></div>' + nav('perfil');
    render(h);
    pushPintar();
    convAtualizar();
  }
  function convHtml() {
    var cv = S.data.membro.convite; if (!cv) return '';
    if (S.data.membro.teste) return '<h3>Convida e ganha</h3><p class="small muted" style="margin:6px 0 0">Assinando o Desafio MG tu libera o teu convite e ganha semanas grátis chamando os amigos.</p>';
    var lista = cv.lista || [];
    var h = '<h3>Convida e ganha</h3><p class="small muted" style="margin:6px 0 4px">Teu amigo ganha <b>7 dias grátis</b> na hora. Quando ele entrar no app em <b>2 dias</b>, tu ganha <b>1 semana grátis</b>.</p>' +
      '<div class="codebox cv">' + esc(cv.codigo) + '</div>' +
      '<div class="acts" style="margin-top:0"><button class="btn sm dark" data-act="convMsg">Copiar convite</button><button class="btn sm" data-act="convZap">Convidar pelo WhatsApp</button></div>' +
      '<div class="cvp"><div><b>' + (cv.qualificados || 0) + (cv.qualificados === 1 ? ' amigo' : ' amigos') + '</b><span>já contaram pra ti</span></div><div class="cvw"><b>' + (cv.semanas || 0) + '</b><span>' + (cv.semanas === 1 ? 'semana ganha' : 'semanas ganhas') + '</span></div></div>';
    if (lista.length) {
      h += '<div class="cvl">' + lista.map(function (x) {
        var st = x.ok ? '<em class="ok">Contou</em>' : x.seq === 1 ? '<em>1 de 2 dias no app</em>' : '<em class="no">Ainda não entrou</em>';
        return '<div><span>' + esc(x.nome) + '</span>' + st + '</div>'; }).join('') + '</div>';
    }
    return h;
  }
  ACTS.convCopiar = function (t) {
    var v = t.getAttribute('data-c');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { toast('Código copiado'); }, function () { toast(v); });
    else toast(v);
  };
  function textoConvite() {
    var cv = S.data.membro.convite, link = location.origin + location.pathname + '?c=' + cv.codigo;
    return 'Fala! Te dei 7 dias grátis no Desafio MG: 90 dias pra evoluir, com acompanhamento.\n\nEntra aqui: ' + link + '\nTeu código de convite: ' + cv.codigo + '\n\nÉ só colocar teu nome e começar.';
  }
  ACTS.convMsg = function () {
    var v = textoConvite();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { toast('Convite copiado'); }, function () { window.prompt('Copia o convite:', v); });
    else window.prompt('Copia o convite:', v);
  };
  ACTS.convZap = function () { window.open('https://wa.me/?text=' + encodeURIComponent(textoConvite()), '_blank'); };
  function convAtualizar() {
    if (!S.code || S.offline) return;
    rpc('entrar', { p_codigo: S.code }).then(function (r) {
      if (!r || !r.ok) return;
      var a = JSON.stringify(S.data.membro.convite) + S.data.membro.valido_ate;
      S.data.membro.convite = r.membro.convite; S.data.membro.valido_ate = r.membro.valido_ate; S.data.membro.teste = r.membro.teste; ls('mg_cache', JSON.stringify(S.data));
      var el = document.getElementById('convcard'); if (el && a !== JSON.stringify(r.membro.convite) + r.membro.valido_ate) { el.innerHTML = convHtml(); if (location.hash.indexOf('perfil') > -1) route(); }
    }).catch(function () { });
  }
  ACTS.trocarAreas = function () { S.tmp.sel = null; };
  ACTS.instalar = function () { if (S.instalar) { S.instalar.prompt(); S.instalar = null; } };

  function telaFim() {
    var m = S.data.membro;
    render('<div class="wrap">' + topo() + '<div class="stack"><div class="card comp"><div class="who">Desafio concluído</div><p>Foram 90 dias, ' + esc(primeiroNome()) + '. Tu cumpriu ' + totalFeitos() + ' deles e a tua melhor sequência foi de ' + melhorSeq() + '. Isso é prova, não discurso.</p></div>' +
      '<div class="big"><div><b>' + totalFeitos() + '</b><span>dias feitos</span></div><div><b>' + melhorSeq() + '</b><span>melhor sequência</span></div><div><b>' + Math.round(totalFeitos() / 90 * 100) + '%</b><span>do desafio</span></div></div>' +
      '<div class="card"><h3>E agora?</h3><p class="muted" style="margin:6px 0 12px">Fala com a gente pra definir os próximos 90 dias: outra área, nível maior ou manter o ritmo com acompanhamento.</p><a class="btn block" href="' + waLink('Fala MG! Aqui é ' + m.nome + '. Terminei os 90 dias do Desafio MG e quero continuar.') + '">Continuar com a gente</a></div>' +
      '<a class="btn ghost block" href="#/dia/90">Rever o dia 90</a><a class="btn ghost block" href="#/jornada">Ver minha jornada</a></div></div>' + nav('hoje'));
  }

  /* ---------- admin (painel da dupla) ---------- */
  function admErr(r) { toast(r && r.erro === 'chave_invalida' ? 'Chave inválida.' : 'Algo falhou. Tenta de novo.'); }
  function telaAdmin() {
    S.adm = ss('mg_adm');
    if (!S.adm) {
      render('<div class="center"><img class="logo" src="../assets/logo-mg.png" alt="MG"><h1 style="font-size:26px">Painel MG</h1><p class="sub">Só pra equipe. Digita a chave de administrador.</p>' +
        '<input class="inp" id="chv" type="password" autocomplete="off" placeholder="Chave de administrador"><div class="err" id="err"></div><button class="btn block" data-act="admEntrar" style="margin-top:8px">Entrar</button></div>', 'nonav');
      return;
    }
    admCarregar();
  }
  ACTS.admEntrar = function () { var v = ($('#chv').value || '').trim(); if (!v) return; ss('mg_adm', v); S.adm = v; admCarregar(true); };
  function admCarregar(primeira) {
    rpc('admin_listar', { p_chave: S.adm }).then(function (r) {
      if (!r.ok) { ss('mg_adm', null); S.adm = null; if (primeira) { telaAdmin(); $('#err').textContent = 'Chave inválida.'; } else telaAdmin(); return; }
      S.admData = r; admRender();
    }).catch(function () { render('<div class="center"><p class="sub">Sem conexão.</p><button class="btn block" data-act="admRecarregar">Tentar de novo</button></div>', 'nonav'); });
  }
  ACTS.admRecarregar = function () { admCarregar(); };
  function admStatusInfo(m, hj) {
    var rest = m.valido_ate ? diasEntre(hj, m.valido_ate) : null;
    if (m.status !== 'ativo') return { cls: 'off', txt: m.status === 'pausado' ? 'Pausado' : 'Cancelado', rest: rest };
    if (rest != null && rest < 0) return { cls: 'venc', txt: 'Vencido', rest: rest };
    if (rest != null && rest <= 7) return { cls: 'venc', txt: 'Vence em ' + rest + 'd', rest: rest };
    return { cls: 'ativo', txt: 'Ativo', rest: rest };
  }
  function admRender() {
    var d = S.admData, hj = d.hoje, ms = d.membros || [], ativos = 0, vence = 0, venc = 0;
    ms.forEach(function (m) { var s = admStatusInfo(m, hj); if (s.txt === 'Ativo') ativos++; else if (s.cls === 'venc' && s.txt.indexOf('Vence') === 0) { ativos++; vence++; } else if (s.txt === 'Vencido') venc++; });
    var h = '<div class="wrap nonav adm">' + topo('<button class="chip" data-act="admSair" style="cursor:pointer">Sair</button>') + '<div class="stack"><h1 style="font-size:28px">Painel MG</h1>';
    h += '<div class="kpis"><div><b>' + ms.length + '</b><span>membros</span></div><div><b>' + ativos + '</b><span>ativos</span></div><div><b>' + vence + '</b><span>vencem em 7d</span></div><div><b>' + venc + '</b><span>vencidos</span></div></div>';
    var conv = ms.filter(function (m) { return m.convidado_por; });
    h += '<div class="card"><h3>Entraram por convite (' + conv.length + ')</h3>' + (conv.length ? '<div class="cvl">' + conv.map(function (m) {
      return '<div><span><b>' + esc(m.nome) + '</b><br><small class="muted">por ' + esc(m.convidado_por) + (m.entrou ? ' · ' + fmt(m.entrou) : '') + ' · ' + (m.teste ? 'grátis' : 'assinante') + '</small></span>' + (m.seq_convite >= 2 ? '<em class="ok">Contou</em>' : '<em>' + (m.seq_convite || 0) + ' de 2 dias</em>') + '</div>';
    }).join('') + '</div>' : '<p class="small muted" style="margin:6px 0 0">Ninguém ainda.</p>') + '</div>';
    h += '<div class="card"><h3>Novo membro</h3><label class="lb">Nome</label><input class="inp" id="n_nome" placeholder="Nome da pessoa">' +
      '<label class="lb">WhatsApp (com DDD, só números)</label><input class="inp" id="n_wa" inputmode="numeric" placeholder="51999999999">' +
      '<label class="lb">Pacote</label><select class="inp sel" id="n_pk"><option value="1">Pacote 1 · 1 área · R$ ' + C.PACOTES[1].preco + '</option><option value="2">Pacote 2 · até 3 áreas · R$ ' + C.PACOTES[2].preco + '</option></select>' +
      '<label class="lb">Dias de acesso</label><input class="inp" id="n_dias" inputmode="numeric" value="30">' +
      '<label class="lb">Código de convite de quem indicou (opcional)</label><input class="inp" id="n_conv" autocapitalize="characters" autocomplete="off" placeholder="MG-XXXXXX">' +
      '<button class="btn block" style="margin-top:14px" data-act="admCriar">Criar acesso</button></div>';
    if (S.admNovo) {
      var N = S.admNovo, link = location.origin + location.pathname.replace(/#.*$/, '').replace(/admin\/(index\.html)?$/, 'app/');
      var msg = 'Fala, ' + N.nome.split(' ')[0] + '! Teu acesso ao Desafio MG tá liberado.\n\nEntra aqui: ' + link + '\nTeu código: ' + N.codigo + '\n\nÉ pessoal, não compartilha. No celular, adiciona o site na tela inicial que ele vira um app. Bora começar!';
      h += '<div class="card" style="border-color:var(--red2)"><h3>Acesso criado' + (N.reset ? ' (novo código)' : '') + '</h3>' + (N.ind ? '<p class="small" style="margin:4px 0 0;color:var(--ok)">Indicado por ' + esc(N.ind) + '. Conta pro bônus de quem indicou.</p>' : '') + '<p class="muted small" style="margin:4px 0 0">Esse código só aparece agora. Manda pra pessoa.</p><div class="codebox">' + esc(N.codigo) + '</div>' +
        '<textarea class="inp" id="msgwa" style="min-height:130px">' + esc(msg) + '</textarea><div class="acts"><button class="btn sm dark" data-act="admCopiar">Copiar mensagem</button>' +
        (N.wa ? '<a class="btn sm" href="https://wa.me/55' + esc(N.wa.replace(/\D/g, '').replace(/^55/, '')) + '?text=' + encodeURIComponent(msg) + '">Abrir no WhatsApp</a>' : '') + '<button class="btn sm ghost" data-act="admFecharNovo">Fechar</button></div></div>';
    }
    h += '<h2 style="font-size:18px;margin-top:8px">Membros</h2>';
    if (!ms.length) h += '<p class="muted">Ninguém ainda. Cria o primeiro acima.</p>';
    ms.forEach(function (m) {
      var s = admStatusInfo(m, hj), dia = m.inicio ? Math.min(90, diasEntre(m.inicio, hj) + 1) : 0;
      var ult = m.ultimo_checkin ? Math.floor((Date.now() - new Date(m.ultimo_checkin).getTime()) / 86400000) : null;
      h += '<div class="card m"><div class="row"><div><h3>' + esc(m.nome) + '</h3><div class="small muted">' + (m.teste ? 'Convidado grátis' : 'Pacote ' + m.pacote) + ' · ' + (m.areas && m.areas.length ? esc(nomeAreas(m.areas)) : 'ainda não escolheu área') + '</div></div><span class="badge ' + s.cls + '">' + s.txt + '</span></div>' +
        '<p class="small" style="margin:10px 0 0">Dia <b>' + dia + '</b>/90 · feitos <b>' + m.dias_feitos + '</b> · último registro: <b>' + (ult == null ? 'nunca' : ult === 0 ? 'hoje' : 'há ' + ult + 'd') + '</b><br>Acesso até <b>' + fmt(m.valido_ate) + '</b></p>' +
        '<p class="small muted" style="margin:6px 0 0">Convite <b>' + esc(m.convite) + '</b>' + (m.convidado_por ? ' · indicado por <b>' + esc(m.convidado_por) + '</b> (' + (m.seq_convite >= 2 ? 'já entrou 2 dias' : m.seq_convite + ' de 2 dias no app') + ')' : '') + (m.convidados ? ' · convidou <b>' + m.convidados + '</b>, completaram <b>' + m.qualificados + '</b>, semanas ganhas <b>' + m.semanas_ganhas + '</b>' : '') + '</p>' +
        (S.cvAberto === m.id ? '<div class="cvadm"><input class="inp" id="cv_' + m.id + '" autocapitalize="characters" autocomplete="off" placeholder="Convite de quem indicou (vazio = tirar)" value=""><button class="btn sm" data-act="admCvSalvar" data-id="' + m.id + '">Salvar</button><button class="btn sm ghost" data-act="admCvFechar">Fechar</button></div>' : '') +
        '<div class="acts"><button class="btn sm dark" data-act="admRenovar" data-id="' + m.id + '">' + (m.teste ? 'Assinou (+30 dias)' : '+30 dias') + '</button>' +
        (S.cvAberto === m.id ? '' : '<button class="btn sm dark" data-act="admCvAbrir" data-id="' + m.id + '">Indicado por…</button>') +
        (m.status === 'ativo' ? '<button class="btn sm dark" data-act="admStatus" data-id="' + m.id + '" data-s="pausado">Pausar</button>' : '<button class="btn sm dark" data-act="admStatus" data-id="' + m.id + '" data-s="ativo">Reativar</button>') +
        '<button class="btn sm dark" data-act="admPacote" data-id="' + m.id + '" data-p="' + (m.pacote === 1 ? 2 : 1) + '">Pacote ' + (m.pacote === 1 ? 2 : 1) + '</button>' +
        '<button class="btn sm dark" data-act="admCodigo" data-id="' + m.id + '" data-n="' + esc(m.nome) + '" data-w="' + esc(m.whatsapp || '') + '">Novo código</button>' +
        (m.whatsapp ? '<a class="btn sm dark" href="https://wa.me/55' + esc(String(m.whatsapp).replace(/\D/g, '').replace(/^55/, '')) + '">WhatsApp</a>' : '') +
        (m.status !== 'cancelado' ? '<button class="btn sm ghost" data-act="admStatus" data-id="' + m.id + '" data-s="cancelado" data-conf="1">Cancelar</button>' : '') + '</div></div>';
    });
    h += '</div></div>';
    render(h, 'nonav');
  }
  ACTS.admSair = function () { ss('mg_adm', null); S.adm = null; S.admData = null; S.admNovo = null; telaAdmin(); };
  ACTS.admCriar = function (t) {
    var nome = ($('#n_nome').value || '').trim(); if (!nome) { toast('Coloca o nome.'); return; }
    var wa = ($('#n_wa').value || '').replace(/\D/g, ''), dias = parseInt($('#n_dias').value, 10) || 30, pk = +$('#n_pk').value;
    t.disabled = true; t.textContent = 'Criando…';
    rpc('admin_criar', { p_chave: S.adm, p_nome: nome, p_whatsapp: wa, p_dias: dias, p_pacote: pk, p_convite: ($('#n_conv').value || '').trim() || null }).then(function (r) {
      if (!r.ok) { t.disabled = false; t.textContent = 'Criar acesso'; if (r.erro === 'convite_invalido') { toast('Esse código de convite não existe. Confere.'); return; } return admErr(r); }
      S.admNovo = { codigo: r.codigo, nome: nome, wa: wa, ind: r.convidado_por || null }; admCarregar();
    }).catch(function () { t.disabled = false; t.textContent = 'Criar acesso'; toast('Sem conexão.'); });
  };
  ACTS.admFecharNovo = function () { S.admNovo = null; admRender(); };
  ACTS.admCvAbrir = function (t) { S.cvAberto = t.getAttribute('data-id'); admRender(); var i = document.getElementById('cv_' + S.cvAberto); if (i) i.focus(); };
  ACTS.admCvFechar = function () { S.cvAberto = null; admRender(); };
  ACTS.admCvSalvar = function (t) {
    var id = t.getAttribute('data-id'), v = (document.getElementById('cv_' + id).value || '').trim();
    rpc('admin_convite', { p_chave: S.adm, p_id: id, p_convite: v }).then(function (r) {
      if (!r.ok) { var e = r.erro; if (e === 'convite_invalido') toast('Esse código de convite não existe.'); else if (e === 'mesma_pessoa') toast('Não pode indicar a si mesmo.'); else if (e === 'convite_cruzado') toast('Essa pessoa já foi indicada por ele(a).'); else admErr(r); return; }
      S.cvAberto = null; toast(r.convidado_por ? 'Indicado por ' + r.convidado_por : 'Indicação removida'); admCarregar();
    }).catch(function () { toast('Sem conexão.'); });
  };
  ACTS.admCopiar = function () {
    var v = $('#msgwa').value;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { toast('Copiado'); }, function () { $('#msgwa').select(); toast('Seleciona e copia'); });
    else { $('#msgwa').select(); toast('Seleciona e copia'); }
  };
  function admAcao(fn, args, ok) { return rpc(fn, args).then(function (r) { if (!r.ok) return admErr(r); if (ok) toast(ok); admCarregar(); return r; }).catch(function () { toast('Sem conexão.'); }); }
  ACTS.admRenovar = function (t) { admAcao('admin_renovar', { p_chave: S.adm, p_id: t.getAttribute('data-id'), p_dias: 30 }, 'Renovado: +30 dias'); };
  ACTS.admPacote = function (t) { admAcao('admin_pacote', { p_chave: S.adm, p_id: t.getAttribute('data-id'), p_pacote: +t.getAttribute('data-p') }, 'Pacote alterado'); };
  ACTS.admStatus = function (t) {
    if (t.getAttribute('data-conf') && t.textContent !== 'Confirmar?') { t.textContent = 'Confirmar?'; setTimeout(function () { if (t.isConnected) t.textContent = 'Cancelar'; }, 3000); return; }
    admAcao('admin_status', { p_chave: S.adm, p_id: t.getAttribute('data-id'), p_status: t.getAttribute('data-s') }, 'Atualizado');
  };
  ACTS.admCodigo = function (t) {
    if (t.textContent !== 'Confirmar?') { t.textContent = 'Confirmar?'; setTimeout(function () { if (t.isConnected) t.textContent = 'Novo código'; }, 3000); return; }
    var nome = t.getAttribute('data-n'), wa = t.getAttribute('data-w');
    rpc('admin_novo_codigo', { p_chave: S.adm, p_id: t.getAttribute('data-id') }).then(function (r) { if (!r.ok) return admErr(r); S.admNovo = { codigo: r.codigo, nome: nome, wa: wa, reset: true }; admCarregar(); }).catch(function () { toast('Sem conexão.'); });
  };

  /* ---------- início ---------- */
  function boot() {
    S.code = ls('mg_code'); loadPend();
    if (S.code && conviteDaUrl()) limparUrl();
    if (MODO_ADMIN) return telaAdmin();
    if (/^#\/admin/.test(location.hash)) { location.replace('../admin/'); return; }
    if (S.code) { telaCarregando(); carregar().then(function () { if (!location.hash) location.hash = '#/hoje'; route(); }); }
    else route();
  }
  boot();
})();
