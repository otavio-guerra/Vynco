'use strict'
// Vynco (painel local): conexões (LinkedIn e o agente de IA), sincronização, fila de posts, aprovação e publicação.
// Sem dependências. Escuta só em 127.0.0.1; toda ação exige o token desta sessão (contra sites tentando agir pelo navegador).
// Uso: node app/server.js   → http://127.0.0.1:4800
const fs = require('fs')
const path = require('path')
const http = require('http')
const crypto = require('crypto')
const { spawn, execFile } = require('child_process')
const C = require('../engine/config.js')
const J = require('../engine/json.js')
const AG = require('../engine/agentes.js')
const S = require('../engine/segredos.js')
const CELULAR = require('../engine/telegram.js')
const CONTAS = require('../engine/linkedin/contas.js')
const PUB_LI = require('../engine/linkedin/publicar.js')
const BIBLIOTECA = require('../engine/midia.js')
const POSTS = require('../engine/posts.js')
const IMAGEM = require('../engine/imagem/index.js')
const PERFIS = require('../engine/perfis.js')
const REDE = require('../engine/rede.js')
const MODELOS = require('../engine/modelos.js')
const APROV = require('../engine/aprovacao.js')
const LIMITES = require('../engine/limites.js')
const NUMEROS = require('../engine/numeros.js')
const AUTO = require('../engine/automatico.js')
const ATUALIZA = require('../engine/atualizacao.js')
const INTERAGE = require('../engine/interacao.js')
const PEDIDOS = require('../engine/pedidos.js')
// o perfil em uso é o da conta do LinkedIn em uso (ou o "principal", sem conta)
const perfilAtivo = () => PERFIS.definirAtivo(CONTAS.ativaId() || 'principal')

const ROOT = C.ROOT, PUB = path.join(__dirname, 'public')
const TOKEN = crypto.randomBytes(24).toString('hex')
// PORT=0 pede uma porta livre; sem PORT, a do config (4800). Na versão desktop (VYNCO_PORTA_LIVRE), se a 4800 estiver ocupada, usa outra.
const PORT = process.env.PORT != null && process.env.PORT !== '' ? +process.env.PORT : C.cfg.app.port
const porta = () => server.address().port
const IS_WIN = process.platform === 'win32'
const PONTE = (C.cfg.linkedin && C.cfg.linkedin.ponte) || 'https://vynco-otavio-guerra.vercel.app'

// ---------------------------------------------------------------- utilidades
const run = (cmd, args, o = {}) => new Promise(ok => execFile(cmd, args, { cwd: ROOT, timeout: o.timeout || 30000, windowsHide: true, maxBuffer: 4e6 }, (err, stdout, stderr) => ok({ code: err ? (err.code ?? 1) : 0, out: String(stdout || ''), err: String(stderr || '') })))
const readJSON = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return d } }
const readJSONText = t => { try { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)) } catch { return null } }
const exists = p => { try { return !!p && fs.existsSync(p) } catch { return false } }
// CSP do painel: só os arquivos do próprio Vynco rodam; fotos de perfil do LinkedIn; nada de iframe de outros sites
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://media.licdn.com; media-src 'self' blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
const send = (res, code, body, type = 'application/json; charset=utf-8', extra = {}) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin', ...extra }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)) }
const body = req => new Promise(ok => { let s = ''; req.on('data', c => { s += c; if (s.length > 1e5) req.destroy() }); req.on('end', () => { try { ok(JSON.parse(s || '{}')) } catch { ok({}) } }) })
const publicados = () => readJSON(C.PUBLICADOS, [])
const agenteId = () => (C.load().agente || {}).id || null
// IA reserva: quando a principal falha (limite, créditos, login), a mesma tarefa roda uma vez com ela
const reservaId = () => { const r = (C.load().agenteReserva || {}).id || null; return r && r !== agenteId() && AG.AGENTES[r] ? r : null }
// o Google desligou o Gemini CLI grátis em junho de 2026: quem tinha o Gemini de reserva passa para o Antigravity (só falta entrar)
{ const c = C.load(); if ((c.agenteReserva || {}).id === 'gemini' && AG.AGENTES.antigravity) C.save({ agenteReserva: { id: 'antigravity', sincronizado: null, antes: 'gemini' } }) }
// a IA principal e a reserva voltam a ter regras, skills e trava depois de instalar ou atualizar o Vynco
setTimeout(() => { const c = C.load(); for (const [id, x] of [[agenteId(), c.agente], [reservaId(), c.agenteReserva]]) if (id && x && x.sincronizado) try { AG.restaurar(id, desigmaStatus(), !!x.desigma) } catch (e) { console.error('restaurar ' + id + ': ' + e.message) } })
// carrosséis que ficaram sem PNG/PDF (a IA não conseguiu abrir o Edge): exporta um por vez, ao abrir
setTimeout(async () => { for (const i of queue().filter(i => i.kind === 'noticias' && !i.published)) await PEDIDOS.exportarCarrossel(i.id).then(r => r && console.log(`carrossel ${i.id}: ${r}`)) }, 5000)
async function perguntarComReserva(id, texto, opts) {
  try { return await AG.perguntar(id, texto, opts) } catch (e) {
    const r = reservaId(); if (!r || r === id) throw e
    avisar({ ok: true, titulo: 'A sua IA reserva assumiu', texto: `O ${AG.AGENTES[id].nome} não respondeu (${e.message.slice(0, 120)}). O ${AG.AGENTES[r].nome} fez no lugar.` })
    return AG.perguntar(r, texto, opts)
  }
}

// ---------------------------------------------------------------- LinkedIn
// a conta ativa vem nos campos de sempre (connected, name...); todas as contas vão em "contas", sem token
function linkedinStatus() {
  const k = S.get('linkedin.app'), lista = CONTAS.lista(), a = lista.find(c => c.ativa)
  return { proprio: !!(k && k.client_id && k.client_secret), connected: !!(a && a.valida), name: a && a.nome, foto: a && a.foto, expiresAt: a && a.expiresAt, dias: a ? a.dias : null, via: a && a.via, contas: lista, redirectUri: C.cfg.linkedin.redirectUri, aguardando: !!(LI && LI.expira > Date.now()) }
}
// login em andamento pela ponte do Vynco (o state confere que o token que volta é deste pedido)
let LI = null
let ponteCache = { t: 0, ok: false }
async function ponteOk() { if (Date.now() - ponteCache.t < 60000) return ponteCache.ok; try { const r = await fetch(PONTE + '/api/linkedin/ping', { signal: AbortSignal.timeout(6000) }); const j = await r.json(); ponteCache = { t: Date.now(), ok: !!j.pronto }; return ponteCache.ok } catch { ponteCache = { t: Date.now(), ok: false }; return false } }
async function salvarToken(access_token, expires_in, via) {
  // confere o token com o próprio LinkedIn (nome e id vêm de lá, não do navegador)
  const me = await fetch('https://api.linkedin.com/v2/userinfo', { headers: { Authorization: `Bearer ${access_token}` } }).then(r => r.ok ? r.json() : null).catch(() => null)
  if (!me || !me.sub) throw new Error('O LinkedIn não confirmou o acesso. Tente de novo.')
  CONTAS.salvar({ access_token, expires_at: Date.now() + (+expires_in || 5184000) * 1000, author: `urn:li:person:${me.sub}`, nome: me.name, foto: me.picture || null, via })
  perfilAtivo()
  return me.name
}
const PAGINA_VOLTA = () => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Vynco · LinkedIn</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0C1220;color:#e9edf6;font:16px/1.5 'Segoe UI',system-ui,sans-serif;text-align:center;padding:24px">
<main><div id="i" style="width:56px;height:56px;margin:0 auto 18px;border-radius:50%;border:3px solid #2a3550;border-top-color:#8C85FF;animation:g 1s linear infinite"></div>
<h1 id="t" style="font-weight:600;margin:0 0 6px;font-size:26px">Conectando ao Vynco…</h1><p id="s" style="color:#aab0c8;margin:0">Só um instante.</p></main>
<style>@keyframes g{to{transform:rotate(360deg)}}</style>
<script>
const h = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', location.pathname)
const fim = (ok, t, s) => { const i = document.getElementById('i'); i.style.animation = 'none'; i.style.border = '0'; i.style.background = ok ? '#7FFFD4' : '#ff5f6d'; document.getElementById('t').textContent = t; document.getElementById('s').textContent = s }
if (h.get('error')) fim(false, 'Não deu certo', h.get('error') + ' Volte ao Vynco e tente de novo.')
else fetch('/api/linkedin/salvar', { method: 'POST', headers: { 'X-Engine-Token': '${TOKEN}', 'Content-Type': 'application/json' }, body: JSON.stringify({ state: h.get('state'), access_token: h.get('access_token'), expires_in: h.get('expires_in') }) })
  .then(r => r.json().then(j => r.ok ? fim(true, 'Pronto, ' + (j.nome || '') + '.', 'Pode fechar esta aba e voltar ao Vynco.') : fim(false, 'Não deu certo', j.erro || 'Tente de novo.')))
  .catch(() => fim(false, 'O Vynco não respondeu', 'Abra o Vynco e tente de novo.'))
