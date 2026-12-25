'use strict'
// Avisos no celular por um bot do Telegram da própria pessoa: o Vynco conta o que foi ao ar e manda o post que ficou
// segurado, com botões para publicar de longe. Escrever o que mudar num post também funciona: a IA refaz e a versão nova volta. Nenhuma porta é aberta no PC: é o Vynco que pergunta ao Telegram.
// Só a conversa pareada (com o código mostrado em Ajustes) é ouvida. O token fica no cofre.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const S = require('./segredos.js')
const C = require('./config.js')
const { ler, gravar } = require('./json.js')

let BASE = 'https://api.telegram.org', H = null, volta = 0, codigo = null
const COFRE = 'telegram', BOTOES = () => C.ws('pedidos', 'celular.json')
const cfg = () => S.get(COFRE) || {}
const corta = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t }

// o erro nunca leva o endereço junto: o token faz parte dele
async function chamar(metodo, dados = {}, { token = cfg().token, espera = 30000 } = {}) {
  const form = dados instanceof FormData
  let r; try { r = await fetch(`${BASE}/bot${token}/${metodo}`, { method: 'POST', headers: form ? undefined : { 'Content-Type': 'application/json' }, body: form ? dados : JSON.stringify(dados), signal: AbortSignal.timeout(espera) }) }
  catch { throw new Error('não consegui falar com o Telegram') }
  const j = await r.json().catch(() => ({}))
  if (!j.ok) throw Object.assign(new Error(`o Telegram recusou: ${corta(j.description || 'erro ' + r.status, 160)}`), { status: r.status })
  return j.result
}

function novoCodigo() { codigo = { valor: String(crypto.randomInt(1e7, 1e8)), ate: Date.now() + 15 * 60000, erros: 0 }; return codigo }
function estado() {
  const c = cfg()
  if (c.token && !c.chat && (!codigo || codigo.ate < Date.now())) novoCodigo()
  return { temToken: !!c.token, bot: c.bot || null, pareado: !!c.chat, codigo: c.token && !c.chat ? codigo.valor : null }
}
async function salvarToken(t) {
  const token = String(t || '').trim()
  if (!/^\d{5,}:[\w-]{30,}$/.test(token)) throw new Error('Isso não parece o token de um bot. Copie a linha inteira que o BotFather mandou.')
  const eu = await chamar('getMe', {}, { token })
  S.set(COFRE, { token, bot: eu.username, chat: null }); novoCodigo(); ouvir()
  return estado()
}
function desligar() { volta++; codigo = null; S.del(COFRE); return estado() }

const texto = (t, extra = {}) => chamar('sendMessage', { chat_id: cfg().chat, text: corta(t, 4000), link_preview_options: { is_disabled: true }, ...extra })
const testar = () => { if (!cfg().chat) throw new Error('Falta parear o celular.'); return texto('Tudo certo: o Vynco consegue falar com você por aqui.') }

// muda se a legenda ou um arquivo mudar: o botão só vale para o post que a pessoa viu
function marca(it) {
  const h = crypto.createHash('sha256').update(it.caption || '')
  for (const f of it._arquivos || []) try { const s = fs.statSync(f); if (s.isFile()) h.update(`${f}:${s.size}:${s.mtimeMs}`) } catch { }
  return h.digest('hex')
}
async function mandarPeca(it) {
  const f = (it._arquivos || []).find(x => { try { return fs.statSync(x).isFile() && /\.(mp4|gif|pdf|png|jpe?g)$/i.test(x) } catch { return false } })
  if (!f || fs.statSync(f).size > 45e6) return
  const [metodo, campo] = /\.mp4$/i.test(f) ? ['sendVideo', 'video'] : /\.gif$/i.test(f) ? ['sendAnimation', 'animation'] : /\.pdf$/i.test(f) ? ['sendDocument', 'document'] : ['sendPhoto', 'photo']
  const d = new FormData(); d.set('chat_id', String(cfg().chat)); d.set(campo, new Blob([fs.readFileSync(f)]), path.basename(f))
  return chamar(metodo, d, { espera: 180000 })
}
// os botões que esperam um toque; `usado` fica guardado para a pessoa ainda poder responder àquele aviso
function guardar(id, b) { const l = ler(BOTOES(), {}); l[id] = { ...l[id], ...b }; gravar(BOTOES(), Object.fromEntries(Object.entries(l).slice(-50))) }
const botoes = (...l) => ({ reply_markup: { inline_keyboard: [l.map(([text, callback_data]) => ({ text, callback_data }))] } })
// a: o mesmo aviso que aparece no app. Só vai para o celular o que foi ao ar e o que deu errado.
async function avisar(a) {
  if (!cfg().chat || (a.ok && !a.link && !a.revisto)) return
  if (a.ok && !a.revisto) return texto(`✅ ${a.titulo}\n${a.texto}\n${a.link}`)
  const [kind, ...r] = String(a.chave || '').split(':'), it = a.chave && H.achar(kind, r.join(':'))
  if (!it || it.published || it.approved) return texto(`${a.ok ? '✏️' : '⚠️'} ${a.titulo}\n${a.texto}`)
  const peca = await mandarPeca(it).catch(() => { })
  const falta = H.impede(it), id = crypto.randomBytes(8).toString('hex')
  const msg = `${a.revisto ? '✏️ Versão nova' : '⚠️ Post segurado'}: ${it.title}\n${a.texto}\n\n${corta(it.caption, 3000)}${falta ? `\n\nNão dá para publicar assim: ${falta}.` : ''}\n\nQuer mudar algo? É só escrever aqui.`
  guardar(id, { kind, id: it.id, marca: marca(it), quando: Date.now(), usado: !!falta })   // antes de mandar: o toque pode vir logo
  const m = await texto(msg, falta ? {} : botoes([a.revisto ? 'Publicar agora' : 'Publicar assim mesmo', `p:${id}`], ['Deixar em Revisar', `n:${id}`]))
  guardar(id, { msgs: [peca, m].filter(Boolean).map(x => x.message_id) })
}
// a pessoa escreveu: é um pedido de mudança no post a que ela respondeu ou, sem resposta, no último que chegou
async function pedirMudanca(m) {
  const t = String(m.text || m.caption || '').trim()
  if (!t) return texto('Por enquanto eu só entendo texto. Escreva o que quer mudar no post.')
  const posts = Object.values(ler(BOTOES(), {})).filter(b => b.quando).reverse()
  const de = m.reply_to_message && posts.find(b => (b.msgs || []).includes(m.reply_to_message.message_id))
  const it = (de ? [de] : posts).map(b => H.achar(b.kind, b.id)).find(i => i && !i.published)
  if (!it) return texto(de ? 'Esse post já foi ao ar ou não existe mais.' : 'Não tenho nenhum post esperando você. Quando um chegar aqui, escreva o que quer mudar.')
  const id = crypto.randomBytes(8).toString('hex')
  guardar(id, { kind: it.kind, id: it.id, muda: corta(t, 1500) })
  return texto(`Quer que a sua IA mude o post "${it.title}"?\n\n"${corta(t, 600)}"${H.soTexto(it) ? '\n\nNeste post eu só consigo mudar a legenda.' : ''}`, botoes(['Pode mudar', `r:${id}`], ['Deixar como está', `c:${id}`]))
}

