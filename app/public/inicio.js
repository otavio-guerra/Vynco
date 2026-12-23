'use strict'
// Vynco: Início: próximos posts, "Para interagir hoje" e "Peça à sua IA".
// Carregado depois de app.js (index.html); usa as funções e o estado globais de lá.

// ---------------------------------------------------------------- início: o que vai ao ar, o que espera você e o que a IA vai fazer
let INI_ROT = [], INI_AUTO = false, INI_FREQ = '', INI_PF = null, INI_RD = null
// ---------------------------------------------------------------- "Para interagir hoje" (Início): constância de comentar, sem automatizar nada no LinkedIn
let INT = null, intT = null, INT_TODAS = false, INT_COPIOU = null
// há quanto tempo (para os posts que acabaram de sair)
const haQuanto = ms => { const m = Math.max(1, Math.round((Date.now() - ms) / 60000)); return m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'dia' : 'dias'}` }
const urlPosts = q => 'https://www.linkedin.com/search/results/content/?keywords=' + encodeURIComponent(q) + '&datePosted=%22past-24h%22&sortBy=%22date_posted%22'
async function carregarInteracao() {
  const era = INT?.job?.estado
  try { INT = await api('/api/interacao') } catch { return }
  desenharInteracao()
  clearTimeout(intT)
  if (INT.job?.estado === 'rodando') intT = setTimeout(carregarInteracao, DEMO ? 800 : 3000)
  else if (era === 'rodando' && (atualizarHumor(), true)) INT.job?.estado === 'pronto' ? (Som.liga(), pill('Ideias prontas', 'Escolha uma, copie e complete com o assunto do post.', 'var(--green)')) : (Som.erro(), pill('Não deu para gerar as ideias', INT.job?.erro || '', 'var(--red)'))
}
function desenharInteracao() {
  const box = $('[data-ini-interagir]'); if (!box || !INT) return
  const { hoje, meta, sequencia, semana } = INT, pct = Math.min(100, Math.round(100 * hoje / meta)), ok = hoje >= meta
  const termos = (INT.buscas.length ? INT.buscas : [INT.perfil.area, ...[].concat(INT.perfil.temas || [])]).map(x => String(x || '').trim()).filter(Boolean).slice(0, 5)
  const maxS = Math.max(meta, ...semana.map(d => d.n)), rodando = INT.job?.estado === 'rodando'
  const ideias = INT_TODAS ? INT.ideias : INT.ideias.slice(0, 2)
  box.innerHTML = `<header class="ini-h"><h2>Para interagir hoje</h2>${sequencia ? `<span class="int-seq" title="Dias seguidos com pelo menos um comentário">${icr('estrela')}${sequencia} ${sequencia === 1 ? 'dia' : 'dias'}</span>` : ''}</header>
    <div class="int-meta${ok ? ' ok' : ''}">
      <div class="int-top"><b>${hoje}<small> de ${meta}</small></b><span>${ok ? 'meta do dia cumprida' : `${hoje ? `faltam ${meta - hoje}` : `comentário${meta === 1 ? '' : 's'} hoje`}`}</span>
        <label class="int-m" title="Meta de comentários por dia"><span>meta</span><select data-int-meta aria-label="Meta de comentários por dia">${[1, 2, 3, 4, 5, 8, 10].map(n => `<option value="${n}"${n === meta ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <i class="int-barra"><em style="width:${pct}%"></em></i>
      <div class="int-a"><button class="btn sm accent" type="button" data-int="comentei">${icr('carta')}Comentei</button>${hoje ? '<button class="link soft" type="button" data-int="desfazer">Desfazer</button>' : ''}
        <span class="int-sem" aria-label="Comentários nos últimos 7 dias">${semana.map(d => `<i title="${new Date(d.dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' })}: ${d.n}" style="--h:${Math.max(8, Math.round(100 * d.n / maxS))}%" class="${d.n ? 'on' : ''}"></i>`).join('')}</span></div>
    </div>
    ${(() => {
      const rec = (typeof FILA !== 'undefined' ? FILA : []).filter(x => x.published?.quando && Date.now() - Date.parse(x.published.quando) < 48 * 36e5).sort((a, b) => Date.parse(b.published.quando) - Date.parse(a.published.quando)).slice(0, 3)
      return rec.length ? `<div class="int-bl int-resp"><span class="cm-k">Responda quem comentou</span>
        <ul class="int-posts">${rec.map(x => `<li><span><b title="${esc(x.title)}">${esc(x.title)}</b><small>saiu ${haQuanto(Date.parse(x.published.quando))}</small></span><a class="btn sm" href="${esc(urlOk(x.published.link || 'https://www.linkedin.com/notifications/'))}" target="_blank" rel="noopener">${x.published.link ? 'Abrir o post' : 'Notificações'}${icr('externo', 'icr mini')}</a></li>`).join('')}</ul>
        <p class="fine">Responder cedo mantém a conversa viva no seu post.</p></div>` : ''
    })()}
    ${termos.length ? `<div class="int-bl"><span class="cm-k">Posts das últimas 24 horas</span><div class="chips">${termos.map(q => `<a class="chip-link" href="${esc(urlPosts(q))}" target="_blank" rel="noopener">${esc(q)}${icr('externo', 'icr mini')}</a>`).join('')}</div></div>` : ''}
    <div class="int-bl"><span class="cm-k">Ideias de comentário${INT.ideiasEm ? ` · ${quando(Date.parse(INT.ideiasEm))}` : ''}</span>
      ${ideias.length ? `<ul class="int-ideias">${ideias.map((x, i) => `<li><small>${esc(x.angulo)}${x.tema ? ' · ' + esc(x.tema) : ''}</small><p>${esc(x.comeco)}</p><span class="int-ia"><button class="link" type="button" data-int-copia="${i}">${icr('copiar')}${INT_COPIOU === i ? 'Copiar de novo' : 'Copiar'}</button>${INT_COPIOU === i ? `<button class="btn sm accent" type="button" data-int="comentei">${icr('carta')}Comentei</button>` : ''}</span></li>`).join('')}</ul>${INT.ideias.length > 2 ? `<button class="link soft" type="button" data-int="todas">${INT_TODAS ? 'Mostrar menos' : `Ver todas (${INT.ideias.length})`}</button>` : ''}`
        : `<p class="fine">A sua IA sugere ângulos e um começo de comentário no seu tom, a partir do seu perfil. Você completa com o assunto do post.</p>`}
      <button class="btn sm" type="button" data-int="ideias"${rodando ? ' disabled' : ''}>${rodando ? '<span class="spin"></span>Preparando ideias…' : INT.ideias.length ? 'Novas ideias' : 'Sugerir ideias'}</button>
    </div>
    <p class="fine int-nota">Curtir e comentar é com você, no LinkedIn. O Vynco não lê nem publica no feed.</p>`
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-int]'), c = e.target.closest('[data-int-copia]')
  if (c) { try { const i = +c.dataset.intCopia; await navigator.clipboard.writeText(INT.ideias[i].comeco); Som.tique(); INT_COPIOU = i; desenharInteracao(); pill('Copiado', 'Cole no comentário, complete com o assunto do post e marque "Comentei".', 'var(--green)') } catch { pill('Não consegui copiar', 'Selecione e copie à mão.', 'var(--amber)') } return }
  if (!b) return
  const q = b.dataset.int
  if (q === 'todas') { INT_TODAS = !INT_TODAS; return desenharInteracao() }
  try {
    if (q === 'ideias') { INT = await api('/api/interacao/ideias', {}); INT.job = { estado: 'rodando' }; humor('work'); desenharInteracao(); clearTimeout(intT); intT = setTimeout(carregarInteracao, DEMO ? 800 : 3000); return }
    const antes = INT.hoje
    if (q === 'comentei') INT_COPIOU = null
    INT = await api('/api/interacao', { acao: q }); desenharInteracao()
    if (q === 'comentei') { Som.tique(); if (antes < INT.meta && INT.hoje >= INT.meta) { Som.liga(); window.fx?.confete(innerWidth - 220, 260, 60); pill('Meta do dia cumprida', 'Boa! Constância pesa mais que volume.', 'var(--green)') } }
  } catch (err) { falha(err) }
})
document.addEventListener('change', async e => { if (!e.target.matches('[data-int-meta]')) return; try { INT = await api('/api/interacao', { acao: 'meta', n: +e.target.value }); Som.tique(); desenharInteracao() } catch (err) { falha(err) } })

