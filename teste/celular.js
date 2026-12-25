'use strict'
// node teste/celular.js: o pedido de mudança pelo Telegram, do começo ao fim, com Telegram, IA e vídeo de mentira.
// Tudo numa pasta temporária: não lê o cofre, não usa a rede e não publica nada.
const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const assert = require('assert')
const { EventEmitter } = require('events')

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-celular-')); process.env.VYNCO_DATA = BASE
const C = require('../engine/config.js'), S = require('../engine/segredos.js'), AG = require('../engine/agentes.js')
assert(C.WS.startsWith(BASE), 'o teste precisa da pasta temporária')
S.get = k => k === 'telegram' ? { token: 'x', chat: 7 } : null; S.set = () => { }
const T = require('../engine/telegram.js'), P = require('../engine/pedidos.js'), ANIM = require('../engine/animado.js'), CONFERE = require('../engine/conferencia.js')

const enviados = []; let n = 100
const srv = http.createServer((q, r) => { let b = []; q.on('data', d => b.push(d)); q.on('end', () => { const metodo = q.url.split('/').pop(), t = Buffer.concat(b).toString(); let d = {}; try { d = JSON.parse(t) } catch { } const id = ++n; if (/^send/.test(metodo)) enviados.push({ metodo, id, ...d }); r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify({ ok: true, result: { message_id: id } })) }) })
const ID = 'slime', pasta = C.ws('avulsos', ID), cena = path.join(pasta, 'cena', 'index.html'), leg = path.join(pasta, 'legenda.txt'), gif = path.join(pasta, '01.gif')
const LEGENDA = 'Antes de pular, o slime se agacha. Um detalhe pequeno, uma ideia só.'
let publicado = null, noAr = false
const fila = () => { const it = { kind: 'avulsos', id: ID, title: 'Slime', pasta: true, formato: 'gif', hasFile: fs.existsSync(gif), caption: fs.readFileSync(leg, 'utf8'), published: noAr }; Object.defineProperties(it, { _legenda: { value: leg }, _arquivos: { value: [gif] } }); return [it] }
const achar = (kind, id) => fila().find(i => i.kind === kind && i.id === id)
const ultimo = () => enviados[enviados.length - 1], botao = (m, k) => m.reply_markup.inline_keyboard[0][k].callback_data
const escrever = (text, resposta) => T.paraTeste.receber({ message: { text, chat: { id: 7, type: 'private' }, ...(resposta ? { reply_to_message: { message_id: resposta } } : {}) } })
const tocar = data => T.paraTeste.receber({ callback_query: { id: '1', data, message: { message_id: 1, chat: { id: 7, type: 'private' } } } })
const ate = async (f, t) => { for (let k = 0; k < 100; k++) { if (f()) return; await new Promise(x => setTimeout(x, 20)) } throw new Error('não chegou: ' + t) }

let ia = () => { }, instrucao = ''
AG.executar = (ag, arq) => { const pr = Object.assign(new EventEmitter(), { stdout: new EventEmitter(), stderr: new EventEmitter(), kill() { } }); instrucao = fs.readFileSync(path.resolve(C.ROOT, arq), 'utf8'); setTimeout(() => { const c = ia() || 0; pr.emit('close', c) }, 30); return pr }
AG.lerUso = () => ({ texto: 'RESPOSTA: O slime não cobre mais o título.', uso: { total: 10 } })
ANIM.renderizar = async (c, destino) => { fs.writeFileSync(destino, 'gif novo'); return { duracao: 4, avisos: false } }
CONFERE.olhar = async () => ({ ok: true })