async function clique(q) {
  const [acao, id] = String(q.data || '').split(':'), l = ler(BOTOES(), {}), b = l[id]
  await chamar('answerCallbackQuery', { callback_query_id: q.id }).catch(() => { })
  if (q.message) await chamar('editMessageReplyMarkup', { chat_id: cfg().chat, message_id: q.message.message_id }).catch(() => { })
  if (!b || b.usado) return texto('Esse botão já foi usado ou é antigo.')
  guardar(id, { usado: true })   // antes de publicar: dois toques não publicam duas vezes
  if (acao === 'c') return texto('Combinado: não mexi em nada.')
  if (acao === 'r') {
    const it = H.achar(b.kind, b.id)
    try { if (!it) throw new Error('esse post não existe mais'); H.mudar(it, b.muda) } catch (e) { return texto(`Não dá agora: ${e.message}.`) }
    return texto('Estou mudando. Leva alguns minutos, e a versão nova chega aqui. Nada vai ao ar sem o seu toque.')
  }
  if (acao !== 'p') return texto('Combinado: ficou em Revisar.')
  const it = H.achar(b.kind, b.id)
  if (!it || it.published) return texto('Esse post não está mais esperando.')
  const falta = H.impede(it) || (marca(it) !== b.marca && 'o post mudou depois deste aviso')
  if (falta) return texto(`Não publiquei: ${falta}.`)
  await texto('Publicando…').catch(() => { })
  const r = await H.publicar(it)
  return texto(r.link ? `✅ No ar: ${it.title}\n${r.link}${r.semRegistro ? `\nMas não consegui anotar no registro: não publique este de novo. (${r.semRegistro})` : ''}` : `⚠️ Não consegui publicar: ${corta(r.erro || 'erro', 300).replace(/\.$/, '')}. Ele está no Vynco.`)
}
async function receber(u) {
  const m = u.message, q = u.callback_query, chat = (m && m.chat) || (q && q.message && q.message.chat), c = cfg()
  if (!chat || chat.type !== 'private') return
  if (!c.chat) {
    if (!m || !codigo || codigo.ate < Date.now()) return
    const v = (/\d{8}/.exec(m.text || '') || [])[0]; if (!v) return
    if (v !== codigo.valor) { if (++codigo.erros >= 5) codigo = null; return }
    S.set(COFRE, { ...c, chat: chat.id }); codigo = null
    return texto('Celular ligado ao Vynco. Aqui chega o que foi ao ar e o que ficou segurado, com botão para publicar. Para mudar um post, escreva aqui o que quer.')
  }
  if (chat.id !== c.chat) return
  if (q) return clique(q)
  return pedirMudanca(m)
}
async function ouvir() {
  const minha = ++volta; let offset = 0
  while (minha === volta && cfg().token) {
    try {
      for (const u of await chamar('getUpdates', { offset, timeout: 50, allowed_updates: ['message', 'callback_query'] }, { espera: 65000 })) {
        offset = u.update_id + 1
        if (minha === volta) await receber(u).catch(e => console.error('Vynco (celular):', e.message))
      }
    } catch (e) { await new Promise(ok => setTimeout(ok, e.status === 401 ? 3600000 : 15000).unref()) }
  }
}
// h: { achar(kind, id), impede(it), soTexto(it), mudar(it, texto), publicar(it) → { link } ou { erro } }
function ligar(h) { H = h; if (cfg().token) ouvir() }

module.exports = { ligar, estado, salvarToken, desligar, testar, avisar, paraTeste: { base: b => { BASE = b }, marca, receber, ganchos: h => { H = h } } }