</script></body></html>`

// ---------------------------------------------------------------- Desigma (achado sozinho; ajustável em Ajustes)
const DESIGMA_GUESS = () => {
  const roots = [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'desigma'), process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'desigma'), 'E:\\Programas\\desigma', 'C:\\Programas\\desigma', 'D:\\Programas\\desigma'].filter(Boolean)
  const n = x => IS_WIN ? x + '.exe' : x
  for (const r of roots) if (exists(path.join(r, n('desigma')))) return { exe: path.join(r, n('desigma')), mcpExe: exists(path.join(r, n('desigma-mcp'))) ? path.join(r, n('desigma-mcp')) : '' }
  return { exe: '', mcpExe: '' }
}
function desigmaStatus() {
  const cfg = C.load().desigma, g = cfg.exe && cfg.mcpExe ? {} : DESIGMA_GUESS()
  const exe = cfg.exe || g.exe, mcpExe = cfg.mcpExe || g.mcpExe, workspace = cfg.workspace || C.WS
  return { exe, mcpExe, exeOk: exists(exe), mcpOk: exists(mcpExe), workspace, project: cfg.project, workspaceOk: exists(workspace), projectOk: exists(cfg.project), registered: !!(C.load().agente || {}).desigma, guessed: !cfg.exe && !!g.exe, download: 'https://github.com/deepfounder-ai/desigma/releases' }
}

// ---------------------------------------------------------------- fila de posts (lida do workspace)
const MIDIA = /\.(png|gif|jpe?g|mp4|pdf)$/i
const formato = f => /\.pdf$/i.test(f || '') ? 'carrossel' : /\.gif$/i.test(f || '') ? 'gif' : /\.mp4$/i.test(f || '') ? 'video' : 'imagem'
function queue() {
  const pub = publicados(), base = f => path.basename(f || '').replace(MIDIA, '')
  const pubBy = Object.fromEntries(pub.map(p => [base(p.imagem), p]))
  const items = []
  const add = (kind, id, title, file, cover, legenda, okFile, extra = {}, arquivos = null) => {
    // o que a aprovação assina: a legenda e os arquivos que vão ao ar (um arquivo, ou as mídias da pasta)
    const lista = arquivos || (file && file !== legenda && exists(file) && fs.statSync(file).isFile() ? [file] : [])
    const it = { kind, id, title, formato: formato(file), file: file && path.relative(C.WS, file), cover: cover && path.relative(C.WS, cover), hasFile: exists(file), approved: !!okFile && exists(okFile) && APROV.valida(okFile, kind, id, legenda, lista), published: pubBy[base(file)] || null, caption: exists(legenda) ? fs.readFileSync(legenda, 'utf8') : '', ...extra }
    // aprovação que não vale mais: de antes da assinatura ('antiga') ou o post mudou depois de aprovado ('mudou')
    if (!it.approved && !it.published && okFile && exists(okFile)) { let t = ''; try { t = fs.readFileSync(okFile, 'utf8').trim() } catch { } it.aprovacaoAviso = t.startsWith('{') ? 'mudou' : 'antiga' }
    Object.defineProperties(it, { _ok: { value: okFile }, _legenda: { value: legenda }, _arquivos: { value: lista } })
    items.push(it)
  }
  // o GIF vai ao ar quando existe; o PNG fica de reserva
  const preferirGif = (dir, nome) => { const g = path.join(dir, 'gif', nome + '.gif'); return exists(g) ? g : path.join(dir, 'png', nome + '.png') }
  // Daily UI
  const du = C.ws('dailyui')
  for (const f of ls(path.join(du, 'legendas')).filter(f => /^\d{3}\.txt$/.test(f))) {
    const nn = f.slice(0, 3), png = ls(path.join(du, 'png')).find(x => x.startsWith(nn + '-'))
    const file = png && preferirGif(du, png.replace(/\.png$/, ''))
    add('dailyui', nn, `Daily UI ${nn}`, file, png && path.join(du, 'png', png), path.join(du, 'legendas', f), path.join(du, 'aprovados', nn + '.ok'))
  }
  // carrosséis de notícias
  const nt = C.ws('noticias')
  for (const f of ls(path.join(nt, 'legendas')).filter(f => f.endsWith('.txt'))) {
    const id = f.replace('.txt', '')
    const tit = /^\d{4}-\d\d-\d\d-[a-z]$/.test(id) ? `Carrossel ${id.slice(-1).toUpperCase()} · ${id.slice(0, 10)}` : primeiraLinha(path.join(nt, 'legendas', f)) || id
    add('noticias', id, tit, path.join(nt, 'pdf', id + '.pdf'), path.join(nt, 'png', id, '01.png'), path.join(nt, 'legendas', f), path.join(nt, 'aprovados', id + '.ok'), { paginas: ls(path.join(nt, 'png', id)).filter(x => x.endsWith('.png')).length })
  }
  // série própria (também precisa da sua aprovação)
  const se = C.ws('series')
  for (const f of ls(path.join(se, 'legendas')).filter(f => /^\d\d-.*\.txt$/.test(f))) {
    const id = f.replace('.txt', '')
    add('series', id, `Série ${id.slice(0, 2)}`, preferirGif(se, id), path.join(se, 'png', id + '.png'), path.join(se, 'legendas', f), path.join(se, 'aprovados', id + '.ok'))
  }
  // avulsos (workspace/avulsos), em qualquer formato que a API aceita:
  //   nome.png|gif|jpg|mp4|pdf + nome.txt   → um arquivo         nome.txt sozinho  → só texto
  //   pasta/ com imagens + legenda.txt      → várias imagens     pasta/ com link.json + legenda.txt → artigo
  const av = C.ws('avulsos'), noAv = ls(av)
  const okAv = id => path.join(av, 'aprovados', id + '.ok')
  for (const f of noAv.filter(f => MIDIA.test(f))) {
    const id = f.replace(MIDIA, ''), file = path.join(av, f)
    add('avulsos', id, id, file, /\.(png|gif|jpe?g)$/i.test(f) ? file : null, path.join(av, id + '.txt'), okAv(id))
  }
  const comMidia = new Set(noAv.filter(f => MIDIA.test(f)).map(f => f.replace(MIDIA, '')))
  for (const f of noAv.filter(f => f.endsWith('.txt') && !f.endsWith('.alt.txt') && !comMidia.has(f.slice(0, -4)))) {
    const id = f.slice(0, -4), file = path.join(av, f)
    add('avulsos', id, id, file, null, file, okAv(id), { formato: 'texto' })
  }
  // pastas (também os posts do editor): post.json diz o título e se ainda é rascunho
  for (const d of noAv.filter(d => d !== 'aprovados' && fs.statSync(path.join(av, d)).isDirectory())) {
    const dir = path.join(av, d)
    let p; try { p = PUB_LI.montar(dir) } catch { continue }   // pasta sem legenda.txt: ainda não é um post
    const meta = readJSON(path.join(dir, 'post.json'), {})
    const capa = p.arquivos.find(f => /\.(png|gif|jpe?g)$/i.test(f)) || null
    add('avulsos', d, meta.titulo || d, dir, capa, path.join(dir, 'legenda.txt'), okAv(d), { formato: p.formato, pasta: true, rascunho: !!meta.rascunho, editor: !!meta.criado, arquivos: p.arquivos.map(f => path.relative(C.WS, f)), artigo: p.artigo || undefined }, [...p.arquivos, ...(exists(path.join(dir, 'link.json')) ? [path.join(dir, 'link.json')] : [])])
  }
  const ag = agenda()
  for (const it of items) { it.caracteres = it.caption.trim().length; it.agendado = (!it.published && ag[`${it.kind}:${it.id}`]) || null }
  return items.sort((a, b) => (a.published ? 1 : 0) - (b.published ? 1 : 0) || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))
}
const primeiraLinha = f => { try { return (fs.readFileSync(f, 'utf8').split(/\r?\n/).find(l => l.trim()) || '').trim().slice(0, 70) } catch { return '' } }
function ls(d) { try { return fs.readdirSync(d).sort() } catch { return [] } }
const findItem = (kind, id) => queue().find(i => i.kind === kind && i.id === id)
const legendaDe = it => it.kind !== 'avulsos' ? C.ws(it.kind, 'legendas', it.id + '.txt') : it.pasta ? C.ws('avulsos', it.id, 'legenda.txt') : C.ws('avulsos', it.id + '.txt')

// ---------------------------------------------------------------- publicar (pelo botão ou pela agenda; sempre só o que você aprovou)
async function publicarItem(it) {
  if (!it || !it.hasFile) return [400, { erro: 'Arquivo do post não encontrado: exporte antes.' }]
  if (!it.approved) return [400, { erro: 'Aprove o post antes de publicar.' }]
  if (!APROV.valida(it._ok, it.kind, it.id, it._legenda, it._arquivos, { completa: true })) return [409, { erro: 'O post mudou depois da aprovação. Olhe a prévia de novo e aprove outra vez.' }]
  if (it.published) return [409, { erro: 'Esse post já foi publicado.' }]
  // a fila mostra tudo como inédito quando o registro não abre: aqui não pode passar
  try { PUB_LI.historico() } catch (e) { return [503, { erro: `${e.message} Não publiquei, para não repetir um post.` }] }
  if (PEDIDOS.mexendo(it.kind, it.id)) return [400, { erro: 'A sua IA ainda está mudando este post.' }]
  if (!linkedinStatus().connected) return [400, { erro: 'Conecte o LinkedIn antes.' }]
  if (it.caracteres > PUB_LI.LIMITE) return [400, { erro: `O texto tem ${it.caracteres} caracteres; o LinkedIn aceita até ${PUB_LI.LIMITE}.` }]
  if (it.rascunho) return [400, { erro: 'Este post ainda é rascunho: envie para aprovação antes.' }]
  const alvo = it.formato === 'texto' && !it.pasta ? '-' : path.join(C.WS, it.file)
  const r = await run(process.execPath, [path.join(ROOT, 'engine', 'linkedin', 'postar.js'), alvo, legendaDe(it), '--confirmo'], { timeout: 600000 })
  const j = readJSONText(r.out)
  return [r.code === 0 && j && j.ok ? 200 : 500, r.code === 0 && j ? j : { erro: (r.err || r.out).slice(0, 400) }]
}

// ---------------------------------------------------------------- agenda: { "kind:id": "2026-11-10T12:00:00.000Z" }
// O Vynco publica no horário só o que já está aprovado e só enquanto o app estiver aberto (se estiver fechado, publica ao abrir).
const AGENDA = () => C.ws('agenda.json')
const agenda = () => readJSON(AGENDA(), {})   // para mostrar; quem grava ou publica usa agendaCerta, que para se o arquivo estiver quebrado
const agendaCerta = () => J.lerCerto(AGENDA(), {})
const AVISOS = []   // o que a agenda e as rotinas fizeram ou não conseguiram fazer (aparece no app e no post)
let AVISO_N = 0
const avisar = a => { AVISOS.unshift({ n: ++AVISO_N, quando: new Date().toISOString(), ...a }); AVISOS.splice(20); if (!process.env.ENGINE_DEMO) CELULAR.avisar(a).catch(e => console.error('Vynco (celular):', e.message)) }
function agendar(kind, id, quando) {
  const a = agendaCerta(), k = `${kind}:${id}`
  if (quando) { const d = new Date(quando); if (isNaN(d)) throw new Error('data inválida'); a[k] = d.toISOString() } else delete a[k]
  J.gravar(AGENDA(), a)
  return a
}
let publicandoAgenda = false, agendaParada = null
async function rodarAgenda() {
  if (publicandoAgenda) return
  let a; const agora = Date.now()
  // agenda ou registro que não abre: espera com tudo na agenda e avisa uma vez
  try { a = agendaCerta(); PUB_LI.historico(); agendaParada = null } catch (e) {
    if (agendaParada !== e.message) avisar({ ok: false, titulo: 'A agenda parou', texto: `${e.message} Nada sai no horário até isso ser resolvido, para não repetir posts.` })
    agendaParada = e.message; return
  }
  const vencidos = Object.entries(a).filter(([, q]) => new Date(q).getTime() <= agora)
  if (!vencidos.length) return
  publicandoAgenda = true
  try {
    for (const [k] of vencidos) {
      const [kind, ...resto] = k.split(':'), id = resto.join(':'), it = findItem(kind, id)
      if (!it || it.published) { agendar(kind, id, null); continue }
      if (!it.approved || it.rascunho) { avisar({ ok: false, titulo: it.title, chave: k, texto: 'Chegou o horário, mas o post não estava aprovado, então não foi publicado. Aprove e escolha outro horário.' }); agendar(kind, id, null); continue }
      const [code, r] = await publicarItem(it)
      if (code === 200) { agendar(kind, id, null); avisar({ ok: true, titulo: it.title, chave: k, texto: `Publicado no horário agendado.${r.semRegistro ? ` Mas não consegui anotar no registro: não publique este de novo. (${r.semRegistro})` : ''}`, link: r.link }) }
      else if (code === 409) agendar(kind, id, null)
      else { agendar(kind, id, null); avisar({ ok: false, titulo: it.title, chave: k, texto: `Não consegui publicar no horário: ${r.erro || 'erro'}. Ele saiu da agenda: confira e agende de novo.` }) }
    }
  } finally { publicandoAgenda = false }
}

// ---------------------------------------------------------------- rotinas: os modelos de post, rodados pela IA escolhida
// agenda das rotinas no config: rotinas: { [id]: { ativo, dias: [1..5] (0 = domingo), hora: "08:00", ultima: "AAAA-MM-DD" } }
const hojeLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
function rodarRotinasDoDia() {
  if (!agenteId()) return
  const cfg = C.load().rotinas || {}, agora = new Date(), hhmm = agora.toTimeString().slice(0, 5)
  for (const [rid, r] of Object.entries(cfg)) {
    if (!r || !r.ativo || !(r.dias || []).includes(agora.getDay()) || hhmm < (r.hora || '08:00') || r.ultima === hojeLocal()) continue
    if (!MODELOS.MODELOS.some(m => m.id === rid)) continue
    let agente = null
    if (r.auto && autoCfg().ativo) {
      const slot = (autoCfg().slots || []).find(x => x.modelo === rid && x.dia === agora.getDay())
      const res = reservaId(), ses = sessaoPrincipal()
      if (slot && slot.ia === 'reserva' && res) agente = res
      else if (ses != null && ses >= 90) {   // a sessão da principal está no fim: a reserva assume, ou espera 1 hora
        if (res) agente = res
        else if (!r.adiado || Date.now() - r.adiado < 36e5) { if (!r.adiado) C.save({ rotinas: { [rid]: { adiado: Date.now() } } }); continue }
      }
    }
    C.save({ rotinas: { [rid]: { ultima: hojeLocal(), adiado: null } } })
    try { startRun(rid, { agente, auto: !!r.auto }) } catch (e) { avisar({ ok: false, titulo: (MODELOS.MODELOS.find(m => m.id === rid) || {}).titulo || rid, texto: `A repetição não rodou: ${e.message}` }) }
  }
}
// tudo o que foi ao ar: os da fila e os que só estão no registro (a peça foi apagada ou está em outra pasta)
const semPeca = fila => { const tem = new Set(fila.map(i => i.published && i.published.post)); return publicados().filter(p => p.post && !tem.has(p.post)).map(p => { const id = path.basename(String(p.imagem || p.post)).replace(MIDIA, ''); return { kind: 'publicado', id: String(p.post).split(':').pop(), title: (id.replace(/^[\d-]+(?=\D)/, '').length > 2 ? id.replace(/^[\d-]+(?=\D)/, '') : `Carrossel ${id}`).replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()), formato: formato(p.imagem), caption: '', published: p } }) }
const noArDoVynco = () => { const f = queue().filter(i => i.published); return [...f, ...semPeca(f)].map(i => ({ chave: `${i.kind}:${i.id}`, post: i.published.post })) }
setInterval(() => { rodarAgenda().catch(() => {}); try { rodarRotinasDoDia() } catch {} try { NUMEROS.varrer(noArDoVynco) } catch {} try { PEDIDOS.rodarRepeticoes() } catch {} }, 60000).unref()

const RUNS = []
function startRun(rid, { agente = null, reservaDe = null, auto = false, antes = null } = {}) {
  const ag = agente || agenteId(); if (!ag) throw new Error('Escolha um agente de IA antes (Ajustes).')
  const r = MODELOS.MODELOS.find(m => m.id === rid); if (!r) throw new Error('modelo desconhecido')
  if (RUNS.some(x => x.id === rid && x.status === 'rodando')) throw new Error('essa rotina já está rodando')
  const logDir = C.ws('logs'); fs.mkdirSync(logDir, { recursive: true })
  const log = path.join(logDir, `${rid}-${new Date().toISOString().replace(/[:.]/g, '-')}.log`)
  const fotoAntes = antes || new Set(queue().map(i => `${i.kind}:${i.id}`))
  const p = AG.rotina(ag, rid)
  const item = { id: rid, titulo: r.titulo, agente: AG.AGENTES[ag].nome, reserva: !!reservaDe, status: 'rodando', inicio: Date.now(), log: path.relative(C.WS, log) }
  const out = fs.createWriteStream(log)
  p.stdout.pipe(out); p.stderr.pipe(out)
  p.on('error', e => { out.write('\n' + e.message); item.status = 'falhou' })
  p.on('close', code => {
    item.status = code === 0 ? 'concluída' : 'falhou'; item.fim = Date.now()
    if (item.status === 'concluída' && auto && autoCfg().ativo) { try { autoAprovar(rid, fotoAntes) } catch (e) { avisar({ ok: false, titulo: r.titulo, texto: `O modo automático não conseguiu aprovar: ${e.message}` }) } }
    // falhou com a principal: tenta uma vez com a reserva (o post vai para Revisar como sempre)
    const res = !reservaDe && item.status === 'falhou' ? reservaId() : null
    if (res && res !== ag) {
      item.status = 'passou para a reserva'
      try { startRun(rid, { agente: res, reservaDe: ag, auto, antes: fotoAntes }); avisar({ ok: true, titulo: r.titulo, texto: `O ${AG.AGENTES[ag].nome} não conseguiu criar (limite, créditos ou login). A sua IA reserva, o ${AG.AGENTES[res].nome}, está criando no lugar.` }) }
      catch (e) { item.status = 'falhou'; avisar({ ok: false, titulo: r.titulo, texto: `Nem a IA principal nem a reserva conseguiram: ${e.message}` }) }
    }
  })
  RUNS.unshift(item)
  return item
}

// ---------------------------------------------------------------- modo automático
const autoCfg = () => C.load().automatico || {}
let ULTIMO_LIM = null, JANELA = null   // JANELA: a página avisa se a barra própria da janela subiu   // o último uso lido das IAs (para decidir sem esperar a rede)
async function lerLimites() {
  const pr = agenteId(), rs = reservaId()
  const um = async id => id ? { id, ...(await LIMITES.limites(id).catch(() => ({ medidor: false }))) } : null
  ULTIMO_LIM = { principal: await um(pr), reserva: await um(rs), quando: Date.now() }
  return ULTIMO_LIM
}
const sessaoPrincipal = () => { const p = ULTIMO_LIM && ULTIMO_LIM.principal; return p && p.medidor ? (p.janelas.find(j => /sess/i.test(j.rotulo)) || {}).pct : null }
async function planoAuto(extra = {}) {
  const cfg = { ...autoCfg(), ...extra }
  return AUTO.montar({ perfil: PERFIS.carregar(perfilAtivo()), modelos: MODELOS.MODELOS, lim: await lerLimites(), reserva: reservaId(), cfg })
}
function aplicarPlano(plano, extra = {}) {
  const atual = C.load().rotinas || {}, novo = {}
  for (const [id, r] of Object.entries(atual)) if (r && r.auto) novo[id] = { ativo: false, auto: false }   // tira o plano anterior
  for (const sl of plano.slots) { const n = novo[sl.modelo] && novo[sl.modelo].auto ? novo[sl.modelo] : (novo[sl.modelo] = { ativo: true, auto: true, dias: [], hora: sl.criar }); n.dias.push(sl.dia) }
  C.save({ rotinas: novo, automatico: { ...extra, ativo: true, slots: plano.slots, nivel: plano.nivel, motivo: plano.motivo, atualizado: new Date().toISOString() } })
}
function desligarAuto() {
  const novo = {}; for (const [id, r] of Object.entries(C.load().rotinas || {})) if (r && r.auto) novo[id] = { ativo: false, auto: false }
  C.save({ rotinas: novo, automatico: { ativo: false } })
}
// depois que uma rotina do plano termina: confere e aprova o que ela criou, e agenda com janela para vetar
function autoAprovar(rid, antes) {
  const perfil = PERFIS.carregar(perfilAtivo()), cfg = autoCfg(), veto = cfg.veto == null ? 2 : cfg.veto
  const novos = queue().filter(i => !antes.has(`${i.kind}:${i.id}`) && !i.published && !i.approved)
  const ocupados = queue().filter(i => i.agendado).map(i => i.agendado)
  for (const it of novos) {
    const porque = AUTO.conferir(it, perfil)
    if (porque) { avisar({ ok: false, titulo: it.title, chave: `${it.kind}:${it.id}`, texto: `O modo automático não aprovou: ${porque}. Ele está em Revisar esperando você.` }); continue }
    APROV.aprovar(it._ok, it.kind, it.id, it._legenda, it._arquivos)
    const slot = (cfg.slots || []).find(x => x.modelo === rid && x.dia === new Date().getDay()) || (cfg.slots || []).find(x => x.modelo === rid)
    const q = AUTO.horario(slot ? slot.publicar : '12:00', { veto, ocupados })
    agendar(it.kind, it.id, q.toISOString()); ocupados.push(q.toISOString())
    avisar({ ok: true, titulo: it.title, chave: `${it.kind}:${it.id}`, texto: `Criado, conferido e aprovado pelo modo automático. Sai ${q.toLocaleString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Para vetar, abra o post e tire da agenda.` })
  }
}
// repetição com `auto`: confere, aprova e agenda para hoje; devolve o horário ou lança o motivo
function aprovarRepeticao(kind, id, { formato: pedido, hora }) {
  const it = findItem(kind, id)
  const porque = !it ? 'não achei o post' : pedido !== 'texto' && it.formato === 'texto' ? 'a peça não foi gerada, só o texto' : AUTO.conferir(it, PERFIS.carregar(perfilAtivo()))
  if (porque) throw new Error(porque)
  const q = AUTO.horarioHoje(hora, Object.entries(agenda()).filter(([k]) => k !== `${kind}:${id}`).map(([, v]) => v)).toISOString()
  APROV.aprovar(it._ok, it.kind, it.id, it._legenda, it._arquivos)
  agendar(kind, id, q)
  return q
}
// vagas da área de tempos em tempos (a cada 3 dias), para a tela nunca ficar vazia; só com folga de uso
let VAGAS_TENTOU = 0
function vagasAutomaticas() {
  if (Date.now() - VAGAS_TENTOU < 6 * 36e5) return
  const ag = agenteId(); if (!ag) return
  const pid = perfilAtivo(), p = PERFIS.carregar(pid); if (!p.area) return
  const r = REDE.carregar(pid), est = REDE.estado()
  if (est && est.estado === 'rodando') return
  if (r.quando && Date.now() - Date.parse(r.quando) < 3 * 864e5) return
  const ses = sessaoPrincipal(), res = reservaId(), usar = ses != null && ses >= 70 ? res : ag
  if (!usar) return
  VAGAS_TENTOU = Date.now()
  try { REDE.buscar(pid, usar, perguntarComReserva, { tipo: 'vagas', ...(r.prefs || {}), auto: true }) } catch { }
}
// o plano acompanha o uso: refeito uma vez por dia, depois das 6h
setInterval(() => {
  lerLimites().catch(() => {})
  try { vagasAutomaticas() } catch { }
  const c = autoCfg(); if (!c.ativo || new Date().getHours() < 6 || (c.atualizado && c.atualizado.slice(0, 10) === new Date().toISOString().slice(0, 10))) return
  planoAuto().then(p => aplicarPlano(p, { dailyUi: c.dailyUi, veto: c.veto })).catch(() => {})
}, 180000).unref()
setTimeout(() => lerLimites().catch(() => {}), 5000).unref()
// procura versão nova ao abrir e a cada 6 horas (sem internet, só tenta de novo depois)
if (!process.env.ENGINE_DEMO) { setTimeout(() => ATUALIZA.procurar().catch(() => {}), 30000).unref(); setInterval(() => ATUALIZA.procurar().catch(() => {}), 6 * 3600 * 1000).unref() }

// ---------------------------------------------------------------- standby: o Vynco abre com o Windows, escondido na bandeja,
// para publicar no horário mesmo que a pessoa esqueça de abrir. Só na versão desktop (o Tauri passa VYNCO_EXE).
const RUN_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
const { execFileSync } = require('child_process')
function standbyStatus() {
  const exe = process.env.VYNCO_EXE
  if (!exe || process.platform !== 'win32') return { disponivel: false, ligado: false }
  try { const out = execFileSync('reg', ['query', RUN_KEY, '/v', 'Vynco'], { windowsHide: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); return { disponivel: true, ligado: /--standby/.test(out) } } catch { return { disponivel: true, ligado: false } }
}
function standbyLigar(ligar) {
  const exe = process.env.VYNCO_EXE
  if (!exe || process.platform !== 'win32') throw new Error('Isso só funciona no Vynco instalado no Windows.')
  if (ligar) execFileSync('reg', ['add', RUN_KEY, '/v', 'Vynco', '/t', 'REG_SZ', '/d', `"${exe}" --standby`, '/f'], { windowsHide: true, stdio: 'ignore' })
  else { try { execFileSync('reg', ['delete', RUN_KEY, '/v', 'Vynco', '/f'], { windowsHide: true, stdio: 'ignore' }) } catch { } }
  C.save({ standby: { pedido: !!ligar, quando: new Date().toISOString() } })
  return standbyStatus()
}

// ---------------------------------------------------------------- HTTP
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.log': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' }
const DEMO_STATUS = () => ({
  agente: { id: 'claude', nome: 'Claude', via: 'Claude Code', instalado: true, conectado: true, conta: 'voce@exemplo.com', sincronizado: new Date().toISOString() },
  linkedin: { proprio: false, connected: true, name: 'Seu Nome', expiresAt: Date.now() + 59 * 864e5, dias: 59, via: 'vynco', contas: [{ id: 'demo', nome: 'Seu Nome', expiresAt: Date.now() + 59 * 864e5, dias: 59, valida: true, ativa: true }], redirectUri: C.cfg.linkedin.redirectUri },
  desigma: { exe: 'C:\\Programas\\desigma\\desigma.exe', mcpExe: 'C:\\Programas\\desigma\\desigma-mcp.exe', workspace: 'C:\\Users\\voce\\Documents\\desigma', project: '', exeOk: true, mcpOk: true, workspaceOk: true, projectOk: false, registered: true },
  config: { assetsDir: 'examples/assets', workspaceDir: 'workspace', dailyUiStart: '2026-11-03' },
})

// só atende quem chamou pelo endereço local exato: barra o "DNS rebinding" (um site que aponta o próprio domínio para 127.0.0.1
// para ler o painel como se fosse da mesma origem)
const hostOk = h => { const p = server.address().port; return h === `127.0.0.1:${p}` || h === `localhost:${p}` }

const server = http.createServer(async (req, res) => {
  if (!hostOk(String(req.headers.host || '').toLowerCase())) return send(res, 403, 'endereço não permitido', 'text/plain; charset=utf-8')
  const u = new URL(req.url, `http://127.0.0.1:${porta()}`)
  try {
    // volta do login do LinkedIn pela ponte (a página lê o token do fragmento e manda para /api/linkedin/salvar)
    if (req.method === 'GET' && u.pathname === '/linkedin/done') return send(res, 200, PAGINA_VOLTA(), 'text/html; charset=utf-8')
    // arquivos do painel
    if (req.method === 'GET' && !u.pathname.startsWith('/api/') && !u.pathname.startsWith('/files/')) {
      const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1)
      const p = path.join(PUB, path.normalize(f))
      if (!p.startsWith(PUB + path.sep) || !exists(p) || !fs.statSync(p).isFile()) return send(res, 404, 'não encontrado', 'text/plain')
      let b = fs.readFileSync(p)
      if (f === 'index.html') b = b.toString('utf8').replace('__TOKEN__', TOKEN)
      return send(res, 200, b, MIME[path.extname(p)] || 'application/octet-stream', path.extname(p) === '.html' ? { 'Content-Security-Policy': CSP } : {})
    }
    // arquivos gerados (só de dentro do workspace)
    if (req.method === 'GET' && u.pathname.startsWith('/files/')) {
      if (['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) return send(res, 403, 'não permitido', 'text/plain')
      const p = path.join(C.WS, path.normalize(decodeURIComponent(u.pathname.slice(7))))
      if (!p.startsWith(C.WS + path.sep) || !exists(p)) return send(res, 404, 'não encontrado', 'text/plain')
      return send(res, 200, fs.readFileSync(p), MIME[path.extname(p).toLowerCase()] || 'application/octet-stream')
    }
    // API: exige o token da sessão e a origem local
    if (req.headers['x-engine-token'] !== TOKEN) return send(res, 403, { erro: 'token inválido' })
    const origin = req.headers.origin
    if (origin && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return send(res, 403, { erro: 'origem não permitida' })

    // envio de arquivo para a biblioteca: o corpo é o próprio arquivo (sem JSON), com o nome na URL
    if (req.method === 'POST' && u.pathname === '/api/midia/upload') {
      try { return send(res, 200, await BIBLIOTECA.receber(String(u.searchParams.get('nome') || 'arquivo'), req)) } catch (e) { return send(res, 400, { erro: e.message }) }
    }

    // planilha de análises do LinkedIn: o corpo é o próprio .xlsx
    if (req.method === 'POST' && u.pathname === '/api/resultados/importar') {
      try { const r = NUMEROS.importar(await NUMEROS.receber(req), noArDoVynco(), String(u.searchParams.get('nome') || '').slice(0, 200)); return send(res, 200, { ...r, itens: require('../engine/resultados.js').lista(), numeros: NUMEROS.estado() }) } catch (e) { return send(res, 400, { erro: e.message }) }
    }

    if (req.method === 'GET') {
      switch (u.pathname) {
        case '/api/status': {
          if (process.env.ENGINE_DEMO) return send(res, 200, DEMO_STATUS())
          const ag = agenteId(), cfg = C.load()
          const agente = ag ? { ...(await AG.status(ag)), nome: AG.AGENTES[ag].nome, via: AG.AGENTES[ag].via, sincronizado: cfg.agente.sincronizado } : null
          const rid = reservaId(), reserva = rid ? { id: rid, ...(await AG.status(rid).catch(() => ({}))), nome: AG.AGENTES[rid].nome, via: AG.AGENTES[rid].via, sincronizado: (cfg.agenteReserva || {}).sincronizado || null } : null
          return send(res, 200, { agente, reserva, standby: standbyStatus(), linkedin: linkedinStatus(), desigma: desigmaStatus(), config: { assetsDir: cfg.assetsDir, workspaceDir: C.WS, dailyUiStart: cfg.dailyUiStart }, cofre: { protegido: S.protegido() }, desktop: !!process.env.VYNCO_DESKTOP })
        }
        case '/api/agentes': {
          const principais = ['claude', 'codex', 'antigravity', 'opencode']
          const st = Object.fromEntries(await Promise.all(principais.map(async id => [id, await AG.status(id).catch(() => ({}))])))
          return send(res, 200, { escolhido: agenteId(), reserva: reservaId(), agentes: AG.lista().map(a => ({ ...a, ...(st[a.id] || {}) })) })
        }
        case '/api/celular': return send(res, 200, CELULAR.estado())
        case '/api/automatico': {
          const c = autoCfg(); let plano = null
          try { plano = await planoAuto() } catch (e) { plano = { erro: e.message } }
          return send(res, 200, { ativo: !!c.ativo, dailyUi: !!c.dailyUi, veto: c.veto == null ? 2 : c.veto, aplicado: c.ativo ? { slots: c.slots, nivel: c.nivel, motivo: c.motivo, atualizado: c.atualizado } : null, plano, temReserva: !!reservaId(), design: MODELOS.MODELOS.some(m => m.id === 'daily-ui') && /design|ux|ui\b|produto/i.test(PERFIS.carregar(perfilAtivo()).area || '') })
        }
        case '/api/janela': return send(res, 200, JANELA || { propria: null })
        case '/api/interacao': return send(res, 200, INTERAGE.estado(perfilAtivo()))
        case '/api/pedidos': return send(res, 200, PEDIDOS.estado())
        case '/api/atualizacao': return send(res, 200, u.searchParams.get('procurar') ? await ATUALIZA.procurar({ forcar: u.searchParams.get('procurar') === 'agora' }) : ATUALIZA.estado())
        case '/api/ia/modelos': {   // modelo e esforço por IA (só as que aceitam escolher)
          const ids = [...new Set([agenteId(), reservaId(), 'claude', 'codex', 'antigravity', 'opencode'].filter(id => id && AG.ESCOLHA[id]))]
          const ias = await Promise.all(ids.map(async id => ({ id, nome: AG.AGENTES[id].nome, papel: id === agenteId() ? 'principal' : id === reservaId() ? 'reserva' : '', instalado: !!AG.achar(AG.AGENTES[id].bin),
            livre: !!AG.ESCOLHA[id].livre, semEsforco: !!AG.ESCOLHA[id].semEsforco, modelos: await AG.modelosDe(id).catch(() => []), escolha: AG.escolhaPub(id) })))
          return send(res, 200, { esforcos: AG.ESFORCOS, ias: ias.filter(i => i.papel || i.instalado) })
        }
        case '/api/limites': {   // o medidor de uso da IA principal e da reserva
          if (process.env.ENGINE_DEMO) return send(res, 200, { principal: { id: 'claude', nome: 'Claude', medidor: true, janelas: [{ rotulo: 'Sessão (5 horas)', pct: 34, renova: new Date(Date.now() + 2.2 * 36e5).toISOString() }, { rotulo: 'Semana', pct: 61, renova: new Date(Date.now() + 3.4 * 864e5).toISOString() }] }, reserva: { id: 'gemini', nome: 'Gemini', medidor: false, nota: 'Conta Google gratuita: cerca de 1.000 pedidos por dia.' } })
          const pr = agenteId(), rs = reservaId(), hoje = new Date().toDateString()
          const usoHoje = nome => RUNS.filter(r => r.agente === nome && new Date(r.inicio).toDateString() === hoje).length
          const um = async id => id ? { id, nome: AG.AGENTES[id].nome, usosHoje: usoHoje(AG.AGENTES[id].nome), ...(await LIMITES.limites(id).catch(() => ({ medidor: false, nota: 'Não consegui ler o uso agora.' }))) } : null
          const im = IMAGEM.provedores().find(p => p.id === 'magnific') || {}
          return send(res, 200, { principal: await um(pr), reserva: await um(rs), imagem: { nome: 'Magnific', temChave: !!im.temChave, site: im.site || null, ...IMAGEM.uso() } })
        }
        case '/api/agente/status': return send(res, 200, await AG.status(u.searchParams.get('id')))
        case '/api/agente/job': return send(res, 200, AG.job(u.searchParams.get('id')) || {})
        case '/api/sync': return send(res, 200, AG.estadoSync() || {})
        case '/api/queue': return send(res, 200, queue())
        // "Exportar meus dados": o seu conteúdo num arquivo só. Nunca inclui tokens, segredos nem caminhos do PC.
        case '/api/exportar': {
          const id = perfilAtivo()
          const posts = queue().map(i => ({ titulo: i.title, tipo: i.kind, formato: i.formato || null, legenda: i.caption || '', aprovado: !!i.approved, agendado: i.agendado || null, publicado: i.published ? { quando: i.published.quando || null, link: i.published.link || null } : null }))
          const pub = publicados().map(x => ({ quando: x.quando || x.publishedAt || null, titulo: x.title || x.titulo || null, link: x.link || x.url || null }))
          return send(res, 200, { vynco: require('../package.json').version, exportado: new Date().toISOString(), perfil: PERFIS.carregar(id), posts, publicados: pub, rede: REDE.carregar(id), convites: REDE.convites(id), candidaturas: REDE.candidaturas(id) })
        }
        case '/api/midia': return send(res, 200, { itens: BIBLIOTECA.listar(), limites: BIBLIOTECA.LIMITES })
        case '/api/post': { try { return send(res, 200, POSTS.carregar(u.searchParams.get('id'))) } catch (e) { return send(res, 404, { erro: e.message }) } }
        case '/api/imagem': return send(res, 200, { provedores: IMAGEM.provedores(), uso: IMAGEM.uso(), tarefas: IMAGEM.lista() })
        case '/api/ideias': return send(res, 200, { ideias: require('../engine/ideias.js').doDia() })
        case '/api/resultados': { try { NUMEROS.varrer(noArDoVynco) } catch {} return send(res, 200, { itens: require('../engine/resultados.js').lista(), numeros: NUMEROS.estado(), semPeca: semPeca(queue()) }) }
        case '/api/ferramentas': return send(res, 200, { ferramentas: require('../engine/ferramentas.js').lista() })
        case '/api/imagem/tarefas': return send(res, 200, { tarefas: IMAGEM.lista(), uso: IMAGEM.uso() })
        case '/api/perfil': {
          const ativo = perfilAtivo(), id = u.searchParams.get('id') || ativo
          try { return send(res, 200, { perfil: PERFIS.carregar(id), ativo, perfis: PERFIS.lista(CONTAS.lista()), analise: PERFIS.estadoAnalise(), agente: agenteId() && AG.AGENTES[agenteId()].nome }) } catch (e) { return send(res, 400, { erro: e.message }) }
        }
        case '/api/rede': { const id = perfilAtivo(), p = PERFIS.carregar(id); return send(res, 200, { carreira: require('../engine/carreira.js').painel(), rede: REDE.carregar(id), convites: REDE.convites(id), candidaturas: REDE.candidaturas(id), estado: REDE.estado(), perfil: { area: p.area, objetivo: p.objetivo, publico: p.publico, temas: p.temas }, agente: agenteId() && AG.AGENTES[agenteId()].nome }) }
        case '/api/linkedin/ponte': return send(res, 200, { pronto: await ponteOk() })
        case '/api/perfil/analise': return send(res, 200, PERFIS.estadoAnalise() || {})
        case '/api/atividade': {
          const an = PERFIS.estadoAnalise(), rd = REDE.estado()
          return send(res, 200, {
            rotinas: RUNS.slice(0, 10).map(r => ({ id: r.id, titulo: r.titulo, status: r.status, inicio: r.inicio, fim: r.fim || null })),
            analise: an ? { estado: an.estado, erro: an.erro || null, inicio: an.inicio || null } : null,
            rede: rd ? { estado: rd.estado, tipo: rd.tipo || null, erro: rd.erro || null } : null,
            avisos: AVISOS.slice(0, 10),
          })
        }
        case '/api/runs': {
          const ag = agenteId()
          return send(res, 200, {
            agente: ag && AG.AGENTES[ag].nome,
            perfil: (() => { const p = PERFIS.carregar(perfilAtivo()); return { area: p.area || '' } })(),
            rotinas: (() => { const cfg = C.load().rotinas || {}; return MODELOS.disponiveis(PERFIS.carregar(perfilAtivo())).map(m => ({ id: m.id, titulo: m.titulo, desc: m.desc, formato: m.formato, web: !!m.web, freq: m.freq, freqTxt: m.freqTxt, design: !!m.areas, agenda: cfg[m.id] || null })) })(),
            avisos: AVISOS.slice(0, 8),
            runs: RUNS.slice(0, 10).map(r => ({ ...r, tail: (() => { try { return fs.readFileSync(path.join(C.WS, r.log), 'utf8').slice(-1500) } catch { return '' } })() })),
          })
        }
      }
      return send(res, 404, { erro: 'rota não encontrada' })
    }
    if (req.method !== 'POST') return send(res, 404, { erro: 'rota não encontrada' })

    const b = await body(req)
    switch (u.pathname) {
      // ---- agente de IA
      case '/api/agente/login': return send(res, 200, AG.login(b.id, { console: !!b.console }))
      case '/api/agente/codigo': try { return send(res, 200, AG.enviarCodigo(b.id, b.codigo)) } catch (e) { return send(res, 400, { erro: e.message }) }
      case '/api/agente/cancelar': AG.cancelar(b.id); return send(res, 200, { ok: true })
      case '/api/agente/escolher': { if (!AG.AGENTES[b.id]) return send(res, 400, { erro: 'agente desconhecido' }); C.save({ agente: { id: b.id } }); return send(res, 200, { ok: true }) }
      case '/api/agente/reserva': {   // escolher (ou tirar) a IA reserva
        if (!b.id) { C.save({ agenteReserva: null }); return send(res, 200, { ok: true }) }
        if (!AG.AGENTES[b.id]) return send(res, 400, { erro: 'IA desconhecida.' })
        if (b.id === agenteId()) return send(res, 400, { erro: 'A reserva precisa ser outra IA, diferente da principal.' })
        const st = await AG.status(b.id).catch(() => ({}))
        return send(res, 200, { ok: true, instalado: !!st.instalado, conectado: !!st.conectado })
      }
      case '/api/automatico': {
        if (!agenteId()) return send(res, 400, { erro: 'Conecte uma IA antes (Ajustes).' })
        if (!b.ativo) { desligarAuto(); return send(res, 200, { ativo: false }) }
        const extra = { dailyUi: !!b.dailyUi, veto: Math.max(0, Math.min(24, +b.veto || 2)) }
        const plano = await planoAuto(extra); aplicarPlano(plano, extra)
        return send(res, 200, { ativo: true, plano })
      }
      case '/api/janela': JANELA = { propria: !!b.propria, quando: new Date().toISOString() }; return send(res, 200, { ok: true })
      case '/api/agente/testar': { try { return send(res, 200, await AG.testar(String(b.id || ''))) } catch (e) { return send(res, 400, { erro: e.message }) } }
      // posts antigos importados do Shares.csv (cópia dos dados do LinkedIn): só o texto e a data, no workspace
      case '/api/perfil/historico': {
        const posts = (Array.isArray(b.posts) ? b.posts : []).slice(0, 500).map(x => ({ texto: String(x && x.texto || '').slice(0, 3000), quando: String(x && x.quando || '').slice(0, 30) })).filter(x => x.texto.length > 40)
        const arq = C.ws('perfis', perfilAtivo() + '-historico-linkedin.json'); fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, JSON.stringify(posts, null, 2), 'utf8')
        return send(res, 200, { ok: true, n: posts.length })
      }
      case '/api/resultados/auto': return send(res, 200, { numeros: NUMEROS.automatico(b.ligado) })
      case '/api/resultados': { try { return send(res, 200, require('../engine/resultados.js').salvar(b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/ia/modelos': { try { return send(res, 200, AG.salvarEscolha(String(b.id || ''), String(b.tipo || ''), b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/atualizacao/baixar': { try { return send(res, 200, await ATUALIZA.baixar()) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/atualizacao/instalar': { try { return send(res, 200, await ATUALIZA.instalar()) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/atualizacao/avisar': return send(res, 200, ATUALIZA.preferir({ avisar: b.avisar }))
      case '/api/standby': {   // abrir com o Windows, escondido na bandeja
        try { return send(res, 200, standbyLigar(!!b.ligar)) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/sync/cancelar': return send(res, 200, AG.cancelarSync() || {})
      case '/api/sync': {
        const id = b.id || agenteId(); if (!AG.AGENTES[id]) return send(res, 400, { erro: 'Escolha um agente antes.' })
        if (b.reserva) { if (id === agenteId()) return send(res, 400, { erro: 'A reserva precisa ser outra IA.' }); C.save({ agenteReserva: { id } }) } else C.save({ agente: { id } })
        const d = desigmaStatus()
        if (d.guessed) C.save({ desigma: { exe: d.exe, mcpExe: d.mcpExe } })   // guarda o que foi achado sozinho
        try { return send(res, 200, AG.sincronizar(id, d, { reserva: !!b.reserva })) } catch (e) { return send(res, 409, { erro: e.message }) }
      }
      // ---- LinkedIn: um botão (ponte do Vynco) ou o app próprio do usuário
      case '/api/linkedin/connect': {
        if (await ponteOk() && !b.proprio) {
          LI = { state: crypto.randomBytes(16).toString('hex'), expira: Date.now() + 10 * 60000 }
          const url = `${PONTE}/api/linkedin/start?` + new URLSearchParams({ state: LI.state, port: String(porta()) })
          AG.abrirUrl(url)
          return send(res, 200, { ok: true, modo: 'ponte', url, msg: 'Abri o LinkedIn no navegador. Entre e clique em Permitir.' })
        }
        if (!linkedinStatus().proprio) return send(res, 200, { ok: false, precisaChaves: true, msg: 'O login de um clique ainda não está disponível. Use o seu próprio app do LinkedIn.' })
        spawn(process.execPath, [path.join(ROOT, 'engine', 'linkedin', 'auth.js')], { cwd: ROOT, detached: true, stdio: 'ignore', windowsHide: true }).unref()
        return send(res, 200, { ok: true, modo: 'proprio', msg: 'Abri o LinkedIn no navegador. Entre e clique em Permitir.' })
      }
      case '/api/linkedin/salvar': {
        if (!LI || LI.expira < Date.now() || typeof b.state !== 'string' || !crypto.timingSafeEqual(Buffer.from(b.state.padEnd(32).slice(0, 32)), Buffer.from(LI.state))) return send(res, 400, { erro: 'Este login expirou ou não foi pedido por este Vynco.' })
        if (!b.access_token) return send(res, 400, { erro: 'O LinkedIn não mandou o acesso.' })
        LI = null
        try { return send(res, 200, { ok: true, nome: await salvarToken(String(b.access_token), b.expires_in, 'vynco') }) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/linkedin/cancelar': LI = null; return send(res, 200, { ok: true })
      case '/api/linkedin/keys': {
        const id = String(b.client_id || '').trim(), sec = String(b.client_secret || '').trim()
        if (!/^[A-Za-z0-9]{8,40}$/.test(id) || sec.length < 8) return send(res, 400, { erro: 'Confira o Client ID e o Client Secret.' })
        S.set('linkedin.app', { client_id: id, client_secret: sec })
        return send(res, 200, { ok: true })
      }
      case '/api/linkedin/disconnect': CONTAS.remover(typeof b.id === 'string' ? b.id : undefined); return send(res, 200, { ok: true })
      case '/api/linkedin/usar': { try { CONTAS.usar(String(b.id || '')); perfilAtivo(); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      // ---- Desigma
      case '/api/desigma/config': {
        const patch = {}
        for (const k of ['exe', 'mcpExe', 'workspace', 'project']) if (typeof b[k] === 'string') patch[k] = b[k].trim()
        C.save({ desigma: patch }); return send(res, 200, { ok: true, desigma: desigmaStatus() })
      }
      case '/api/desigma/open': { const d = desigmaStatus(); if (!d.exeOk) return send(res, 400, { erro: 'Desigma não encontrado.' }); spawn(d.exe, ['--bridge', ...(d.projectOk ? [d.project] : [])], { detached: true, stdio: 'ignore' }).unref(); return send(res, 200, { ok: true }) }
      case '/api/config': { const patch = {}; for (const k of ['assetsDir', 'dailyUiStart']) if (typeof b[k] === 'string') patch[k] = b[k].trim(); C.save(patch); return send(res, 200, { ok: true, msg: 'Salvo. Reinicie o painel para valer em tudo.' }) }
      // ---- biblioteca e editor
      case '/api/midia/alt': { try { BIBLIOTECA.definirAlt(b.arquivo, b.alt); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/midia/excluir': { try { BIBLIOTECA.excluir(String(b.arquivo || '')); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/post/salvar': { try { return send(res, 200, POSTS.salvar(b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/post/enviar': { try { POSTS.enviar(String(b.id || '')); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/post/excluir': { try { POSTS.excluir(String(b.id || '')); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      // ---- imagens com IA (provedores em engine/imagem/provedores; a chave nunca volta para a tela)
      case '/api/celular/token': { try { return send(res, 200, await CELULAR.salvarToken(b.token)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/celular/testar': { try { await CELULAR.testar(); return send(res, 200, { ok: true }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/celular/desligar': return send(res, 200, CELULAR.desligar())
      case '/api/imagem/chave': { try { return send(res, 200, await IMAGEM.salvarChave(String(b.provedor || ''), b.chave)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/imagem/config': {
        const lim = Math.round(+b.limiteMensal), orc = Math.round(+b.orcamentoMensal * 100) / 100
        if (!(lim >= 0 && lim <= 10000) || !(orc >= 0 && orc <= 100000)) return send(res, 400, { erro: 'Confira o limite de operações e o orçamento.' })
        C.save({ imagens: { limiteMensal: lim, orcamentoMensal: orc } }); return send(res, 200, { ok: true, uso: IMAGEM.uso() })
      }
      case '/api/imagem/estimar': { try { return send(res, 200, IMAGEM.estimar(b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/imagem/pedir': { try { return send(res, 200, await IMAGEM.pedir(b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos': { try { return send(res, 200, await PEDIDOS.entender(b.texto)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos/confirmar': { try { return send(res, 200, await PEDIDOS.confirmar(String(b.id || ''), { agora: b.agora !== false, magnificTodoDia: !!b.magnificTodoDia })) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos/ajustar': { try { return send(res, 200, PEDIDOS.ajustar(String(b.id || ''), b.plano || {})) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos/cancelar': { try { return send(res, 200, PEDIDOS.cancelar(String(b.id || ''))) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos/apagar': { try { return send(res, 200, PEDIDOS.apagar(String(b.id || ''))) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/pedidos/repeticao': { try { return send(res, 200, PEDIDOS.mudarRep(String(b.id || ''), { ativo: b.ativo, apagar: !!b.apagar })) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/interacao': { try { return send(res, 200, INTERAGE.registrar(perfilAtivo(), b)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/interacao/ideias': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, INTERAGE.gerarIdeias(perfilAtivo(), ag, perguntarComReserva)) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/rede/candidaturas': { try { return send(res, 200, { candidaturas: REDE.anotarCandidatura(perfilAtivo(), b) }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/rede/career-ops': { try { return send(res, 200, REDE.trazerCareerOps(perfilAtivo())) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/rede/convites': { try { return send(res, 200, { convites: REDE.anotarConvite(perfilAtivo(), b) }) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/ia/ajustar': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, await require('../engine/ajustar.js').ajustar(ag, perguntarComReserva, b.texto, String(b.acao || ''))) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/ideias': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, { ideias: await require('../engine/ideias.js').gerar(ag, perguntarComReserva) }) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/rede/preparar': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, REDE.preparar(perfilAtivo(), ag, perguntarComReserva, { id: String(b.id || '') })) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/rede/buscar': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, REDE.buscar(perfilAtivo(), ag, perguntarComReserva, b)) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      // ---- perfil (quem publica, público, tom, pilares, marca)
      case '/api/perfil/salvar': { try { return send(res, 200, PERFIS.salvar(String(b.id || perfilAtivo()), b.perfil || {})) } catch (e) { return send(res, 400, { erro: e.message }) } }
      case '/api/perfil/analisar': {
        const ag = agenteId(); if (!ag) return send(res, 400, { erro: 'Conecte uma IA em Ajustes antes.' })
        try { return send(res, 200, PERFIS.analisar(String(b.id || perfilAtivo()), ag, perguntarComReserva, b.sobre)) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      // ---- fila
      case '/api/approve': case '/api/unapprove': {
        const it = findItem(b.kind, b.id); if (!it || !it._ok) return send(res, 400, { erro: 'Item não encontrado.' })
        if (it.rascunho && u.pathname === '/api/approve') return send(res, 400, { erro: 'Este post ainda é rascunho: envie para aprovação antes.' })
        const ok = it._ok
        if (u.pathname === '/api/approve') APROV.aprovar(ok, it.kind, it.id, it._legenda, it._arquivos); else if (exists(ok)) fs.unlinkSync(ok)
        return send(res, 200, { ok: true })
      }
      case '/api/publish': { const [code, r] = await publicarItem(findItem(b.kind, b.id)); return send(res, code, r) }
      case '/api/agendar': {
        const it = findItem(b.kind, b.id); if (!it) return send(res, 400, { erro: 'Item não encontrado.' })
        if (it.published) return send(res, 409, { erro: 'Esse post já foi publicado.' })
        if (b.quando && new Date(b.quando).getTime() < Date.now() - 60000) return send(res, 400, { erro: 'Escolha um horário no futuro.' })
        try { agendar(it.kind, it.id, b.quando || null); return send(res, 200, { ok: true, quando: b.quando || null, aprovado: it.approved }) } catch (e) { return send(res, 400, { erro: e.message }) }
      }
      case '/api/rotinas/agendar': {
        if (!MODELOS.MODELOS.some(m => m.id === b.id)) return send(res, 400, { erro: 'modelo desconhecido' })
        const dias = (Array.isArray(b.dias) ? b.dias : []).map(Number).filter(d => d >= 0 && d <= 6)
        const hora = /^\d\d:\d\d$/.test(b.hora || '') ? b.hora : '08:00'
        C.save({ rotinas: { [b.id]: { ativo: !!b.ativo && dias.length > 0, dias, hora } } })
        return send(res, 200, { ok: true })
      }
      case '/api/export': {
        const kind = b.kind
        const r = kind === 'noticias' ? await run(process.execPath, [path.join(ROOT, 'engine', 'noticias', 'exportar.js'), b.id], { timeout: 300000 }) : await run(process.execPath, [path.join(ROOT, 'engine', 'exportar-png.js'), kind, b.id || ''], { timeout: 300000 })
        return send(res, r.code === 0 ? 200 : 500, r.code === 0 ? { ok: true } : { erro: (r.err || r.out).slice(0, 400) })
      }
      case '/api/run': { try { return send(res, 200, startRun(b.id)) } catch (e) { return send(res, 400, { erro: e.message }) } }
      // versão desktop: links abrem no navegador padrão e arquivos do workspace no programa padrão (fora da janela do app)
      case '/api/abrir': {
        const alvo = String(b.url || '')
        if (/^https?:\/\/[^\s"<>]+$/i.test(alvo)) { AG.abrirUrl(alvo); return send(res, 200, { ok: true }) }
        if (alvo.startsWith('/files/')) {
          const p = path.join(C.WS, path.normalize(decodeURIComponent(alvo.slice(7))))
          if (!p.startsWith(C.WS + path.sep) || !exists(p)) return send(res, 404, { erro: 'arquivo não encontrado' })
          AG.abrirUrl(p); return send(res, 200, { ok: true })
        }
        return send(res, 400, { erro: 'endereço não permitido' })
      }
    }
    return send(res, 404, { erro: 'rota não encontrada' })
  } catch (e) { return send(res, 500, { erro: e.message }) }
})
// a linha "Vynco: http://..." é lida pela versão desktop para abrir a janela na porta certa
server.on('listening', () => { console.log(`Vynco: http://127.0.0.1:${porta()}/`); IMAGEM.retomar() })
// pedidos à IA: o motor usa a fila, a agenda e os avisos daqui (quem aprova é você, ou o Vynco nas repetições com `auto`)
PEDIDOS.ligar({ agenteId, perfilAtivo, avisar, agendar, queue, aprovarRepeticao })
// celular (Telegram): o toque da pessoa no botão vale como a aprovação dela
if (!process.env.ENGINE_DEMO) CELULAR.ligar({
  achar: findItem,
  impede: it => PEDIDOS.mexendo(it.kind, it.id) ? 'a IA ainda está mudando este post' : AUTO.conferir(it, PERFIS.carregar(perfilAtivo())),
  soTexto: PEDIDOS.soTexto,
  mudar: PEDIDOS.revisar,
  publicar: async it => {
    APROV.aprovar(it._ok, it.kind, it.id, it._legenda, it._arquivos); agendar(it.kind, it.id, null)
    const [code, r] = await publicarItem(findItem(it.kind, it.id)); return code === 200 ? r : { erro: r.erro || 'erro' }
  },
})
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && process.env.VYNCO_PORTA_LIVRE && server.listening === false && !server._tentouLivre) { server._tentouLivre = true; return server.listen(0, '127.0.0.1') }
  console.error('Vynco: não consegui abrir o painel:', e.message); process.exit(1)
})
server.listen(PORT, '127.0.0.1')
