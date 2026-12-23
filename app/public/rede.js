'use strict'
// Vynco: Rede: Conexões e Vagas (a IA pesquisa na web; convites e candidaturas são sempre do usuário).
// Carregado depois de app.js (index.html); usa as funções e o estado globais de lá.

// ---------------------------------------------------------------- rede: conexões e vagas (a IA pesquisa na web; convites e candidaturas são da pessoa)
// ícones de linha usados em Conexões e Vagas (traço 1.6, cor do texto)
const ICR = {
  alvo: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r=".5" fill="currentColor"/>',
  pessoas: '<circle cx="6" cy="6" r="2.4"/><circle cx="11.5" cy="6.8" r="1.9"/><path d="M1.8 13.5c.5-2.3 2.2-3.5 4.2-3.5s3.7 1.2 4.2 3.5M10.6 10.3c1.8 0 3.1.9 3.6 2.9"/>',
  pasta: '<rect x="2" y="5" width="12" height="9" rx="1.8"/><path d="M5.8 5V3.8a.9.9 0 0 1 .9-.9h2.6a.9.9 0 0 1 .9.9V5M2 9h12"/>',
  busca: '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/>',
  carta: '<rect x="2" y="3.5" width="12" height="9" rx="1.6"/><path d="m2.5 4.5 5.5 4.3 5.5-4.3"/>',
  copiar: '<rect x="5" y="5" width="8.5" height="8.5" rx="1.6"/><path d="M3 10.5V3.6A1.1 1.1 0 0 1 4.1 2.5H10"/>',
  local: '<path d="M8 14s4.5-4.2 4.5-7.6A4.5 4.5 0 0 0 3.5 6.4C3.5 9.8 8 14 8 14z"/><circle cx="8" cy="6.4" r="1.6"/>',
  casa: '<path d="M2.5 7.5 8 3l5.5 4.5V13a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8z"/><path d="M6.3 13.8V10h3.4v3.8"/>',
  predio: '<rect x="3" y="2.5" width="7" height="11" rx="1"/><path d="M10 6.5h3v7h-3M5.3 5.2h2.4M5.3 7.8h2.4M5.3 10.4h2.4"/>',
  hibrido: '<path d="M2 8h12M8 2v12"/><circle cx="8" cy="8" r="6"/>',
  nivel: '<path d="M3 13V9M8 13V6M13 13V3"/>',
  contrato: '<path d="M4 2.5h5.5L12.5 5.5V13a.8.8 0 0 1-.8.8H4.3a.8.8 0 0 1-.8-.8V3.3a.8.8 0 0 1 .8-.8z"/><path d="M9.3 2.5v3.2h3.2M6 9h4M6 11.3h3"/>',
  dinheiro: '<circle cx="8" cy="8" r="6"/><path d="M9.8 6.2c-.3-.7-1-1.1-1.8-1.1-1 0-1.7.6-1.7 1.4s.7 1.1 1.7 1.4 1.8.6 1.8 1.4-.8 1.4-1.8 1.4c-.8 0-1.5-.4-1.8-1.1M8 4v1.1M8 10.9V12"/>',
  relogio: '<circle cx="8" cy="8" r="6"/><path d="M8 5v3l2 1.4"/>',
  externo: '<path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5"/><path d="M12 9.5V13a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V5.3a.8.8 0 0 1 .8-.8H7"/>',
  escudo: '<path d="M8 2 13 4v4c0 3-2.2 5.2-5 6-2.8-.8-5-3-5-6V4z"/><path d="m5.8 8 1.6 1.6L10.4 6.5"/>',
  hashtag: '<path d="M6 2.5 4.6 13.5M11.4 2.5 10 13.5M3 6h10.5M2.5 10h10.5"/>',
  estrela: '<path d="m8 2.3 1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11.1 4.5 13l.8-3.9-2.9-2.7 3.9-.5z"/>',
  mao: '<path d="M5 8.5V4a1 1 0 0 1 2 0v3.5M7 7V3a1 1 0 0 1 2 0v4M9 7V4a1 1 0 0 1 2 0v5c0 2.8-1.7 4.5-4.2 4.5-1.6 0-2.7-.8-3.5-2.1L2.2 9.6a1 1 0 0 1 1.6-1.1L5 9.8"/>',
}
const icr = (n, cls = 'icr') => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICR[n] || ICR.estrela}</svg>`
const icTipo = t => /hashtag|tema|#/i.test(t || '') ? 'hashtag' : /empresa|marca|compan/i.test(t || '') ? 'predio' : /comunidade|grupo/i.test(t || '') ? 'pessoas' : /newsletter|blog|revista|publica/i.test(t || '') ? 'carta' : /pessoa|criador|perfil|lider|líder/i.test(t || '') ? 'pessoas' : 'estrela'
const icModo = m => /remoto/i.test(m || '') ? 'casa' : /h[ií]brido/i.test(m || '') ? 'hibrido' : 'predio'
let RD = null, RD_P = { local: '', modalidade: '', senioridade: '' }, rdT = null, VG_F = 'todas'
const MODALIDADES = ['Remoto', 'Híbrido', 'Presencial'], NIVEIS = ['Júnior', 'Pleno', 'Sênior', 'Liderança']
async function carregarRede() {
  try { RD = await api('/api/rede') } catch (e) { return falha(e) }
  RD_P = { ...RD_P, ...(RD.rede.prefs || {}) }
  $('[data-rd=local]').value = RD_P.local || ''
  desenharRede()
  if (CO_IR) { CO_IR = false; $('[data-rd-tabs="vagas"]').scrollIntoView({ block: 'start' }) }
  if (RD.estado?.estado === 'rodando') acompanharRede()
}
function desenharRede() {
  const r = RD.rede, rodando = RD.estado?.estado === 'rodando'
  for (const [k, ops] of [['modalidade', MODALIDADES], ['senioridade', NIVEIS]]) $(`[data-rd-chips="${k}"]`).innerHTML = ops.map(o => `<button type="button" data-v="${o}" class="${RD_P[k] === o ? 'on' : ''}">${o}</button>`).join('')
  $$('[data-rd-ir]').forEach(b => (b.disabled = rodando))
  const P = RD.perfil, obj = (P.objetivo || '').toLowerCase()
  $('[data-rd-sub]').textContent = !P.area ? 'Preencha a sua área em Estratégia: é dela que saem as sugestões.' : RD_FOCO === 'vagas' ? `Vagas públicas recentes para ${P.area}, com o link conferido pela sua IA.` : `Pessoas que ajudam o seu objetivo${obj ? ` (${obj})` : ''}. A busca já vem pronta para o LinkedIn, com um convite no seu tom.`
  $('[data-rd-estado]').innerHTML = rodando ? `<div class="steps glass"><li class="run"><span class="ic"></span><span><b>${esc(RD.agente ? `A sua IA (${RD.agente})` : 'A sua IA')} está ${RD.estado.tipo === 'preparar' ? 'preparando a sua candidatura' : 'pesquisando'} ${RD.estado.tipo === 'preparar' ? '' : RD.estado.tipo === 'vagas' ? 'vagas' : RD.estado.tipo === 'conexoes' ? 'conexões' : 'conexões e vagas'}</b><small>Leva de 1 a 4 minutos. Os links das vagas são conferidos antes de aparecer.</small></span></li></div>`
    : RD.estado?.estado === 'falhou' ? `<p class="ed-erro">${esc(RD.estado.erro || 'A busca não deu certo.')}</p>` : r.quando ? `<p class="fine">Última busca em ${new Date(r.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}${r.descartadas ? ` · ${r.descartadas} ${r.descartadas === 1 ? 'vaga descartada' : 'vagas descartadas'} por link quebrado` : ''}.</p>` : ''
  const ctx = $('[data-rd-ctx]')
  if (ctx) {
    const chips = (rot, v, i) => v ? `<div class="rd-ctx-l"><small>${icr(i)}${rot}</small><span>${String(v).split(/,\s*/).filter(Boolean).map(x => `<i>${esc(x)}</i>`).join('')}</span></div>` : ''
    ctx.innerHTML = `<div class="rd-ctx-c">${chips('Seu objetivo', P.objetivo, 'alvo')}${chips('Para quem você escreve', P.publico, 'pessoas')}${chips('Sua área', P.area, 'pasta')}${!P.objetivo && !P.publico ? '<p class="fine">Conte o seu objetivo e o seu público em Estratégia: as sugestões ficam mais certeiras.</p>' : ''}</div>
      <div class="rd-ctx-a"><button class="btn accent" data-rd-ir="conexoes"${rodando ? ' disabled' : ''}>${r.conexoes.length ? 'Sugerir de novo' : 'Sugerir conexões'}</button><button class="link" type="button" data-view="perfil">Ajustar em Estratégia</button></div>`
  }
  $('[data-rd-nc]').textContent = r.conexoes.length ? `${r.conexoes.length} ${r.conexoes.length === 1 ? "sugestão" : "sugestões"}` : ''
  const ordem = r.conexoes.map((c, i) => ({ c, i, ...notaConexao(c, RD.perfil) })).sort((a, b) => b.nota - a.nota)
  $('[data-rd-conexoes]').innerHTML = r.conexoes.length ? ordem.map(({ c, i, nota, motivos }) => `<article class="rd-card cx-card" style="--cx:${['var(--sec-rede)', 'var(--sec-agenda)', 'var(--sec-estrategia)', 'var(--sec-criar)', 'var(--sec-inicio)'][i % 5]}"><header class="cx-h"><span class="cx-av" aria-hidden="true">${icr('pessoas')}</span><b title="${esc(c.perfil)}">${esc(c.perfil)}</b>${anelNota(nota, 'Nota pelo seu perfil: decide contratação +3, da sua área +2, é o seu público +2, abre vagas +2, fala dos seus temas +1')}</header><p>${esc(c.por_que)}</p><p class="motivos">${motivos.length ? motivos.map(esc).join(' · ') : 'a IA sugeriu pelo seu objetivo, mas aqui não aparecem palavras do seu perfil'}</p>
      ${c.convite ? `<details class="rd-convite"><summary><small>${icr('carta')}Convite no seu tom</small><span class="cx-cont${c.convite.length > 200 ? ' muito' : ''}">${c.convite.length}/200</span></summary><span>${esc(c.convite)}</span></details>` : ''}
      <div class="rd-a cx-a"><a class="btn sm" href="${esc(urlOk(c.url))}" target="_blank" rel="noopener">${icr('busca')}Buscar no LinkedIn</a>${c.convite ? `<button class="btn sm" type="button" data-rd-copia="${i}" title="Copiar o convite">${icr('copiar')}Copiar</button>` : ''}<button class="btn sm" type="button" data-rd-anota="${i}" title="Anotar que você mandou o convite">${icr('carta')}Anotar</button></div>${(g => g ? `<div class="cx-buscas"><small>Outras buscas assim</small><div class="chips">${g[3].slice(0, 4).map(x => `<a class="chip-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.q)}${icr('externo', 'icr mini')}</a>`).join('')}</div></div>` : '')(grupoBusca(c))}</article>`).join('')
    : `<div class="es-vazio glass"><h3>Nenhuma sugestão ainda</h3><p>A sua IA indica os tipos de pessoa que mais ajudam o seu objetivo, com a busca pronta no LinkedIn e um convite no seu tom. Use o botão "Sugerir conexões" acima.</p></div>`
  desenharBuscas(); desenharConvites()
  $('[data-rd-seguir]').innerHTML = r.seguir?.length ? `<header class="rd-h"><h2>Para seguir</h2><span class="tag">${r.seguir.length}</span></header><div class="cx-seg-grid">${r.seguir.map(s => `<article class="cx-seg glass${SEGUIDOS().includes(s.nome) ? ' feito' : ''}"><span class="cx-av sm" aria-hidden="true">${icr(icTipo(s.tipo + ' ' + s.nome))}</span><span><b>${esc(s.nome)}</b><small>${esc(s.tipo || '')}</small>${s.por_que ? `<p>${esc(s.por_que)}</p>` : ''}<span class="cx-seg-a"><a class="link" href="${esc(urlSeguir(s))}" target="_blank" rel="noopener">Abrir no LinkedIn ↗</a><button class="link soft" type="button" data-seg-feito="${esc(s.nome)}">${SEGUIDOS().includes(s.nome) ? 'Seguido ✓' : 'Marcar como seguido'}</button></span></span></article>`).join('')}</div>` : ''
  $('[data-rd-nv]').textContent = ''
  $('[data-vg-filtro]').innerHTML = '' // o filtro é o de Modalidade e Nível, lá em cima
  const vs = r.vagas.map((v, i) => ({ v, i, ...notaVaga(v, RD.perfil) })).filter(({ v }) => bate(v.modalidade, RD_P.modalidade) && bate(v.nivel, RD_P.senioridade) && (!VG_PUB || (diasPub(v) ?? 0) <= VG_PUB)).sort((a, b) => b.nota - a.nota)
    .filter(({ v }, n, xs) => xs.findIndex(x => chaveVaga(x.v) === chaveVaga(v)) === n)   // a mesma vaga vinda de dois sites aparece uma vez
  const desc = VG_DESC(), nDesc = vs.filter(({ v }) => desc.includes(chaveVaga(v))).length
  if (!VG_VER_DESC) for (let k = vs.length - 1; k >= 0; k--) if (desc.includes(chaveVaga(vs[k].v))) vs.splice(k, 1)
  desenharBuscasVagas(); desenharCandidaturas()
  const nota = $('[data-vg-auto]'); if (nota) nota.textContent = r.auto && r.quando ? `Atualizadas sozinhas em ${new Date(r.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}: o Vynco busca vagas da sua área a cada 3 dias.` : 'O Vynco também busca vagas da sua área sozinho, a cada 3 dias.'
  $$('[data-vg-pub] button').forEach(b => b.classList.toggle('on', +b.dataset.v === VG_PUB))
  if (!vs.some(x => x.i === VG_SEL)) VG_SEL = vs[0]?.i ?? null
  const sel = vs.find(x => x.i === VG_SEL)
  $('[data-rd-vagas]').innerHTML = (vs.length ? `<div class="vg-split"><div class="vg-itens" role="listbox" aria-label="Vagas">${vs.map(x => `<button type="button" role="option" class="vg-item${x.i === VG_SEL ? ' on' : ''}" aria-selected="${x.i === VG_SEL}" data-vg-sel="${x.i}"><b>${esc(x.v.titulo)}</b><small>${esc([x.v.empresa, x.v.modalidade, x.v.publicada].filter(Boolean).join(' · '))}</small>${anelNota(x.nota, '')}</button>`).join('')}</div><div class="vg-detalhe">${sel ? cartaoVaga(sel).replace('<details class="vg-mais">', '<details class="vg-mais" open>') : ''}</div></div><div class="vg-cheia">${vs.map(cartaoVaga).join('')}</div>`
    : `<div class="es-vazio glass"><h3>${r.quando ? 'Nada com essas preferências' : 'Nenhuma vaga ainda'}</h3><p>${r.quando ? 'A IA não achou vagas recentes assim. Tente outro local, modalidade ou nível.' : 'Diga onde e como quer trabalhar e clique em "Buscar vagas". A sua IA traz vagas públicas recentes que combinam com a sua área, com o link conferido.'}</p></div>`)
    + (nDesc ? `<button class="link soft" type="button" data-vg-verdesc>${VG_VER_DESC ? 'Esconder as descartadas' : `Mostrar ${nDesc} ${nDesc === 1 ? 'descartada' : 'descartadas'}`}</button>` : '')
    + (r.maisVagas ? `<a class="link" href="${esc(urlOk(r.maisVagas))}" target="_blank" rel="noopener">Ver mais vagas no LinkedIn ↗</a>` : '')
  aplicarAbas()
}
// a vaga em duas camadas: o essencial à vista (cargo, empresa, etiquetas, por que combina) e o resto em "Ver detalhes"
function cartaoVaga({ v, i, nota, motivos }) {
  const cand = (RD.candidaturas || []).find(c => c.vaga === v.titulo && c.empresa === (v.empresa || '')), anotada = cand && cand.estado !== 'salva'
  const velha = RD.rede.quando && diasDesde(RD.rede.quando) >= 30, descartada = VG_DESC().includes(chaveVaga(v))
  const tags = [[v.modalidade, icModo(v.modalidade)], [v.nivel, 'nivel'], [v.contrato, 'contrato']].filter(x => x[0]).map(([t, i]) => `<span class="vg-tag">${icr(i)}${esc(t)}</span>`).join('') + (v.salario ? `<span class="vg-tag money">${icr('dinheiro')}${esc(v.salario)}</span>` : '')
  const lista = (t, xs, cls = '') => xs && xs.length ? `<div class="vg-bloco${cls}"><small>${t}</small><ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''
  const tem = (v.requisitos || []).length || (v.diferenciais || []).length || v.combina || v.falta || v.candidatura
  return `<article class="rd-card vg${descartada ? ' descartada' : ''}">${velha ? '<span class="vg-velha">pode ter fechado: busca de mais de 30 dias</span>' : ''}
    <header class="vg-h"><span class="vg-logo" aria-hidden="true">${inicial(v.empresa || v.titulo)}</span><span><b>${esc(v.titulo)}</b><small class="rd-meta">${v.empresa ? `${icr('predio')}${esc(v.empresa)}` : ''}${v.local ? `<span>${icr('local')}${esc(v.local)}</span>` : ''}</small></span>${v.publicada ? `<small class="vg-quando">${icr('relogio')}${esc(v.publicada)}</small>` : ''}${anelNota(nota, 'Nota pelo seu perfil e pelo que você procura: da sua área +3, o seu nível +2, a sua modalidade +2, desta semana +1, link conferido +1, mostra o salário +1')}</header>
    ${tags ? `<div class="vg-tags">${tags}</div>` : ''}
    <p>${esc(v.por_que)}</p>
    ${tem ? `<details class="vg-mais"><summary>Ver detalhes</summary>
      ${lista('Requisitos', v.requisitos)}${lista('Diferenciais e benefícios', v.diferenciais)}
      ${v.combina || v.falta ? `<div class="vg-fit">${v.combina ? `<div class="vg-bloco ok"><small>O que você já tem</small><p>${esc(v.combina)}</p></div>` : ''}${v.falta ? `<div class="vg-bloco falta"><small>O que pode faltar</small><p>${esc(v.falta)}</p></div>` : ''}</div>` : ''}
      ${v.candidatura ? `<div class="vg-bloco"><small>Como se candidatar</small><p>${esc(v.candidatura)}</p></div>` : ''}
    </details>` : ''}
    <p class="motivos">${motivos.length ? motivos.map(esc).join(' · ') : 'a IA achou pela sua área, mas aqui não aparecem palavras do que você procura'}</p>
    <div class="rd-a"><a class="btn sm" href="${esc(urlOk(v.link))}" target="_blank" rel="noopener">${icr('externo')}Abrir a vaga${v.fonte ? ' no ' + esc(v.fonte) : ''}</a>${anotada ? `<span class="rd-ok ok">${icr('escudo')}candidatura anotada</span>` : `<button class="btn sm" type="button" data-vg-anota="${i}">${icr('pasta')}Anotar candidatura</button>${cand ? '<span class="rd-ok ok">salva</span>' : `<button class="link" type="button" data-vg-salvar="${i}">Salvar</button>`}`}<button class="link" type="button" data-vg-prep="${i}">Preparar candidatura</button><button class="link soft" type="button" data-vg-desc="${i}">${descartada ? 'Trazer de volta' : 'Descartar'}</button><span class="rd-ok ${v.conferido ? 'ok' : ''}">${v.conferido ? `${icr('escudo')}link conferido` : 'o site não deixa conferir o link'}</span></div></article>`
}
// ---------------------------------------------------------------- abas dentro de Conexões e de Vagas
// filtro na hora: sem escolha, mostra tudo; vaga sem a informação também aparece (não dá para saber)
// "Publicada": a IA devolve texto ("há 3 dias", "2 semanas atrás", "2026-12-01"); sem data clara, a vaga continua aparecendo
let VG_PUB = 0, VG_SEL = null
function diasPub(v) {
  const t = semAc(v.publicada); if (!t) return null
  if (/hoje|hora|minuto|agora/.test(t)) return 0
  if (/ontem/.test(t)) return 1
  const d = Date.parse(t); if (!isNaN(d)) return Math.max(0, Math.floor((Date.now() - d) / 864e5))
  const m = t.match(/(\d+)\s*(dia|semana|mes|month|week|day)/); if (!m) return null
  return +m[1] * (/semana|week/.test(m[2]) ? 7 : /mes|month/.test(m[2]) ? 30 : 1)
}
const chaveVaga = v => semAc(v.titulo) + '|' + semAc(v.empresa)
const VG_DESC = () => { try { return JSON.parse(store.get('vgDesc', '[]')) } catch { return [] } }
let VG_VER_DESC = false
const semAc = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const bate = (valor, escolha) => !escolha || !valor || semAc(valor).includes(semAc(escolha)) || semAc(escolha).includes(semAc(valor))
let CO_IR = false   // vindo do aviso do Início: desce até a lista
const RD_TAB = { conexoes: 'sugestoes', vagas: 'vagas' }
function aplicarAbas() {
  if (!RD) return
  const r = RD.rede, n = { sugestoes: r.conexoes.length, convites: (RD.convites || []).length, seguir: (r.seguir || []).length, vagas: r.vagas.length, candidaturas: (RD.candidaturas || []).length }
  for (const nav of $$('[data-rd-tabs]')) {
    const pag = nav.dataset.rdTabs, pagEl = nav.closest('[data-rd-pag]')
    $$('[data-rd-tab]', nav).forEach(b => {
      const v = b.dataset.rdTab, c = $('[data-tn]', b)
      if (c) c.textContent = n[v] || ''
      b.hidden = (v === 'seguir' && !n.seguir) || (v === 'buscas' && n.sugestoes > 0)   // com sugestões, as buscas moram dentro de cada cartão
      if (b.hidden && RD_TAB[pag] === v) RD_TAB[pag] = pag === 'conexoes' ? 'sugestoes' : 'vagas'
      b.setAttribute('aria-selected', String(RD_TAB[pag] === v))
    })
    $$('[data-rd-sec]', pagEl).forEach(sec => { sec.hidden = sec.dataset.rdSec !== RD_TAB[pag] })
  }
  if (RD.carreira && RD_TAB.vagas === 'candidaturas' && RD_FOCO === 'vagas' && atual?.dataset.scene === 'rede') store.set('coVistas', JSON.stringify(RD.carreira.vagas.map(v => v.link)))   // o Início só avisa das que você ainda não viu
}
function irAba(pag, v) { RD_TAB[pag] = v; aplicarAbas() }
document.addEventListener('click', e => { const b = e.target.closest('[data-rd-tab]'); if (!b) return; Som.tique(); irAba(b.closest('[data-rd-tabs]').dataset.rdTabs, b.dataset.rdTab) })
// a nota em anel, no canto do cartão
// em vez de uma nota de 0 a 10 (que dava 0 a itens que a própria IA sugeriu), uma faixa em palavras
const faixaNota = n => n >= 7 ? 'combina muito' : n >= 4 ? 'combina' : 'combina pouco'
const anelNota = (n, titulo) => `<span class="nota-faixa" style="--c:${corNota(n)}" title="${esc(titulo)}">${faixaNota(n)}</span>`

// ---------------------------------------------------------------- nota de 0 a 10: o quanto cada tipo de pessoa combina com o seu perfil
// Só lê o texto da sugestão e o seu perfil (nada do LinkedIn). Os pesos somam 10:
// decide contratação +3 · da sua área +2 · é o seu público +2 · abre vagas +2 · fala dos seus temas +1
const semAcento = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const PARAR = new Set(['para', 'com', 'que', 'dos', 'das', 'uma', 'como', 'mais', 'sobre', 'pessoas', 'quem', 'area', 'voce', 'seus', 'suas'])
const palavrasDe = t => [...new Set(semAcento(t).split(/[^a-z0-9]+/).filter(p => p.length >= 4 && !PARAR.has(p)))]
function notaConexao(c, P) {
  const t = semAcento([c.perfil, c.por_que, c.busca].join(' ')), tem = ps => ps.some(p => t.includes(p)), motivos = []
  let n = 0
  if (/recrut|recruit|talent|head|diretor|director|gerente|manager|lider|lead\b|founder|fundador|\bceo\b|socio|owner|coordenador|chief|\bcto\b|\bcmo\b/.test(t)) { n += 3; motivos.push('decide contratação') }
  if (tem(palavrasDe(P.area))) { n += 2; motivos.push('da sua área') }
  if (tem(palavrasDe(P.publico))) { n += 2; motivos.push('é o seu público') }
  if (/contrat|hiring|vagas?\b|recrut|abre(m)? vaga|oportunidade/.test(t)) { n += 2; motivos.push('abre vagas') }
  if (tem(palavrasDe([].concat(P.temas || []).join(' ')))) { n += 1; motivos.push('fala dos seus temas') }
  return { nota: Math.min(10, n), motivos }
}
const corNota = n => n >= 7 ? 'var(--green)' : n >= 4 ? 'var(--amber)' : 'var(--faint)'

// ---------------------------------------------------------------- buscas prontas por tema (abrem a busca de pessoas no LinkedIn; quem decide é você)
// as buscas prontas do mesmo tipo de pessoa do cartão (quem contrata, quem anunciou vaga ou colegas)
function grupoBusca(c) {
  const g = buscasProntas(RD.perfil); if (!g.length) return null
  const t = semAc(c.perfil + ' ' + (c.por_que || ''))
  return /recrut|talent|head|gerente|diretor|lider|manager|gestor/.test(t) ? g[0] : /contrat|hiring|vaga/.test(t) ? g[1] : g[2]
}
function buscasProntas(P) {
  const area = String(P.area || '').split(',')[0].trim().toLowerCase(); if (!area) return []
  const design = /design|ux|ui\b/.test(area), loc = RD_P.local ? ' ' + RD_P.local.trim() : ''
  const temas = [].concat(P.temas || []).map(x => String(x).trim()).filter(Boolean).slice(0, 3)
  return [
    ['Quem contrata', 'alvo', 'decidem ou indicam para vagas', [`recrutador ${area}`, `talent acquisition ${area}`, `head de ${area}`, `gerente de ${area}`, ...(design ? ['diretor de arte', 'creative director', 'design manager'] : [`diretor de ${area}`])]],
    ['Vagas ativas', 'pasta', 'pessoas que anunciaram contratação', [`contratando ${area}`, `hiring ${area}`, `vaga ${area}`, `estamos contratando ${area}`]],
    ['Colegas da área', 'pessoas', 'trocam referências e indicam', [area, ...temas.map(t => `${area} ${t}`), ...(design ? ['product designer', 'ui ux designer'] : [])]],
  ].map(([t, ic, sub, qs]) => [t, ic, sub, [...new Set(qs)].map(q => ({ q, url: 'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent(q + loc) }))])
}
function desenharBuscas() {
  const box = $('[data-rd-buscas]'); if (!box || !RD) return
  const g = buscasProntas(RD.perfil)
  box.hidden = !g.length
  if (!g.length) return
  box.innerHTML = `<header class="rd-h"><h2>${icr('busca')}Buscas prontas</h2><small class="fine">Abrem a busca de pessoas no LinkedIn${RD_P.local ? ` em ${esc(RD_P.local)}` : ''}. Lá, use os filtros (localidade, empresa) e escolha você quem convidar.</small></header>
    <div class="rd-bg">${g.map(([t, ic, sub, qs]) => `<div class="rd-bgrupo"><span class="rd-bt">${icr(ic)}<b>${t}</b><small>${sub}</small></span><div class="chips">${qs.map(x => `<a class="chip-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.q)}${icr('externo', 'icr mini')}</a>`).join('')}</div></div>`).join('')}</div>`
}

// ---------------------------------------------------------------- convites que você mandou (anotados à mão)
let CV_SUG = null, CV_F = 'todos', CD_F = 'todas'
const filtroNum = (attr, atual, itens) => `<div class="cv-num" role="group">${itens.map(([v, n, t]) => `<button type="button" ${attr}="${v}" class="${atual === v ? 'on' : ''}" aria-pressed="${atual === v}"><b>${n}</b>${t}</button>`).join('')}</div>`
const seletor = (attr, atual, ops) => `<span class="cv-sel e-${atual}"><i aria-hidden="true"></i><select ${attr} aria-label="Situação">${ops.map(([v, t]) => `<option value="${v}"${v === atual ? ' selected' : ''}>${t}</option>`).join('')}</select></span>`
const CV_EST = [['enviado', 'Aguardando'], ['aceito', 'Aceitou'], ['conversando', 'Conversando'], ['sem-resposta', 'Sem resposta'], ['retirado', 'Retirado']]
// acompanhamento em colunas: cada coluna junta um ou mais estados; "→" leva o cartão para o próximo passo
const CV_COLS = [['Aguardando', ['enviado']], ['Aceitou', ['aceito']], ['Conversando', ['conversando']], ['Encerrados', ['sem-resposta', 'retirado']]]
const CV_PROX = { enviado: ['aceito', 'Aceitou'], aceito: ['conversando', 'Conversando'] }
const CD_COLS = [['Salvas', ['salva']], ['Enviada', ['enviada']], ['Entrevista', ['entrevista']], ['Proposta', ['proposta']], ['Encerrada', ['recusada', 'sem-resposta', 'desisti']]]
const CD_PROX = { salva: ['enviada', 'Me candidatei'], enviada: ['entrevista', 'Entrevista'], entrevista: ['proposta', 'Proposta'] }
const quadro = (cols, l, cartao) => `<div class="kb" role="list">${cols.map(([t, ests]) => { const xs = l.filter(c => ests.includes(c.estado)); return `<section class="kb-col" role="listitem" aria-label="${t}"><header><b>${t}</b><span class="n">${xs.length}</span></header><ul>${xs.slice(0, 40).map(cartao).join('') || '<li class="kb-vazio">—</li>'}</ul></section>` }).join('')}</div>`
const haDias = d => d < 1 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias'
const diasDesde = q => Math.floor((Date.now() - Date.parse(q)) / 864e5)
function desenharConvites() {
  const box = $('[data-rd-conv]'); if (!box || !RD) return
  const l = RD.convites || [], semana = l.filter(c => diasDesde(c.quando) < 7).length
  const aceitos = l.filter(c => c.estado === 'aceito').length, respondidos = l.filter(c => ['aceito', 'sem-resposta'].includes(c.estado)).length
  const parados = l.filter(c => c.estado === 'enviado' && diasDesde(c.quando) >= 21)
  box.innerHTML = `<header class="rd-h"><h2>${icr('carta')}Convites que você mandou</h2>${l.length ? `<span class="tag">${l.length}</span>` : ''}</header>
    <p class="fine">O Vynco não envia nem lê convites no LinkedIn. Mande lá e anote aqui para acompanhar quem aceitou.</p>
    ${l.length ? `<p class="kb-resumo"><b>${semana}</b> ${semana === 1 ? 'convite anotado' : 'convites anotados'} nesta semana${respondidos ? ` · <b>${Math.round(100 * aceitos / respondidos)}%</b> aceitaram` : ''}. Vá com calma: poucos e bem escolhidos rendem mais.</p>` : ''}
    ${parados.length ? `<p class="cv-alerta">${icr('relogio')}${parados.length} ${parados.length === 1 ? 'convite está' : 'convites estão'} sem resposta há mais de 3 semanas. Muitos convites parados pesam contra a conta: retire os antigos em <a class="link" href="https://www.linkedin.com/mynetwork/invitation-manager/sent/" target="_blank" rel="noopener">Minha rede → Enviados ↗</a> e marque aqui como "Retirado".</p>` : ''}
    ${semana >= 15 ? '<p class="cv-alerta">O LinkedIn limita quantos convites dá para mandar por semana. Vá com calma: poucos convites, bem escolhidos e com uma nota, rendem mais.</p>' : ''}
    <form class="cv-add" data-cv-add><input name="quem" maxlength="120" autocomplete="off" placeholder="${CV_SUG ? `Para quem você mandou? (${esc(CV_SUG.sugestao)})` : 'Para quem você mandou? Nome ou cargo'}" aria-label="Para quem você mandou o convite"><button class="btn sm" type="submit">Anotar convite</button>${l.length ? '<button class="link" type="button" data-cv-csv>Baixar CSV</button>' : ''}</form>
    ${l.length ? quadro(CV_COLS, l, c => { const dAc = diasDesde(c.mudou || c.quando), prox = CV_PROX[c.estado]
      return `<li class="kb-card" data-cv="${c.id}"><b>${esc(c.quem)}</b><small>${[c.sugestao, haDias(diasDesde(c.quando))].filter(Boolean).map(esc).join(' · ')}</small>
        ${c.estado === 'aceito' && dAc >= 3 ? `<p class="kb-lembra">${icr('relogio')}Aceitou ${haDias(dAc)}. Que tal puxar conversa?</p>` : ''}
        <span class="kb-a">${prox ? `<button class="btn sm" type="button" data-cv-mover="${prox[0]}">${prox[1]} →</button>` : ''}${seletor('data-cv-est', c.estado, CV_EST)}<button class="ic-btn" type="button" data-cv-fora title="Apagar da lista" aria-label="Apagar da lista">×</button></span></li>` }) : ''}`
}
async function anotarConv(b) { try { const r = await api('/api/rede/convites', b); RD.convites = r.convites; desenharConvites(); aplicarAbas(); return true } catch (e) { falha(e); return false } }
document.addEventListener('change', e => {
  const a = e.target.closest('[data-cv-est]'), b = e.target.closest('[data-cd-est]')
  if (a) { Som.tique(); anotarConv({ acao: 'estado', id: a.closest('[data-cv]').dataset.cv, estado: a.value }).then(aplicarAbas) }
  if (b) { Som.tique(); anotarCand({ acao: 'estado', id: b.closest('[data-cd]').dataset.cd, estado: b.value }).then(aplicarAbas) }
  const nt = e.target.closest('[data-cd-nota]'); if (nt) { const id = nt.closest('[data-cd]').dataset.cd; api('/api/rede/candidaturas', { acao: 'anotacao', id, texto: nt.value }).then(r => { const c = (RD.candidaturas || []).find(x => x.id === id); if (c) c.anotacao = nt.value.slice(0, 1000); pill('Anotação salva', '', 'var(--green)') }).catch(falha) }
})
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-cv-add]')) return
  e.preventDefault()
  const quem = e.target.quem.value.trim() || (CV_SUG ? CV_SUG.sugestao : '')
  if (await anotarConv({ acao: 'add', quem, sugestao: CV_SUG?.sugestao || '', nota: CV_SUG?.nota ?? null })) { CV_SUG = null; Som.tique(); pill('Convite anotado', 'Marque "Aceitou" quando a pessoa aceitar.', 'var(--green)'); desenharConvites() }
})
document.addEventListener('click', async e => {
  const fora = e.target.closest('[data-cv-fora]'), csv = e.target.closest('[data-cv-csv]'), anota = e.target.closest('[data-rd-anota]')
  const mv = e.target.closest('[data-cv-mover]'); if (mv) { Som.tique(); return anotarConv({ acao: 'estado', id: mv.closest('[data-cv]').dataset.cv, estado: mv.dataset.cvMover }) }
  const mc = e.target.closest('[data-cd-mover]'); if (mc) { Som.tique(); return anotarCand({ acao: 'estado', id: mc.closest('[data-cd]').dataset.cd, estado: mc.dataset.cdMover }) }
  if (fora) { const li = fora.closest('[data-cv]'); return apagarComDesfazer(li, 'Convite apagado', () => anotarConv({ acao: 'remover', id: li.dataset.cv })) }
  if (anota) {
    const c = RD.rede.conexoes[+anota.dataset.rdAnota]; CV_SUG = { sugestao: c.perfil, nota: notaConexao(c, RD.perfil).nota }
    desenharConvites(); irAba('conexoes', 'convites'); setTimeout(() => $('[data-cv-add] input')?.focus(), 150); return
  }
  if (csv) {
    const linhas = [['quando', 'quem', 'sugestao', 'nota', 'situacao'], ...(RD.convites || []).map(c => [c.quando.slice(0, 10), c.quem, c.sugestao, c.nota ?? '', (CV_EST.find(x => x[0] === c.estado) || [, c.estado])[1]])]
    const blob = new Blob(['\ufeff' + linhas.map(l => l.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `convites-vynco-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
})

// ---------------------------------------------------------------- vagas: nota de 0 a 10 pelo seu perfil e pelo que você procura
// da sua área +3 · nível que você escolheu +2 · modalidade que você escolheu +2 · publicada nesta semana +1 · link conferido +1 · mostra o salário +1
function recente(p) {
  const t = semAcento(p); if (!t) return false
  if (/hora|minuto|hoje|ontem|today|yesterday|agora/.test(t)) return true
  const m = t.match(/(\d+)\s*(dia|day)/); if (m) return +m[1] <= 7
  const d = Date.parse(p); return !isNaN(d) && Date.now() - d <= 7 * 864e5
}
function notaVaga(v, P) {
  const t = semAcento([v.titulo, v.por_que, v.combina].join(' ')), motivos = []
  let n = 0
  if (palavrasDe(P.area).some(p => t.includes(p))) { n += 3; motivos.push('da sua área') }
  const nivel = semAcento(v.nivel + ' ' + v.titulo), pn = semAcento(RD_P.senioridade)
  if (pn && (nivel.includes(pn) || (pn === 'senior' && /senior|sr\b/.test(nivel)) || (pn === 'lideranca' && /lead|head|gerente|coordenad|lider|manager/.test(nivel)))) { n += 2; motivos.push('o seu nível') }
  if (RD_P.modalidade && semAcento(v.modalidade).includes(semAcento(RD_P.modalidade))) { n += 2; motivos.push(RD_P.modalidade.toLowerCase()) }
  if (recente(v.publicada)) { n += 1; motivos.push('desta semana') }
  if (v.conferido) { n += 1; motivos.push('link conferido') }
  if (v.salario) { n += 1; motivos.push('mostra o salário') }
  return { nota: Math.min(10, n), motivos }
}

// buscas de vagas no LinkedIn com os filtros do próprio site (modalidade, nível e data)
const WT = { Remoto: '2', 'Híbrido': '3', Presencial: '1' }, EXP = { 'Júnior': '2', Pleno: '3', 'Sênior': '4', 'Liderança': '5,6' }
const urlVagas = (q, o = {}) => 'https://www.linkedin.com/jobs/search/?' + new URLSearchParams(Object.entries({ keywords: q, location: o.local || '', f_TPR: o.tempo || '', f_WT: o.wt || '', f_E: o.e || '' }).filter(([, v]) => v)).toString()
function buscasDeVagas(P) {
  const area = String(P.area || '').split(',')[0].trim().toLowerCase(); if (!area) return []
  const design = /design|ux|ui\b/.test(area), local = (RD_P.local || '').trim()
  const prefs = { local, wt: WT[RD_P.modalidade] || '', e: EXP[RD_P.senioridade] || '' }
  const termos = [area, ...(design ? ['product designer', 'ui ux designer'] : []), ...[].concat(P.temas || []).slice(0, 2).map(t => `${area} ${String(t).trim()}`)]
  return [
    ['Com o que você procura', 'alvo', [RD_P.modalidade, RD_P.senioridade, local].filter(Boolean).join(' · ') || 'escolha local, modalidade e nível acima', termos.map(q => ({ q, url: urlVagas(q, { ...prefs, tempo: 'r604800' }) }))],
    ['Publicadas nas últimas 24 horas', 'relogio', 'quem se candidata cedo aparece mais', termos.slice(0, 3).map(q => ({ q, url: urlVagas(q, { ...prefs, tempo: 'r86400' }) }))],
    ['Só remotas', 'casa', 'de qualquer lugar', termos.slice(0, 3).map(q => ({ q, url: urlVagas(q, { e: prefs.e, wt: '2', tempo: 'r604800' }) }))],
  ]
}
function desenharBuscasVagas() {
  const box = $('[data-vg-buscas]'); if (!box || !RD) return
  const g = buscasDeVagas(RD.perfil); box.hidden = !g.length; if (!g.length) return
  box.innerHTML = `<header class="rd-h"><h2>${icr('busca')}Buscas prontas de vagas</h2><small class="fine">Abrem a busca de vagas do LinkedIn já com os filtros. A candidatura é sempre feita por você, no site da vaga.</small></header>
    <div class="rd-bg">${g.map(([t, ic, sub, qs]) => `<div class="rd-bgrupo"><span class="rd-bt">${icr(ic)}<b>${t}</b><small>${esc(sub)}</small></span><div class="chips">${qs.map(x => `<a class="chip-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.q)}${icr('externo', 'icr mini')}</a>`).join('')}</div></div>`).join('')}</div>`
}

// o que o career-ops deixou pronto neste PC: kits para enviar e vagas novas da busca dele (só leitura)
const semQuery = u => String(u || '').split('?')[0]
function doCareerOps(rd) {
  const c = rd?.carreira; if (!c) return { kits: [], vagas: [], novas: 0 }
  const minhas = new Map((rd.candidaturas || []).filter(x => x.link).map(x => [semQuery(x.link), x.estado])), vistas = JSON.parse(store.get('coVistas', '[]'))
  const vagas = c.vagas.filter(v => !minhas.has(semQuery(v.link)))
  return { kits: c.kits.filter(k => ['salva', undefined].includes(minhas.get(semQuery(k.link)))), vagas, novas: vagas.filter(v => !vistas.includes(v.link)).length }
}
function blocoCareerOps() {
  const { kits, vagas } = doCareerOps(RD); if (!kits.length && !vagas.length) return ''
  return `<div class="co">${kits.length ? `<header class="rd-h"><h2>${icr('carta')}Kits prontos para enviar</h2><span class="tag">${kits.length}</span></header>
    <p class="fine">Feitos pelo career-ops. Leia, ajuste e envie você, no site da vaga.</p>
    ${kits.map(k => `<article class="co-kit" data-co-kit="${esc(k.id)}"><b>${esc(k.vaga)}</b><small>${esc(k.empresa)}${k.prazo ? ` · inscrições até ${esc(k.prazo)}` : ''}</small>
      ${k.vencido ? `<p class="kb-lembra">${icr('relogio')}O prazo já passou. Confira no site se ainda aceita.</p>` : ''}
      <details class="kb-prep"><summary>Ler o kit</summary><p class="co-txt">${esc(k.texto)}</p></details>
      <span class="kb-a">${k.link ? `<a class="btn sm" href="${esc(urlOk(k.link))}" target="_blank" rel="noopener">Abrir vaga ↗</a>` : ''}${k.carta ? '<button class="btn sm" type="button" data-co="copiar">Copiar carta</button>' : ''}<button class="btn sm" type="button" data-co="enviada">Já enviei</button><button class="link soft" type="button" data-co="desisti">Não vou enviar</button></span></article>`).join('')}` : ''}
    ${vagas.length ? `<details class="co-vagas"${kits.length ? '' : ' open'}><summary><b>Vagas novas da busca</b> <span class="tag">${vagas.length}</span></summary>
      <p class="fine">Achadas pelo career-ops e ainda sem avaliação. Confira se é remota antes de investir tempo.</p>
      <ul>${vagas.map(v => `<li data-co-vaga="${esc(v.link)}"><span><a class="link" href="${esc(urlOk(v.link))}" target="_blank" rel="noopener">${esc(v.vaga)}</a><small>${esc(v.empresa)}</small></span><button class="btn sm" type="button" data-co="salvar" aria-label="Salvar ${esc(v.vaga)}">Salvar</button></li>`).join('')}</ul></details>` : ''}</div>`
}
document.addEventListener('click', async e => {
  const b = e.target instanceof Element && e.target.closest('[data-co]'); if (!b) return
  const acao = b.dataset.co
  if (acao === 'salvar') {
    const v = RD.carreira.vagas.find(x => x.link === b.closest('[data-co-vaga]').dataset.coVaga)
    if (await anotarCand({ acao: 'add', estado: 'salva', ...v })) { Som.tique(); $('.co-vagas')?.setAttribute('open', ''); pill('Vaga salva', 'Ela está em "Salvas", nas suas candidaturas.', 'var(--green)') }
    return
  }
  const k = RD.carreira.kits.find(x => x.id === b.closest('[data-co-kit]').dataset.coKit)
  if (acao === 'copiar') { try { await navigator.clipboard.writeText(k.carta); pill('Carta copiada', 'Revise antes de enviar.', 'var(--green)') } catch { pill('Não consegui copiar', '', 'var(--amber)') } return }
  // a situação fica no Vynco; o career-ops não é alterado
  const minha = () => (RD.candidaturas || []).find(c => k.link ? semQuery(c.link) === semQuery(k.link) : c.vaga === k.vaga && c.empresa === k.empresa)
  if (!minha() && !(await anotarCand({ acao: 'add', estado: 'salva', vaga: k.vaga, empresa: k.empresa, link: k.link }))) return
  if (await anotarCand({ acao: 'estado', id: minha().id, estado: acao })) { Som.liga(); pill(acao === 'enviada' ? 'Candidatura anotada' : 'Kit deixado de lado', acao === 'enviada' ? 'Boa! O Vynco avisa se ficar sem resposta.' : 'Ela foi para "Desisti".', 'var(--green)') }
})

// candidaturas que você mandou (anotadas à mão)
const CD_EST = [['salva', 'Salva'], ['enviada', 'Enviada'], ['entrevista', 'Entrevista'], ['proposta', 'Proposta'], ['recusada', 'Recusada'], ['sem-resposta', 'Sem resposta'], ['desisti', 'Desisti']]
function desenharCandidaturas() {
  const box = $('[data-vg-cand]'); if (!box || !RD) return
  const l = RD.candidaturas || []
  const respondidas = l.filter(c => ['entrevista', 'proposta', 'recusada'].includes(c.estado)).length
  const paradas = l.filter(c => c.estado === 'enviada' && diasDesde(c.quando) >= 10)
  const quandoTxt = d => d < 1 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias'
  box.innerHTML = blocoCareerOps() + `<header class="rd-h"><h2>${icr('pasta')}Candidaturas que você mandou</h2>${l.length ? `<span class="tag">${l.length}</span>` : ''}</header>
    <p class="fine">O Vynco não se candidata por você. Candidate-se no site da vaga e anote aqui para acompanhar cada uma.</p>
    ${l.length ? `<p class="kb-resumo"><b>${l.filter(c => c.estado !== 'salva').length}</b> enviadas · <b>${l.length ? Math.round(100 * respondidas / Math.max(1, l.filter(c => c.estado !== 'salva').length)) : 0}%</b> com resposta.</p>` : ''}
    ${paradas.length ? `<p class="cv-alerta">${icr('relogio')}${paradas.length} ${paradas.length === 1 ? 'candidatura está' : 'candidaturas estão'} sem resposta há mais de 10 dias. Uma mensagem curta e educada para quem recruta pode destravar: diga a vaga, por que você combina e que segue à disposição.</p>` : ''}
    <form class="cv-add" data-cd-add><input name="vaga" maxlength="140" autocomplete="off" placeholder="Vaga (ex.: Product designer pleno)" aria-label="Vaga"><input name="empresa" maxlength="100" autocomplete="off" placeholder="Empresa" aria-label="Empresa"><button class="btn sm" type="submit">Anotar candidatura</button><button class="link" type="button" data-cd-co title="Lê a lista do career-ops neste PC. Não muda nada lá.">Trazer do career-ops</button>${l.length ? '<button class="link" type="button" data-cd-csv>Baixar CSV</button>' : ''}</form>
    ${l.length ? quadro(CD_COLS, l, c => { const d = diasDesde(c.mudou || c.quando), prox = CD_PROX[c.estado], retorno = new Date(Date.parse(c.mudou || c.quando) + 10 * 864e5)
      return `<li class="kb-card" data-cd="${c.id}"><b>${c.link ? `<a class="link" href="${esc(urlOk(c.link))}" target="_blank" rel="noopener">${esc(c.vaga)}</a>` : esc(c.vaga)}</b><small>${[c.empresa, quandoTxt(diasDesde(c.quando))].filter(Boolean).map(esc).join(' · ')}</small>
        ${c.estado === 'enviada' ? (d >= 10 ? `<p class="kb-lembra">${icr('relogio')}Sem resposta ${haDias(d)}. Mande uma mensagem curta para quem recruta.</p>` : `<p class="kb-data">Retorno: ${retorno.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</p>`) : ''}
        ${c.prep ? `<details class="kb-prep"><summary>${icr('estrela')}Preparação da IA</summary>${c.prep.resumo ? `<p>${esc(c.prep.resumo)}</p>` : ''}${c.prep.carta?.length ? `<small>Pontos para a carta</small><ul>${c.prep.carta.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${c.prep.perguntas?.length ? `<small>Perguntas para a entrevista</small><ul>${c.prep.perguntas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${c.prep.falta?.length ? `<small>O que falta no seu perfil</small><ul class="falta">${c.prep.falta.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<span class="kb-a"><button class="link" type="button" data-cd-copiar>Copiar tudo</button><button class="link soft" type="button" data-cd-prep>Refazer</button></span></details>`
          : (['salva', 'enviada', 'entrevista'].includes(c.estado) ? `<button class="link" type="button" data-cd-prep>${icr('estrela')}Preparar com a IA</button>` : '')}
        <details class="kb-nota"${c.anotacao ? ' open' : ''}><summary>${c.anotacao ? 'Anotações' : 'Anotar'}</summary><textarea data-cd-nota maxlength="1000" rows="3" placeholder="Contato, salário, próximos passos…" aria-label="Anotações sobre ${esc(c.vaga)}">${esc(c.anotacao || '')}</textarea></details>
        <span class="kb-a">${prox ? `<button class="btn sm" type="button" data-cd-mover="${prox[0]}">${prox[1]} →</button>` : ''}${seletor('data-cd-est', c.estado, CD_EST)}<button class="ic-btn" type="button" data-cd-fora title="Apagar da lista" aria-label="Apagar da lista">×</button></span></li>` }) : ''}`
}
async function anotarCand(b) { try { const r = await api('/api/rede/candidaturas', b); RD.candidaturas = r.candidaturas; desenharCandidaturas(); aplicarAbas(); return true } catch (e) { falha(e); return false } }
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-cd-add]')) return
  e.preventDefault()
  if (await anotarCand({ acao: 'add', vaga: e.target.vaga.value.trim(), empresa: e.target.empresa.value.trim() })) { Som.tique(); pill('Candidatura anotada', 'Atualize a situação quando tiver resposta.', 'var(--green)') }
})
document.addEventListener('click', async e => {
  const co = e.target.closest('[data-cd-co]'); if (co) {
    co.disabled = true
    try { const r = await api('/api/rede/career-ops', {}); RD.candidaturas = r.candidaturas; desenharCandidaturas(); aplicarAbas(); Som.liga(); pill('career-ops em dia', r.novas || r.atualizadas ? `${r.novas} ${r.novas === 1 ? 'nova' : 'novas'} · ${r.atualizadas} ${r.atualizadas === 1 ? 'atualizada' : 'atualizadas'}` : 'Nada novo por lá.', 'var(--green)') } catch (x) { falha(x); co.disabled = false }
    return
  }
  const fora = e.target.closest('[data-cd-fora]'), csv = e.target.closest('[data-cd-csv]'), anota = e.target.closest('[data-vg-anota]')
  const sv = e.target.closest('[data-vg-salvar]'); if (sv) { const v = RD.rede.vagas[+sv.dataset.vgSalvar]; if (await anotarCand({ acao: 'add', estado: 'salva', vaga: v.titulo, empresa: v.empresa || '', link: v.link || '' })) { Som.tique(); pill('Vaga salva', 'Ela está em "Salvas", nas suas candidaturas.', 'var(--green)'); sv.outerHTML = '<span class="rd-ok ok">salva</span>' } return }
  const dc = e.target.closest('[data-vg-desc]'); if (dc) { const k = chaveVaga(RD.rede.vagas[+dc.dataset.vgDesc]), l = VG_DESC(), sai = !l.includes(k); store.set('vgDesc', JSON.stringify(sai ? [...l, k].slice(-300) : l.filter(x => x !== k))); Som.tique(); if (sai) pill('Vaga descartada', 'Ela não aparece mais, nem nas próximas buscas.', 'var(--amber)', { rotulo: 'Desfazer', fn: () => { store.set('vgDesc', JSON.stringify(VG_DESC().filter(x => x !== k))); desenharRede() } }); return desenharRede() }
  const vsel = e.target.closest('[data-vg-sel]'); if (vsel) { VG_SEL = +vsel.dataset.vgSel; Som.tique(); desenharRede(); return $(`[data-vg-sel="${VG_SEL}"]`)?.focus() }
  const pb = e.target.closest('[data-vg-pub] button'); if (pb) { VG_PUB = +pb.dataset.v; Som.tique(); return desenharRede() }
  if (e.target.closest('[data-vg-verdesc]')) { VG_VER_DESC = !VG_VER_DESC; return desenharRede() }
  const vp = e.target.closest('[data-vg-prep]'); if (vp) {
    const v = RD.rede.vagas[+vp.dataset.vgPrep]; let c = (RD.candidaturas || []).find(x => x.vaga === v.titulo && x.empresa === (v.empresa || ''))
    if (!c) { if (!(await anotarCand({ acao: 'add', estado: 'salva', vaga: v.titulo, empresa: v.empresa || '', link: v.link || '' }))) return; c = RD.candidaturas.find(x => x.vaga === v.titulo && x.empresa === (v.empresa || '')) }
    return prepararCand(c.id)
  }
  const cp = e.target.closest('[data-cd-prep]'); if (cp) return prepararCand(cp.closest('[data-cd]').dataset.cd)
  const cc = e.target.closest('[data-cd-copiar]'); if (cc) {
    const c = RD.candidaturas.find(x => x.id === cc.closest('[data-cd]').dataset.cd), P = c?.prep; if (!P) return
    const t = [`${c.vaga}${c.empresa ? ' · ' + c.empresa : ''}`, P.resumo, P.carta?.length ? 'Pontos para a carta:\n' + P.carta.map(x => '- ' + x).join('\n') : '', P.perguntas?.length ? 'Perguntas para a entrevista:\n' + P.perguntas.map(x => '- ' + x).join('\n') : ''].filter(Boolean).join('\n\n')
    try { await navigator.clipboard.writeText(t); pill('Preparação copiada', 'Revise antes de usar: é um rascunho.', 'var(--green)') } catch { pill('Não consegui copiar', '', 'var(--amber)') }
    return
  }
  if (fora) { const li = fora.closest('[data-cd]'); return apagarComDesfazer(li, 'Candidatura apagada', () => anotarCand({ acao: 'remover', id: li.dataset.cd })) }
  if (anota) {
    const v = RD.rede.vagas[+anota.dataset.vgAnota]
    const ja = (RD.candidaturas || []).find(c => c.vaga === v.titulo && c.empresa === (v.empresa || ''))
    if (ja && ja.estado === 'salva') { if (await anotarCand({ acao: 'estado', id: ja.id, estado: 'enviada' })) { Som.liga(); pill('Candidatura anotada', 'Ela saiu de "Salvas" e foi para "Enviada".', 'var(--green)'); desenharRede() } return }
    if (ja) return pill('Já anotada', 'Essa candidatura já está na sua lista.', 'var(--amber)')
    if (await anotarCand({ acao: 'add', vaga: v.titulo, empresa: v.empresa || '', link: v.link || '', nota: notaVaga(v, RD.perfil).nota })) { Som.liga(); pill('Candidatura anotada', 'Boa! Ela está em "Candidaturas que você mandou".', 'var(--green)'); anota.outerHTML = `<span class="rd-ok ok">${icr('escudo')}candidatura anotada</span>` }
    return
  }
  if (csv) {
    const linhas = [['quando', 'vaga', 'empresa', 'nota', 'situacao', 'link'], ...(RD.candidaturas || []).map(c => [c.quando.slice(0, 10), c.vaga, c.empresa, c.nota ?? '', (CD_EST.find(x => x[0] === c.estado) || [, c.estado])[1], c.link])]
    const blob = new Blob(['\ufeff' + linhas.map(l => l.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `candidaturas-vynco-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
})

// a IA prepara a candidatura (resumo, pontos para a carta, perguntas); quem envia é você
async function prepararCand(id) {
  try {
    const r = await api('/api/rede/preparar', { id }); Som.tique()
    if (r.candidaturas) { RD.candidaturas = r.candidaturas; pill('Candidatura preparada', 'Veja em "Candidaturas que você mandou".', 'var(--green)'); irAba('vagas', 'candidaturas'); return desenharRede() }
    RD.estado = { estado: 'rodando', tipo: 'preparar' }; humor('work'); pill('Preparando a candidatura', 'Leva cerca de 1 minuto.', 'var(--accent)'); desenharRede(); acompanharRede()
  } catch (e) { falha(e) }
}
async function buscarRede(tipo) {
  RD_P.local = $('[data-rd=local]').value
  try { await api('/api/rede/buscar', { tipo, ...RD_P }); RD.estado = { estado: 'rodando', tipo }; humor('work'); Som.tique(); desenharRede(); acompanharRede() } catch (e) { falha(e) }
}
function acompanharRede() {
  clearTimeout(rdT)
  rdT = setTimeout(async () => {
    let r; try { r = await api('/api/rede') } catch { return acompanharRede() }
    const era = RD.estado?.estado; RD = r
    if (r.estado?.estado === 'rodando') { if (atual?.dataset.scene === 'rede') desenharRede(); return acompanharRede() }
    if (era === 'rodando') { r.estado?.estado === 'pronto' ? (Som.liga(), r.estado.tipo === 'preparar' ? (pill('Candidatura preparada', 'Veja em "Candidaturas que você mandou".', 'var(--green)'), irAba('vagas', 'candidaturas')) : pill('Sugestões prontas', 'Veja as conexões e as vagas na aba Rede.', 'var(--green)')) : (Som.erro(), pill('A busca não deu certo', r.estado?.erro || '', 'var(--red)')) }
    atualizarHumor(); if (atual?.dataset.scene === 'rede') desenharRede()
  }, DEMO ? 800 : 3000)
}
$('[data-scene=rede]').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return
  if (b.closest('[data-rd-chips]')) { const k = b.closest('[data-rd-chips]').dataset.rdChips; RD_P[k] = RD_P[k] === b.dataset.v ? '' : b.dataset.v; Som.tique(); return desenharRede() }
  if (b.dataset.rdIr) return buscarRede(b.dataset.rdIr)
  if (b.dataset.vgF) { VG_F = b.dataset.vgF; Som.tique(); return desenharRede() }
  if (b.dataset.rdCopia != null) { try { await navigator.clipboard.writeText(RD.rede.conexoes[+b.dataset.rdCopia].convite); Som.tique(); pill('Convite copiado', 'Cole na mensagem do convite no LinkedIn.', 'var(--green)') } catch { pill('Não consegui copiar', '', 'var(--amber)') } }
})

// "Para seguir": o Vynco só abre a página no LinkedIn; seguir é com você, e aqui fica só a sua marcação
const SEGUIDOS = () => { try { return JSON.parse(store.get('seguidos', '[]')) } catch { return [] } }
const urlSeguir = s => /^#/.test(s.nome) || /hashtag/i.test(s.tipo || '')
  ? `https://www.linkedin.com/feed/hashtag/${encodeURIComponent(s.nome.replace(/^#/, '').trim())}/`
  : `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(s.nome)}`
document.addEventListener('click', e => {
  const b = e.target instanceof Element && e.target.closest('[data-seg-feito]'); if (!b) return
  const n = b.dataset.segFeito, l = SEGUIDOS(), on = !l.includes(n)
  store.set('seguidos', JSON.stringify(on ? [...l, n] : l.filter(x => x !== n)))
  b.textContent = on ? 'Seguido ✓' : 'Marcar como seguido'; b.closest('.cx-seg')?.classList.toggle('feito', on)
})

// esconde na hora e só apaga de verdade se você não clicar em Desfazer em 6 s
function apagarComDesfazer(el, titulo, apagar) {
  el.hidden = true; Som.desliga()
  const t = setTimeout(apagar, 6000)
  pill(titulo, 'Some da lista em alguns segundos.', 'var(--amber)', { rotulo: 'Desfazer', fn: () => { clearTimeout(t); el.hidden = false; Som.tique() } })
}