;(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); T.paraTeste.base(`http://127.0.0.1:${srv.address().port}`)
  fs.mkdirSync(path.dirname(cena), { recursive: true }); fs.writeFileSync(cena, 'cena antiga'); fs.writeFileSync(leg, LEGENDA); fs.writeFileSync(gif, 'gif antigo'); fs.writeFileSync(path.join(pasta, 'post.json'), '{"titulo":"Slime"}')
  P.ligar({ agenteId: () => 'claude', perfilAtivo: () => 'x', avisar: a => T.avisar(a), agendar() { }, queue: fila })
  T.paraTeste.ganchos({ achar, impede: it => P.mexendo(it.kind, it.id) ? 'a IA ainda está mudando este post' : null, soTexto: P.soTexto, mudar: P.revisar, publicar: async it => { publicado = it.id; return { link: 'https://exemplo' } } })

  await escrever('melhora a animação'); assert(/nenhum post esperando/.test(ultimo().text), 'sem post, explica')
  await T.avisar({ ok: false, titulo: 'x', texto: 'não aprovei sozinho', chave: 'avulsos:' + ID })
  const aviso = ultimo(), publicarVelho = botao(aviso, 0); assert(/Post segurado/.test(aviso.text) && /escrever aqui/.test(aviso.text))

  // de outra conversa: ignorado
  const antes = enviados.length; await T.paraTeste.receber({ message: { text: 'muda tudo', chat: { id: 8, type: 'private' } } }); assert.strictEqual(enviados.length, antes, 'só a conversa pareada')

  // desistir não mexe em nada
  await escrever('melhora a animação', aviso.id); assert(/mude o post "Slime"/.test(ultimo().text)); await tocar(botao(ultimo(), 1)); assert(/não mexi/.test(ultimo().text)); assert(!P.mexendo('avulsos', ID))

  // a IA falha depois de estragar arquivos: tudo volta
  ia = () => { fs.writeFileSync(cena, 'quebrada'); fs.writeFileSync(path.join(pasta, 'lixo.png'), 'x'); return 1 }
  await escrever('melhora a animação'); await tocar(botao(ultimo(), 0)); await ate(() => /ficou como estava/.test(ultimo().text), 'aviso da falha')
  assert.strictEqual(fs.readFileSync(cena, 'utf8'), 'cena antiga'); assert.strictEqual(fs.readFileSync(gif, 'utf8'), 'gif antigo'); assert(!fs.existsSync(path.join(pasta, 'lixo.png')))

  // a IA não muda nada: avisa, sem versão nova
  ia = () => 0; await escrever('melhora a animação'); await tocar(botao(ultimo(), 0)); await ate(() => /ficou como estava/.test(ultimo().text), 'aviso de nada mudou')

  // dá certo: versão nova com botões; no meio do caminho, o botão antigo não publica e não entra outro pedido
  ia = () => { fs.writeFileSync(cena, 'cena nova') }
  await escrever('melhora a animação'); const sim = botao(ultimo(), 0); await tocar(sim); assert(P.mexendo('avulsos', ID))
  await tocar(publicarVelho); assert(/Não publiquei: a IA ainda/.test(ultimo().text)); assert.strictEqual(publicado, null)
  await escrever('outra mudança'); await tocar(botao(ultimo(), 0)); assert(/ainda estou mexendo/.test(ultimo().text))
  await ate(() => /Versão nova: Slime/.test(ultimo().text), 'versão nova'); const nova = ultimo()
  assert(/não cobre mais o título/.test(nova.text)); assert(enviados.some(e => e.metodo === 'sendAnimation')); assert.strictEqual(fs.readFileSync(gif, 'utf8'), 'gif novo')
  assert(/melhora a animação/.test(instrucao) && /GIF animado/.test(instrucao) && /Não publique nada/.test(instrucao))
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(pasta, 'post.json'), 'utf8')).rascunho, false)
  await tocar(sim); assert(/já foi usado/.test(ultimo().text), 'o mesmo toque não repete')

  // publicar só com o toque, e uma vez só
  assert.strictEqual(publicado, null, 'nada sai sozinho'); await tocar(botao(nova, 0)); assert.strictEqual(publicado, ID); publicado = null
  await tocar(botao(nova, 0)); assert.strictEqual(publicado, null, 'dois toques não publicam duas vezes')

  // o Vynco fecha no meio: ao abrir, volta a versão anterior e avisa
  ia = () => 0; const lento = AG.executar; AG.executar = (a, b) => { const pr = Object.assign(new EventEmitter(), { stdout: new EventEmitter(), stderr: new EventEmitter(), kill() { } }); return pr }
  await escrever('mais uma'); await tocar(botao(ultimo(), 0)); fs.writeFileSync(cena, 'pela metade'); P.ligar({ agenteId: () => 'claude', perfilAtivo: () => 'x', avisar: a => T.avisar(a), agendar() { }, queue: fila })
  assert.strictEqual(fs.readFileSync(cena, 'utf8'), 'cena nova'); await ate(() => /fechou enquanto/.test(ultimo().text), 'aviso de fechou'); AG.executar = lento

  noAr = true; await escrever('muda de novo', nova.id); assert(/já foi ao ar/.test(ultimo().text))
  console.log('celular ok')
})().then(() => 0, e => { console.error(e.message); return 1 }).then(c => { srv.close(); try { fs.rmSync(BASE, { recursive: true, force: true }) } catch { } process.exit(c) })