// ---------------------------------------------------------------- "Peça à sua IA" (Início): um pedido em texto vira um plano que você confere antes de qualquer gasto
let PED = null, pedT = null, PED_TODOS = false
const PED_ROT = ['Vídeo para hoje à tarde', 'Fotos da pasta, todo dia útil', 'Carrossel com 5 dicas', 'Pergunta para a rede']
// os moldes da skill vynco-legendas; vazio = o Vynco varia sozinho, sem repetir os últimos
const MOLDES = [['', 'Automático (varia)'], ['historia', 'História'], ['contraria', 'Opinião contrária'], ['licao', 'Lição aprendida'], ['bastidor', 'Bastidor'], ['lista', 'Lista'], ['antes-depois', 'Antes e depois'], ['pergunta', 'Pergunta'], ['micro', 'Curtinho']]
const PED_EX = ['Um vídeo curto sobre o meu processo de trabalho, para hoje à tarde', 'Todo dia útil, um post com as fotos novas da pasta C:\\Users\\voce\\Pictures\\Obra sobre o avanço do trabalho', 'Um carrossel com 5 dicas sobre a minha área para sexta de manhã', 'Um post de texto com uma pergunta para a rede, amanhã no almoço']
const PED_VIVO = ['entendendo', 'fazendo', 'esperando-midia']
const PED_EST = { entendendo: ['Entendendo', ''], conferir: ['Confira antes', 'warn'], fazendo: ['Fazendo', ''], 'esperando-midia': ['Esperando o Magnific', ''], pronto: ['Pronto em Revisar', 'ok'], falhou: ['Não deu certo', 'bad'], pulado: ['Pulado hoje', 'soft'], cancelado: ['Cancelado', 'soft'], repetindo: ['Virou repetição', 'ok'] }
const DIA_C = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const milT = n => n == null ? '—' : n >= 1000 ? `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: n >= 1e5 ? 0 : 1 })} mil` : String(n)
const nomeMod = m => { const r = /claude-([a-z]+)-(\d+)-(\d+)/i.exec(String(m || '')); return r ? `${r[1][0].toUpperCase()}${r[1].slice(1)} ${r[2]}.${r[3]}` : String(m || '').split(',')[0] }
const isoLocal = q => { if (!q) return ''; const d = new Date(q); return isNaN(d) ? '' : `${ymd(d)}T${d.toTimeString().slice(0, 5)}` }
const diasTxt = d => { const s = [...d].sort().join(','); return s === '1,2,3,4,5' ? 'de segunda a sexta' : s === '0,1,2,3,4,5,6' ? 'todo dia' : d.map(x => DIA_C[x]).join(', ') }
async function carregarPedidos() {
  const vivos = (PED?.pedidos || []).filter(p => PED_VIVO.includes(p.estado)).map(p => p.id + p.estado)
  try { PED = await api('/api/pedidos') } catch { return }
  desenharPedidos()
  clearTimeout(pedT)
  const agora = PED.pedidos.filter(p => PED_VIVO.includes(p.estado))
  if (agora.length) pedT = setTimeout(carregarPedidos, DEMO ? 700 : 3000)
  // o que mudou de estado desde a última leitura
  for (const k of vivos) { const p = PED.pedidos.find(x => k.startsWith(x.id)); if (!p || PED_VIVO.includes(p.estado)) continue
    if (p.estado === 'pronto') { Som.liga(); pill('Pedido pronto', 'Está em Revisar esperando você aprovar.', 'var(--green)'); if (!$('[data-scene=inicio]').hidden) carregarInicio(); else { contarFila(); api('/api/queue').then(f => { FILA = f; desenharPedidos() }).catch(() => {}) } }
    else if (p.estado === 'conferir') { Som.tique(); pill('Plano pronto', 'Confira o que a IA entendeu antes de fazer.', 'var(--accent)') }
    else if (p.estado === 'falhou') { Som.erro(); pill('O pedido não deu certo', p.erro || '', 'var(--red)') } }
}
function usoLinha(rot, u, extra = '') {
  if (!u) return `<li><span class="pd-k">${rot}</span><span class="pd-v">${extra}</span></li>`
  const custo = u.custoUsd != null ? ` · equivale a US$ ${u.custoUsd.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} na API` : ''
  return `<li><span class="pd-k">${rot}</span><span class="pd-v"><b>${u.estimado ? '~' : ''}${milT(u.total)} tokens</b> · ${esc(u.ia)}${u.modelo && !u.ia.includes('·') ? ' ' + esc(nomeMod(u.modelo)) : ''}${custo}${u.cache ? `<small>${milT(u.cache)} lidos do cache (mais baratos)</small>` : ''}${u.estimado ? '<small>esta IA não informa o uso: estimado pelo tamanho do texto</small>' : ''}</span></li>`
}
function estadoPost(p) {
  if (p.estado !== 'pronto' || !p.post || !FILA.length) return null
  const i = FILA.find(x => x.kind === p.post.kind && x.id === p.post.id)
  return !i ? ['Fora da fila', 'soft'] : i.published ? ['No ar', 'ok'] : i.approved ? ['Aprovado', 'ok'] : i.rascunho ? ['Rascunho', 'soft'] : null
}
function cartaoPedido(p) {
  const [rot, tom] = estadoPost(p) || PED_EST[p.estado] || [p.estado, ''], pl = p.plano || {}, cf = p.conferencia || {}, u = p.uso || {}
  const cab = `<header class="pd-h"><p class="pd-t">“${esc(p.texto)}”</p><span class="pd-e ${tom}">${PED_VIVO.includes(p.estado) ? '<span class="spin"></span>' : ''}${rot}</span></header>`
  if (p.estado === 'entendendo') return `<article class="pd">${cab}<p class="fine">A ${esc(PED?.ia?.barata || 'IA')} está lendo o pedido. Só raciocínio: nada é criado ainda.</p></article>`
  const passos = (p.passos || []).length ? `<ol class="pd-passos">${p.passos.map(x => `<li>${esc(x.texto)}</li>`).join('')}</ol>` : ''
  const gasto = u.resumo && u.resumo !== 'nada' ? `<p class="pd-gasto">${icr('nivel')}Gasto: ${esc(u.resumo)}</p>` : ''
  if (p.estado === 'conferir') {
    const fmt = Object.entries(PED.formatos || {}).map(([v, n]) => `<option value="${v}"${v === pl.formato ? ' selected' : ''}>${esc(n)}</option>`).join('')
    const cena = pl.formato === 'animado' || pl.formato === 'gif', usaPasta = cena || pl.formato === 'fotos' || pl.formato === 'video', rep = pl.repetir
    const mg = cf.magnific, es = cf.escrever
    return `<article class="pd pd-conf" data-pd="${esc(p.id)}">${cab}
      <p class="pd-resumo">${esc(pl.resumo || 'A IA montou o plano abaixo.')}</p>${pl.porque ? `<p class="pd-porque"><b>Por quê</b> ${esc(pl.porque)}</p>` : ''}
      ${(cf.bloqueios || []).map(t => `<p class="ini-alerta bad">${esc(t)}</p>`).join('')}${(cf.avisos || []).map(t => `<p class="ini-alerta">${esc(t)}</p>`).join('')}
      <div class="pd-campos">
        <label><span>Formato</span><select data-pd-c="formato">${fmt}</select></label>
        <label><span>Molde do texto</span><select data-pd-c="estrutura">${MOLDES.map(([v, n]) => `<option value="${v}"${v === (pl.estrutura || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="pd-tema"><span>Tema</span><input data-pd-c="tema" value="${esc(pl.tema || '')}" maxlength="200"></label>
        ${usaPasta ? `<label class="pd-pasta"><span>${pl.formato === 'video' ? 'Pasta das fotos (opcional: o vídeo anima a mais recente)' : cena ? 'Pasta das imagens (opcional: suas telas entram na animação)' : 'Pasta das fotos'}${cf.fotos ? ` · <b>${cf.fotos.novas}</b> ${cf.fotos.novas === 1 ? 'foto nova' : 'fotos novas'}` : ''}</span><input data-pd-c="pasta" value="${esc(pl.pasta || '')}" placeholder="C:\\Users\\voce\\Pictures\\Obra" spellcheck="false"></label>` : ''}
        ${pl.formato === 'fotos' || cena && pl.pasta ? `<label><span>${cena ? 'Imagens na cena' : 'Fotos por post'}</span><select data-pd-c="quantasFotos">${[1, 2, 3, 4, 5, 6, 9].map(n => `<option${n === pl.quantasFotos ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
        <fieldset class="pd-quando"><legend>Quando</legend>
          <div class="pd-modo" role="radiogroup"><button type="button" data-pd-modo="uma" aria-pressed="${!rep}">Uma vez</button><button type="button" data-pd-modo="rep" aria-pressed="${!!rep}">Repetir</button></div>
          ${rep ? `<div class="pd-dias">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" data-pd-dia="${d}" aria-pressed="${rep.dias.includes(d)}">${DIA_C[d]}</button>`).join('')}</div>
            <div class="pd-linha"><label><span>Criar às</span><input type="time" data-pd-c="hora" value="${esc(rep.hora)}"></label><label><span>Agendar cada post para</span><input type="time" data-pd-c="horaPublicar" value="${esc(pl.horaPublicar || '')}"></label></div>`
            : `<label><span>Vai ao ar</span><input type="datetime-local" data-pd-c="quando" value="${isoLocal(pl.quando)}"></label><small class="fine">${pl.quando ? 'Entra na agenda, mas só sai se você aprovar até lá.' : 'Sem horário: fica em Revisar e você escolhe quando sai.'}</small>`}
        </fieldset>
      </div>
      <div class="pd-usa"><span class="cm-k">O que vai usar</span><ul>
        ${usoLinha('Entender', u.entender)}
        <li><span class="pd-k">Escrever</span><span class="pd-v"><b>${esc(es?.ia || 'sua IA')}</b>${es?.modelo ? ' · ' + esc(es.modelo) : ''}${es?.esforco ? ' · esforço ' + esc(es.esforco) : ''}<small>${es?.antes ? `da última vez, ~${milT(es.antes.tokens)} tokens (média de ${es.antes.vezes})` : 'o gasto real aparece aqui quando terminar'}</small></span></li>
        ${mg ? `<li><span class="pd-k">Magnific</span><span class="pd-v"><b>1 ${mg.op === 'video' ? 'vídeo' : 'imagem'}</b> · ${esc(mg.modelo)}<small>${mg.valor != null ? `~€${mg.valor}` : 'preço não publicado pelo Magnific: confira no painel'}${mg.usoMes ? ` · ${mg.usoMes.operacoes} de ${mg.usoMes.limite} operações neste mês` : ''}</small></span></li>` : ''}
      </ul></div>
      ${rep && mg ? `<label class="pd-ok"><input type="checkbox" data-pd-mg> Pode usar o Magnific em cada repetição (gasta créditos todo dia)</label>` : ''}
      ${rep ? `<label class="pd-ok"><input type="checkbox" data-pd-agora checked> Fazer o primeiro agora</label>` : ''}
      <div class="pd-a"><button class="btn sm accent" type="button" data-pd-ir${(cf.bloqueios || []).length ? ' disabled' : ''}>${rep ? 'Criar a repetição' : 'Fazer agora'}</button><button class="link soft" type="button" data-pd-x="cancelar">Cancelar</button></div>
    </article>`
  }
  const fim = p.estado === 'pronto' ? `<div class="pd-a"><button class="btn sm accent" type="button" data-ini-abrir="${esc(p.post.kind + ':' + p.post.id)}">Ver em Revisar</button>${p.agendado ? `<span class="fine">agendado: ${esc(quandoRel(p.agendado))}</span>` : ''}</div>`
    : ['falhou', 'pulado', 'cancelado'].includes(p.estado) ? `${p.erro ? `<p class="ini-alerta ${p.estado === 'falhou' ? 'bad' : ''}">${esc(p.erro)}</p>` : ''}<div class="pd-a"><button class="btn sm" type="button" data-pd-x="denovo">Pedir de novo</button><button class="link soft" type="button" data-pd-x="apagar">Tirar da lista</button>${p.log ? `<a class="link soft" href="${arquivo(p.log)}" target="_blank" rel="noopener">Ver o registro</a>` : ''}</div>`
    : PED_VIVO.includes(p.estado) ? `<div class="pd-a"><button class="link soft" type="button" data-pd-x="cancelar">Parar</button></div>` : ''
  return `<article class="pd" data-pd="${esc(p.id)}">${cab}${pl.resumo ? `<p class="pd-resumo">${esc(pl.resumo)}</p>` : ''}${p.porque ? `<p class="pd-porque"><b>Por que ficou assim</b> ${esc(p.porque)}</p>` : ''}${passos}${gasto}${fim}</article>`
}
// gaveta "Sua IA": pedidos, planos e avisos num lugar só, aberta de qualquer tela
function abrirIA(foco = true) {
  const g = $('#gaveta'); if (!g.hidden) return
  const ed = atual?.dataset.scene === 'editor'   // no editor, a gaveta abre com os ajustes do texto e o fundo fica claro para ver o texto mudar
  $('[data-gv-editor]').hidden = !ed; g.classList.toggle('no-editor', ed); $('#gv-fundo').classList.toggle('claro', ed); if (ed) foco = false
  g.hidden = false; $('#gv-fundo').hidden = false; $('#ia-btn').setAttribute('aria-expanded', 'true'); void g.offsetWidth; g.classList.add('on')
  carregarPedidos(); desenharViu(); if (!IDEIAS && IDEIAS_EST !== 'gerando') carregarIdeias()   // uma vez por dia: se já tem as de hoje, só lê
  if (foco) setTimeout(() => $('[data-pd-texto]')?.focus(), 200)
}
function fecharIA() {
  const g = $('#gaveta'); if (g.hidden) return
  g.classList.remove('on'); $('#ia-btn').setAttribute('aria-expanded', 'false'); $('#gv-fundo').hidden = true
  setTimeout(() => { if (!g.classList.contains('on')) g.hidden = true }, 220); $('#ia-btn').focus()
}
function desenharViu() {
  const box = $('[data-gv-viu]'); if (!box) return
  const pend = FILA.filter(CONTA.pendente).length, conf = (PED?.pedidos || []).filter(p => p.estado === 'conferir').length
  const semana = FILA.filter(i => i.agendado && new Date(i.agendado) - Date.now() < 7 * 864e5 && new Date(i.agendado) > Date.now()).length
  const itens = [
    conf && { t: conf === 1 ? '1 plano esperando você conferir' : `${conf} planos esperando você conferir`, d: 'Está logo abaixo. Ajuste o que quiser antes de a IA escrever.' },
    pend && { t: pend === 1 ? '1 post esperando aprovação' : `${pend} posts esperando aprovação`, d: 'Leia a prévia e aprove. Sem isso, nada vai ao ar.', a: ['fila', 'Ir para Revisar'] },
    !semana && { t: 'Nada agendado para os próximos 7 dias', d: 'Peça um post abaixo ou use um modelo pronto.', a: ['rotinas', 'Ver modelos'] },
  ].filter(Boolean)
  box.innerHTML = itens.length ? `<p class="cm-k">O que eu vi agora</p>${itens.map(x => `<div class="gv-item"><b>${esc(x.t)}</b><small>${esc(x.d)}</small>${x.a ? `<button class="link" type="button" data-view="${x.a[0]}">${x.a[1]} →</button>` : ''}</div>`).join('')}` : ''
}
let IDEIAS = null, IDEIAS_EST = ''   // '' | 'gerando' | mensagem de erro
async function carregarIdeias(gerar = false) {
  if (!PED?.ia) return desenharIdeias()
  try {
    if (!gerar) { IDEIAS = (await api('/api/ideias')).ideias; if (IDEIAS) return desenharIdeias() }   // as de hoje já existem: não gasta nada
    IDEIAS_EST = 'gerando'; desenharIdeias()
    IDEIAS = (await api('/api/ideias', {})).ideias; IDEIAS_EST = ''
  } catch (e) { IDEIAS_EST = e.message || 'Não deu para gerar as ideias.' }
  desenharIdeias()
}
function desenharIdeias() {
  const box = $('[data-gv-ideias]'); if (!box) return
  if (!PED?.ia) { box.innerHTML = ''; return }
  const cab = `<header class="gv-ih"><p class="cm-k">Ideias para você hoje</p>${IDEIAS_EST === 'gerando' ? '' : `<button class="link soft" type="button" data-gv-ideias-novas>${IDEIAS ? 'Outras ideias' : 'Gerar'}</button>`}</header>`
  box.innerHTML = cab + (IDEIAS_EST === 'gerando' ? '<p class="fine"><span class="spin"></span> A sua IA está pensando em 3 ideias a partir do seu perfil…</p>'
    : IDEIAS_EST ? `<p class="ini-alerta bad">${esc(IDEIAS_EST)}</p>`
    : (IDEIAS?.ideias || []).map((x, k) => `<div class="gv-ideia"><div><b>${esc(x.titulo)}</b><span class="ini-tag">${esc(PED.formatos?.[x.formato] || x.formato)}</span></div>${x.porque ? `<small>${esc(x.porque)}</small>` : ''}<div class="gv-ia-a"><button class="btn sm accent" type="button" data-gv-ideia="${k}">Pedir este</button><button class="link soft" type="button" data-gv-ideia-ed="${k}">Editar o pedido</button></div></div>`).join(''))
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-gv-ideias-novas]')) return carregarIdeias(true)
  const b = e.target.closest('[data-gv-ideia], [data-gv-ideia-ed]'); if (!b) return
  const x = IDEIAS?.ideias?.[+(b.dataset.gvIdeia ?? b.dataset.gvIdeiaEd)]; if (!x) return
  if (b.dataset.gvIdeia != null) return enviarPedido(x.pedido)
  const ta = $('[data-pd-texto]'); ta.value = x.pedido; autoAltura(ta); ta.focus()
})
function contarIA() {
  const n = (PED?.pedidos || []).filter(p => p.estado === 'conferir' || PED_VIVO.includes(p.estado)).length, b = $('[data-gv-n]')
  if (b) { b.hidden = !n; b.textContent = n; b.classList.toggle('vivo', (PED?.pedidos || []).some(p => PED_VIVO.includes(p.estado))) }
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-gv-abrir]')) return abrirIA()
  if (e.target.closest('[data-gv-x]')) return fecharIA()
  if (!e.target.closest('#gaveta')) return
  const ab = e.target.closest('[data-ini-abrir]'); if (ab) { fecharIA(); return abrirNaFila(ab.dataset.iniAbrir) }
  if (e.target.closest('[data-view], [data-ent-abrir]')) fecharIA()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#gaveta').hidden && !document.querySelector('dialog[open]')) { e.preventDefault(); return fecharIA() }
  if ((e.key === 'i' || e.key === 'I') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, textarea, select, [contenteditable]') && !$('#ia-btn').hidden) { e.preventDefault(); $('#gaveta').hidden ? abrirIA() : fecharIA() }
})
function desenharPedidos() {
  const box = $('[data-ini-pedir]'); if (!box || !PED) return
  const ativos = PED.pedidos.filter(p => p.estado !== 'repetindo' || !p.daRepeticao), lista = PED_TODOS ? ativos : ativos.slice(0, 3)
  const rascunho = box.querySelector('[data-pd-texto]')?.value || ''
  box.innerHTML = `<form class="pd-f" data-pd-form>
      <label class="pd-ic" for="pd-texto">${icr('estrela')}</label>
      <textarea id="pd-texto" data-pd-texto rows="1" maxlength="1500" placeholder="Peça à sua IA. Ex.: um vídeo sobre o meu processo, para hoje à tarde" aria-label="O que você quer que a sua IA faça">${esc(rascunho)}</textarea>
      <button class="btn accent" type="submit"${PED.ia ? '' : ' disabled'}>Pedir</button>
    </form>
    <div class="pd-sob">
      <div class="pd-ex"><button type="button" class="chip-link" data-ent-abrir title="3 perguntas sobre a sua semana; as respostas viram um post">Modo entrevista</button>${PED_EX.map((t, i) => `<button type="button" class="chip-link" data-pd-ex="${i}" title="${esc(t)}">${esc(PED_ROT[i] || t)}</button>`).join('')}</div>
      <p class="fine">${PED.ia ? `<span title="${esc(`Entende o pedido: ${PED.ia.barata}. Faz: ${PED.ia.principal}. Imagem e vídeo: Magnific.`)}">Você confere o plano e o gasto antes. Nada vai ao ar sem a sua aprovação.</span>` : 'Conecte uma IA em Ajustes para fazer pedidos.'}</p>
    </div>
    ${lista.length ? `<div class="pd-lista">${lista.map(cartaoPedido).join('')}</div>${ativos.length > 3 ? `<button class="link soft" type="button" data-pd-todos>${PED_TODOS ? 'Mostrar menos' : `Ver todos os pedidos (${ativos.length})`}</button>` : ''}` : ''}
    ${PED.repeticoes.length ? `<div class="pd-reps"><span class="cm-k">Repetições</span><ul>${PED.repeticoes.map(r => `<li class="${r.ativo ? '' : 'off'}" data-pd-rep="${esc(r.id)}"><div><b>${esc(r.resumo || r.texto)}</b><small>${esc(PED.formatos[r.formato] || r.formato)} · ${diasTxt(r.dias)}, cria às ${esc(r.hora)}${r.horaPublicar ? `, agenda para ${esc(r.horaPublicar)}` : ''}${r.pasta ? ` · ${esc(r.pasta)}` : ''} · ${r.feitos} ${r.feitos === 1 ? 'post feito' : 'posts feitos'}</small></div><button class="link" type="button" data-pd-rep-a="${r.ativo ? 'pausar' : 'retomar'}">${r.ativo ? 'Pausar' : 'Retomar'}</button><button class="link soft" type="button" data-pd-rep-a="apagar">Apagar</button></li>`).join('')}</ul></div>` : ''}`
  const ta = box.querySelector('[data-pd-texto]'); autoAltura(ta)
  contarIA(); iaFez(); if (!$('#gaveta').hidden) { desenharViu(); if (!IDEIAS && !IDEIAS_EST) carregarIdeias() }
}
const autoAltura = ta => { if (!ta) return; ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px' }
async function enviarPedido(texto) {
  texto = String(texto || '').trim(); if (texto.length < 6) return pill('Escreva o pedido', 'Diga o que a sua IA deve fazer.', 'var(--amber)')
  try { await api('/api/pedidos', { texto }); const ta = $('[data-pd-texto]'); if (ta) ta.value = ''; humor('work'); Som.tique(); carregarPedidos() } catch (e) { falha(e) }
}
async function ajustarPedido(id, plano) { try { const p = await api('/api/pedidos/ajustar', { id, plano }); const i = PED.pedidos.findIndex(x => x.id === id); if (i >= 0) PED.pedidos[i] = { ...p, uso: PED.pedidos[i].uso ? { ...p.uso, resumo: PED.pedidos[i].uso.resumo } : p.uso }; desenharPedidos() } catch (e) { falha(e) } }
document.addEventListener('submit', e => { if (!e.target.matches('[data-pd-form]')) return; e.preventDefault(); enviarPedido(e.target.querySelector('[data-pd-texto]').value) })
document.addEventListener('keydown', e => { if (e.target.matches?.('[data-pd-texto]') && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviarPedido(e.target.value) } })
document.addEventListener('input', e => { if (e.target.matches?.('[data-pd-texto]')) autoAltura(e.target) })
document.addEventListener('click', async e => {
  if (e.target.closest('[data-ini-guia-x]')) { store.set('guiaFeito', '1'); return desenharInicio() }
  if (e.target.closest('[data-ini-primeiro]')) { abrirIA(false); const ta = $('[data-pd-texto]'); if (!ta) return; ta.value = PRIMEIRO_POST; autoAltura(ta); setTimeout(() => ta.focus(), 200); return pill('Pedido pronto', 'Confira o texto e clique em Pedir. Você vê o plano antes de a IA escrever.', 'var(--violet)') }
  const ex = e.target.closest('[data-pd-ex]'); if (ex) { const ta = $('[data-pd-texto]'); ta.value = PED_EX[+ex.dataset.pdEx]; autoAltura(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return }
  if (e.target.closest('[data-pd-todos]')) { PED_TODOS = !PED_TODOS; return desenharPedidos() }
  const card = e.target.closest('[data-pd]'), id = card?.dataset.pd, p = id && PED?.pedidos.find(x => x.id === id)
  const rep = e.target.closest('[data-pd-rep-a]')
  if (rep) { const rid = rep.closest('[data-pd-rep]').dataset.pdRep, a = rep.dataset.pdRepA; if (a === 'apagar' && !confirm('Apagar esta repetição? Os posts que ela já fez continuam em Revisar.')) return; try { await api('/api/pedidos/repeticao', a === 'apagar' ? { id: rid, apagar: true } : { id: rid, ativo: a === 'retomar' }); Som.tique(); carregarPedidos() } catch (err) { falha(err) } return }
  if (!p) return
  const modo = e.target.closest('[data-pd-modo]'); if (modo) return ajustarPedido(id, modo.dataset.pdModo === 'rep' ? { repetir: p.plano.repetir || { dias: [1, 2, 3, 4, 5], hora: '08:00' } } : { repetir: null })
  const dd = e.target.closest('[data-pd-dia]'); if (dd) { const d = +dd.dataset.pdDia, r = p.plano.repetir, dias = r.dias.includes(d) ? r.dias.filter(x => x !== d) : [...r.dias, d]; if (!dias.length) return; return ajustarPedido(id, { repetir: { ...r, dias } }) }
  if (e.target.closest('[data-pd-ir]')) {
    const b = e.target.closest('[data-pd-ir]'); b.disabled = true
    try { await api('/api/pedidos/confirmar', { id, agora: card.querySelector('[data-pd-agora]') ? card.querySelector('[data-pd-agora]').checked : true, magnificTodoDia: !!card.querySelector('[data-pd-mg]')?.checked }); humor('work'); Som.liga(); carregarPedidos() } catch (err) { b.disabled = false; falha(err) }
    return
  }
  const x = e.target.closest('[data-pd-x]')?.dataset.pdX; if (!x) return
  try {
    if (x === 'cancelar') await api('/api/pedidos/cancelar', { id })
    if (x === 'apagar') await api('/api/pedidos/apagar', { id })
    if (x === 'denovo') { await api('/api/pedidos/apagar', { id }); return enviarPedido(p.texto) }
    carregarPedidos()
  } catch (err) { falha(err) }
})
document.addEventListener('change', e => {
  const c = e.target.closest?.('[data-pd-c]'); if (!c) return
  const id = c.closest('[data-pd]').dataset.pd, p = PED.pedidos.find(x => x.id === id), k = c.dataset.pdC, v = c.value
  if (k === 'hora') return ajustarPedido(id, { repetir: { ...p.plano.repetir, hora: v || '08:00' } })
  if (k === 'quando') return ajustarPedido(id, { quando: v ? new Date(v).toISOString() : null })
  ajustarPedido(id, { [k]: k === 'quantasFotos' ? +v : v, ...(k === 'pasta' ? { limparDuvida: true } : {}) })
})

async function carregarInicio() {
  carregarInteracao(); carregarPedidos()
  try { const [f, r, au, pf] = await Promise.all([api('/api/queue'), api('/api/runs').catch(() => ({ rotinas: [] })), api('/api/automatico').catch(() => null), api('/api/perfil').then(x => x.perfil).catch(() => null), ST ? null : status(), carregarResultados(), api('/api/rede').then(x => { INI_RD = x }).catch(() => {})]); INI_FREQ = pf?.frequencia || ''; INI_PF = pf; FILA = f; INI_ROT = (r.rotinas || []).filter(x => x.agenda?.ativo); INI_AUTO = !!au?.ativo } catch (e) { return falha(e) }
  desenharInicio(); desenharInteracao(); contarFila(); atualizarHumor(); desenharPedidos()   // os pedidos mostram o estado do post, que vem da fila
}
const quandoRel = q => {
  const d = new Date(q), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), dias = Math.round((new Date(ymd(d) + 'T12:00') - new Date(hoje0() + 'T12:00')) / 864e5)
  return dias === 0 ? `Hoje, ${h}` : dias === 1 ? `Amanhã, ${h}` : `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' })}, ${h}`
}
function proximaRotina(r) {   // o próximo dia e hora em que a rotina roda
  const [hh, mm] = (r.agenda.hora || '08:00').split(':').map(Number), agora = new Date()
  for (let k = 0; k < 8; k++) { const x = new Date(agora); x.setDate(agora.getDate() + k); x.setHours(hh, mm, 0, 0); if ((r.agenda.dias || []).includes(x.getDay()) && x > agora) return x }
  return null
}
// primeiros passos: perfil, IA e primeiro post, cada um com o seu estado de verdade
const PRIMEIRO_POST = 'Um post de texto me apresentando: quem eu sou, o que eu faço e o que vou compartilhar aqui no LinkedIn. Use só o que está no meu perfil.'
function guiaInicio(faltaPf) {
  if (store.get('guiaFeito', '')) return ''
  const ia = !!(ST?.agente?.id && ST.agente.conectado !== false)
  const passos = [
    { ok: !!INI_PF && !faltaPf.length, t: 'Conte quem você é', d: 'Área, público e objetivo. A IA tira daqui o tom e os temas dos seus posts.', b: `<button class="btn sm" type="button" data-triagem>Completar o perfil</button>` },
    { ok: ia, t: 'Conecte a sua IA', d: 'Claude, ChatGPT, Gemini ou o OpenCode, que é grátis e já vem no Vynco.', b: `<button class="btn sm" type="button" data-view="ajustes">Escolher a IA</button>` },
    { ok: FILA.length > 0, t: 'Faça o seu primeiro post', d: 'Comece se apresentando, ou responda 3 perguntas sobre a sua semana. Você revisa antes de tudo.', b: `<button class="btn sm accent" type="button" data-ini-primeiro>Me apresentar</button><button class="link soft" type="button" data-ent-abrir>Modo entrevista</button>` },
  ]
  const feitos = passos.filter(p => p.ok).length; if (feitos === passos.length) return ''
  const atual = passos.findIndex(p => !p.ok)
  return `<section class="ini-guia glass" aria-label="Primeiros passos"><header><div><b>Primeiros passos</b><small>${feitos} de ${passos.length} feitos</small></div><button class="link soft" type="button" data-ini-guia-x>Esconder</button></header>
    <span class="ini-guia-barra" aria-hidden="true"><i style="width:${(feitos / passos.length) * 100}%"></i></span>
    <ol>${passos.map((p, i) => `<li class="${p.ok ? 'ok' : i === atual ? 'agora' : ''}"><span class="ini-guia-n" aria-hidden="true">${p.ok ? '✓' : i + 1}</span><div><b>${p.t}</b>${p.ok ? '' : `<small>${p.d}</small>`}${i === atual ? `<div class="ini-guia-a">${p.b}</div>` : ''}</div></li>`).join('')}</ol></section>`
}
function iaFez() {
  const el = $('[data-ini-ia-fez]'); if (!el) return
  const ps = PED?.pedidos || [], vivos = ps.filter(p => PED_VIVO.includes(p.estado)).length, feitos = ps.filter(p => p.estado === 'pronto' && p.fim > Date.now() - 864e5).length
  const rot = INI_ROT.map(r => ({ r, q: proximaRotina(r) })).filter(x => x.q).sort((a, b) => a.q - b.q)[0]
  const partes = [vivos && `está trabalhando em ${vivos} ${vivos === 1 ? 'pedido' : 'pedidos'} agora`, feitos && `preparou ${feitos} ${feitos === 1 ? 'post' : 'posts'} nas últimas 24 horas`, rot && `cria "${rot.r.titulo}" ${quandoRel(rot.q).toLowerCase()}`].filter(Boolean)
  el.hidden = !partes.length
  el.innerHTML = `<b>✦ Sua IA</b> ${esc(partes.join(', ').replace(/, ([^,]*)$/, ' e $1'))}. <button class="link" type="button" data-gv-abrir>Abrir</button>`
}
function desenharInicio() {
  const nome = (ST?.linkedin?.name || '').split(' ')[0], h = new Date().getHours()
  $('[data-ini-t]').textContent = `${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}${nome ? ', ' + nome : ''}.`
  const ag = FILA.filter(i => i.agendado && !i.published).sort((a, b) => a.agendado.localeCompare(b.agendado))
  const esp = FILA.filter(CONTA.pendente), pub = noArTodos()
  const semAprov = ag.filter(i => !i.approved).length
  $('[data-ini-s]').textContent = ag.length ? `O próximo post sai ${quandoRel(ag[0].agendado).toLowerCase()}. ${ag.length === 1 ? 'Só ele está na agenda.' : `Há ${ag.length} posts na agenda.`}` : esp.length ? 'Nada agendado ainda. Revise o que está esperando e escolha quando sai.' : 'Nada agendado ainda. Peça um post à sua IA em Criar.'
  const li = ST?.linkedin || {}
  // números que ajudam a decidir: a semana contra a meta, o que espera você, quando sai o próximo e o que já saiu
  const seg = new Date(); seg.setHours(0, 0, 0, 0); seg.setDate(seg.getDate() - ((seg.getDay() + 6) % 7)); const dom = new Date(seg); dom.setDate(seg.getDate() + 7)
  const naSemana = q => q && new Date(q) >= seg && new Date(q) < dom
  const meta = /todo dia/i.test(INI_FREQ) ? 5 : /1 vez/i.test(INI_FREQ) ? 1 : /2 a 3/i.test(INI_FREQ) ? 3 : 0
  // uma ação principal no topo: o que espera você; e o perfil incompleto, que deixa tudo mais genérico
  const faltaPf = INI_PF ? [['área', INI_PF.area], ['público', INI_PF.publico], ['objetivo', INI_PF.objetivo]].filter(x => !String(x[1] || '').trim()).map(x => x[0]) : []
  const guia = guiaInicio(faltaPf)
  $('[data-ini-resumo]').hidden = !!guia && !FILA.length   // números zerados não ajudam quem está começando
  $('[data-ini-cta]').innerHTML = (guia || '') + (esp.length ? `<div class="ini-cta glass"><span><b>${esp.length === 1 ? '1 post esperando você' : `${esp.length} posts esperando você`}</b><small>Leia a prévia e aprove. Nada vai ao ar sem isso.</small></span><button class="btn accent" type="button" data-view="fila">Revisar agora</button></div>` : '')
    + (faltaPf.length && !guia ? `<p class="ini-alerta">Seu perfil está incompleto: falta ${faltaPf.join(', ').replace(/, ([^,]*)$/, ' e $1')}. Sem isso, as sugestões e os textos ficam genéricos. <button class="link" type="button" data-triagem>Completar agora</button></p>` : '')
  // repostar: o lembrete criado em "No ar" (Fase 4.4)
  const repost = FILA.filter(i => i.published && RESULT[chaveIt(i)]?.repostar && RESULT[chaveIt(i)].repostar <= hoje0())
  $('[data-ini-cta]').innerHTML += repost.map(i => `<p class="ini-alerta">Hora de repostar "${esc(i.title)}": publicado há 3 meses. Reescreva o gancho e publique de novo. <button class="link" type="button" data-ini-noar>Ver em No ar</button></p>`).join('')
  if (numsVelhos() && pub.length) $('[data-ini-cta]').innerHTML += `<p class="ini-alerta">Números de hoje: abra as <a class="link" href="${LI_ANALISES}" target="_blank" rel="noopener">análises do LinkedIn ↗</a> e clique em Exportar. O Vynco importa sozinho.</p>`
  const co = doCareerOps(INI_RD), kitsOk = co.kits.filter(k => !k.vencido).length, coTxt = [kitsOk && `${kitsOk} ${kitsOk === 1 ? 'kit pronto para enviar' : 'kits prontos para enviar'}`, co.novas && `${co.novas} ${co.novas === 1 ? 'vaga nova' : 'vagas novas'}`].filter(Boolean).join(' e ')
  if (coTxt) $('[data-ini-cta]').innerHTML += `<p class="ini-alerta">Candidaturas: ${coTxt}. <button class="link" type="button" data-ini-co>Ver em Vagas</button></p>`
  // retrospectiva da semana (sexta a domingo, Fase 4.8): o que saiu, a sequência de semanas no ritmo e a próxima ideia
  const dia = new Date().getDay()
  if ([5, 6, 0].includes(dia) && store.get('retroVista', '') !== ymd(seg)) {
    const saiu = pub.filter(i => naSemana(i.published.quando)), fmts = {}; saiu.forEach(i => { const f = FMT_TXT[i.formato] || 'Outro'; fmts[f] = (fmts[f] || 0) + 1 })
    let seq = 0; for (let k = 0; k < 52; k++) { const a = new Date(seg); a.setDate(seg.getDate() - 7 * k); const b = new Date(a); b.setDate(a.getDate() + 7); if (pub.some(i => { const q = new Date(i.published.quando); return q >= a && q < b })) seq++; else if (k) break }
    const todos = Object.keys(FMT_TXT).map(k => FMT_TXT[k]), faltou = todos.filter(f => !fmts[f]).slice(0, 2)
    $('[data-ini-cta]').innerHTML += `<div class="ini-retro glass"><b>Sua semana</b><p>${saiu.length ? `${saiu.length === 1 ? 'Saiu 1 post' : `Saíram ${saiu.length} posts`}${meta ? ` de ${meta} da sua meta` : ''}${Object.keys(fmts).length ? ` (${Object.entries(fmts).map(([f, n]) => `${n} ${f.toLowerCase()}`).join(', ')})` : ''}.` : 'Nenhum post saiu nesta semana.'} ${seq > 1 ? `São ${seq} semanas seguidas no ritmo.` : seq === 1 ? 'Primeira semana da sequência.' : ''}${faltou.length ? ` Um formato que ficou de fora: ${faltou.join(' ou ').toLowerCase()}.` : ''}</p><span class="ini-retro-a"><button class="btn sm accent" type="button" data-ini-ideia>Pedir a ideia da próxima semana</button><button class="link soft" type="button" data-ini-retro-ok>Fechar até a próxima semana</button></span></div>`
  }
  // estilo "ferramenta precisa": quatro números dos últimos 30 dias, comparados com os 30 anteriores
  const d30 = Date.now() - 30 * 864e5, pubEm = (a, b) => pub.filter(i => { const q = +new Date(i.published.quando); return q >= a && q < b })
  const ult = pubEm(d30, Infinity), ant = pubEm(d30 - 30 * 864e5, d30), soma = (l, k) => l.reduce((t, i) => t + (RESULT[chaveIt(i)]?.[k] || 0), 0)
  const anot = (l, k = 'impressoes') => l.some(i => RESULT[chaveIt(i)]?.[k] != null)
  const [kc, nc] = !anot(ult, 'comentarios') && anot(ult, 'interacoes') ? ['interacoes', 'interações'] : ['comentarios', 'comentários']   // a planilha do LinkedIn só traz o total
  const var_ = (a, b) => !b ? '' : a === b ? '<i class="eq">=</i>' : `<i class="${a > b ? 'up' : 'dn'}">${a > b ? '+' : ''}${Math.round((a - b) / b * 100)}%</i>`
  const vagas = INI_RD?.rede?.vagas?.length || 0, cand = (INI_RD?.candidaturas || []).length
  const kpi = (rot, n, extra, attr) => `<button type="button" class="kpi" ${attr}><span>${rot}</span><b>${n}</b><small>${extra}</small></button>`
  $('[data-ini-resumo]').innerHTML =
    kpi('Alcance · 30 dias', anot(ult) ? milT(soma(ult, 'impressoes')) : '—', anot(ult) ? (var_(soma(ult, 'impressoes'), soma(ant, 'impressoes')) || 'impressões') : 'anote os números', 'data-ini-noar-ver')
    + kpi('Conversas · 30 dias', anot(ult, kc) ? soma(ult, kc) : '—', anot(ult, kc) ? (var_(soma(ult, kc), soma(ant, kc)) || nc) : 'anote os números', 'data-ini-noar-ver')
    + kpi('Posts no ar · 30 dias', ult.length, var_(ult.length, ant.length) || (meta ? `meta: ${meta} por semana` : 'publicados'), 'data-ini-noar-ver')
    + kpi('Oportunidades', vagas, cand ? `${cand} ${cand === 1 ? 'candidatura' : 'candidaturas'}` : vagas === 1 ? 'vaga para você' : 'vagas para você', 'data-view="vagas"')
  // o LinkedIn só aparece quando precisa de você
  const liAviso = !li.connected ? `<p class="ini-alerta bad">O LinkedIn não está conectado: nada vai ao ar. <button class="link" data-view="ajustes">Conectar em Ajustes</button></p>` : venceLogo(li) ? `<p class="ini-alerta">O acesso ao LinkedIn vence ${prazo(li.dias)}. Reconecte com um clique para não parar. <button class="link" data-view="ajustes">Reconectar</button></p>` : ''
  if (INI_AUTO) $('[data-ini-s]').textContent += ' Automático ligado.'
  const sb = ST?.standby, avisoLi = liAviso, avisoSb = ag.length && sb?.disponivel && !sb.ligado ? `<p class="ini-alerta">O Vynco só publica com o app aberto. Ligue o modo standby: ele abre com o Windows, fica na bandeja e não perde nenhum horário. <button class="btn sm accent" data-act="standby-ligar">Ligar</button></p>` : ''
  const aviso = avisoLi + avisoSb + (semAprov ? `<p class="ini-alerta">${semAprov === 1 ? '1 post agendado ainda não foi aprovado' : `${semAprov} posts agendados ainda não foram aprovados`} e não vai ao ar assim. <button class="link" data-view="fila">Aprovar em Revisar</button></p>` : '')
  $('[data-ini-hero]').hidden = true
  const hora = q => new Date(q).toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(/\./g, '')
  $('[data-ini-feed]').innerHTML = aviso + (ag.length ? `<div class="ini-tab">${ag.slice(0, 6).map(i => `<button type="button" class="ini-row" data-ini-abrir="${esc(chaveIt(i))}"><span class="q">${esc(hora(i.agendado))}</span><span class="t">${esc(i.title)}</span><span class="f">${esc(FMT_TXT[i.formato] || '')}</span><span class="ini-tag ${i.approved ? 'ok' : 'warn'}">${i.approved ? 'aprovado' : 'falta aprovar'}</span></button>`).join('')}</div>${ag.length > 6 ? `<button class="link soft ini-mais" type="button" data-view="calendario">E mais ${ag.length - 6} na agenda</button>` : ''}`
    : `<p class="ini-vazio">Nada agendado. ${esp.length ? 'Aprove o que está esperando e escolha o dia.' : 'Peça um post à sua IA ou ligue um modelo.'}</p>`)
  $('[data-ini-posts]').innerHTML = pub.length ? `<div class="ini-tab"><div class="ini-row cab" aria-hidden="true"><span class="q">Quando</span><span class="t">Post</span><span class="n">Alcance</span><span class="n">Coment.</span></div>${pub.slice(0, 5).map(i => { const r = RESULT[chaveIt(i)] || {}; return `<button type="button" class="ini-row" data-ini-noar-ver><span class="q">${i.published.quando ? esc(new Date(i.published.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')) : '—'}</span><span class="t">${esc(i.title)}</span><span class="n">${r.impressoes != null ? milT(r.impressoes) : '—'}</span><span class="n">${r.comentarios ?? '—'}</span></button>` }).join('')}</div>`
    : '<p class="ini-vazio">Os posts publicados aparecem aqui, com alcance e comentários.</p>'
  $('[data-ini-esperando]').innerHTML = `<header class="ed-box-h"><h3>Esperando você</h3><span class="tag">${esp.length}</span></header>${esp.length ? `<div class="ini-mini">${esp.slice(0, 4).map(i => `<button type="button" class="ini-mini-it" data-ini-abrir="${esc(chaveIt(i))}" title="${esc(i.title)}">${capa(i)}</button>`).join('')}</div><button class="btn sm accent" data-view="fila">Revisar agora</button>` : '<p class="fine">Nada para revisar. Quando a sua IA terminar um post, ele aparece aqui.</p>'}`
  const rots = INI_ROT.map(r => ({ r, q: proximaRotina(r) })).filter(x => x.q).sort((a, b) => a.q - b.q)
  $('[data-ini-rotinas]').innerHTML = `<header class="ed-box-h"><h3>A sua IA vai criar</h3><button class="link" type="button" data-view="rotinas">Criar</button></header>${rots.length ? `<ul class="ini-lista">${rots.slice(0, 4).map(x => `<li><b>${esc(x.r.titulo)}</b><small>${quandoRel(x.q)} · vai para Revisar</small></li>`).join('')}</ul>` : '<p class="fine">Nenhum modelo se repete sozinho. Em Criar, "Repetir" escolhe os dias e a hora.</p>'}<p class="fine">Criar usa a sua IA (e os créditos dela). Publicar o que já está aprovado e agendado não usa: só precisa do Vynco aberto.</p>`
  $('[data-ini-noar]').innerHTML = `<header class="ed-box-h"><h3>No ar</h3><button class="link" type="button" data-ini-noar-ver>Ver tudo</button></header>${pub.length ? `<ul class="ini-lista">${pub.slice(0, 3).map(i => `<li><b>${esc(i.title)}</b><small>${i.published.quando ? new Date(i.published.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) : ''}${i.published.link ? ` · <a class="link" href="${esc(urlOk(i.published.link))}" target="_blank" rel="noopener">ver no LinkedIn ↗</a>` : ''}</small></li>`).join('')}</ul>` : '<p class="fine">Nada publicado pelo Vynco ainda.</p>'}`
}
$('[data-scene=inicio]').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  if (b.dataset.iniAbrir) return abrirNaFila(b.dataset.iniAbrir)
  if (b.matches('[data-ini-co]')) { CO_IR = true; irAba('vagas', 'candidaturas'); return cena('vagas') }
  if (b.dataset.iniDia) { const d = b.dataset.iniDia, n = new Date(d + 'T12:00'); CAL = { ano: n.getFullYear(), mes: n.getMonth(), dia: d }; AG_ABA = 'mes'; voltarPara = null; return cena('calendario') }
  if (b.matches('[data-ini-noar-ver]')) { AG_ABA = 'noar'; voltarPara = null; return cena('calendario') }
  if (b.dataset.q === 'mais') { const art = b.closest('.ini-post'), k = art?.querySelector('[data-ini-abrir]')?.dataset.iniAbrir, i = k && itemDe(k); if (i) art.querySelector('.fp').outerHTML = cartaoFeed(i, { aberto: !b.textContent.includes('menos'), quandoTxt: quandoCurto(i.agendado) }) }
})
document.addEventListener('click', e => {
  if (!(e.target instanceof Element)) return
  if (e.target.closest('[data-ini-noar]')) { AG_ABA = 'noar'; return cena('calendario') }
  if (e.target.closest('[data-ini-retro-ok]')) { const s0 = new Date(); s0.setHours(0, 0, 0, 0); s0.setDate(s0.getDate() - ((s0.getDay() + 6) % 7)); store.set('retroVista', ymd(s0)); e.target.closest('.ini-retro')?.remove(); return }
  if (e.target.closest('[data-ini-ideia]')) { const t = $('[data-pd-texto]'); if (!t) return; t.value = 'Uma ideia de post para a próxima semana, a partir do que funcionou melhor nos meus posts e do formato que ficou de fora.'; t.focus(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
})
// modo entrevista (Fase 4.3): 3 perguntas sobre a semana; as respostas viram um pedido para a sua IA (você confere o plano antes)
document.addEventListener('click', e => {
  if (!(e.target instanceof Element)) return
  if (e.target.closest('[data-ent-abrir]')) { const d = $('#entrevista'); d.showModal(); d.querySelector('[data-ent="0"]').focus(); return }
  if (!e.target.closest('[data-ent-ok]')) return
  const r = $$('#entrevista [data-ent]').map(t => t.value.trim())
  if (r.filter(x => x.length > 5).length < 1) return pill('Responda pelo menos uma pergunta', '', 'var(--amber)')
  const P = ['O que fiz ou aprendi', 'Problema e como resolvi', 'O que vale saber'], resp = r.map((x, i) => x ? `${P[i]}: ${x}` : '').filter(Boolean).join(' | ')
  const texto = `Um post de texto a partir da minha entrevista da semana. Use só o que eu contei, no meu tom; não invente números, nomes, clientes nem resultados. ${resp}`.slice(0, 1500)
  $('#entrevista').close(); $$('#entrevista [data-ent]').forEach(t => { t.value = '' })
  enviarPedido(texto)
})
