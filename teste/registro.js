'use strict'
// node teste/registro.js: registro de publicados ou agenda quebrados não fazem o Vynco repetir post nem perder o histórico.
// Tudo numa pasta temporária, com LinkedIn de mentira: não lê o cofre, não usa a rede e não publica nada.
const fs = require('fs')
const os = require('os')
const path = require('path')
const assert = require('assert')

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-registro-')); process.env.VYNCO_DATA = BASE
const C = require('../engine/config.js'), J = require('../engine/json.js')
assert(C.WS.startsWith(BASE), 'o teste precisa da pasta temporária')
require('../engine/linkedin/contas.js').token = () => ({ access_token: 'x', expires_at: Date.now() + 1e10, author: 'urn:li:person:x', nome: 'Teste' })
const L = require('../engine/linkedin/publicar.js'), REG = C.PUBLICADOS
let mandou = 0; const rede = global.fetch
const linkedinDeMentira = async () => { mandou++; return { ok: true, headers: new Map([['x-restli-id', 'urn:li:share:' + mandou]]) } }
const post = { formato: 'texto', arquivos: [], alts: [], artigo: null, alvo: null, legenda: 'Um post de teste.', registro: 'teste' }
const publicar = () => L.publicar(post, { confirmar: true })

;(async () => {
  global.fetch = linkedinDeMentira
  // primeiro uso: sem arquivo é vazio, e publicar anota
  assert.deepStrictEqual(L.historico(), []); await publicar(); await publicar(); assert.strictEqual(L.historico().length, 2)
  assert.strictEqual(JSON.parse(fs.readFileSync(REG + '.bak', 'utf8')).length, 1, 'guarda a versão anterior')

  // quebrado, vazio, de outro tipo ou sumido: para antes de mandar, e o arquivo fica como estava
  const bom = fs.readFileSync(REG, 'utf8')
  for (const ruim of [bom.slice(0, -20), '', '{}', 'null', null]) {
    ruim === null ? fs.rmSync(REG) : fs.writeFileSync(REG, ruim)
    const antes = mandou; await assert.rejects(publicar(), /publicados\.json/); assert.strictEqual(mandou, antes, 'não chamou o LinkedIn')
    if (ruim !== null) assert.strictEqual(fs.readFileSync(REG, 'utf8'), ruim, 'não mexeu no arquivo')
    assert.throws(() => require('../engine/posts.js').excluir('teste'), /publicados\.json/)
  }
  fs.writeFileSync(REG, '\uFEFF' + bom); assert.strictEqual(L.historico().length, 2, 'aceita o arquivo salvo pelo Bloco de Notas')

  // o post foi ao ar mas não deu para anotar: diz que publicou, com o aviso
  const gravar = J.gravar; J.gravar = () => { throw new Error('disco cheio') }
  const r = await publicar(); J.gravar = gravar; assert(r.ok && /disco cheio/.test(r.semRegistro)); assert.strictEqual(L.historico().length, 2)

  // agenda: quebrada não vira vazia
  const ag = C.ws('agenda.json'); fs.writeFileSync(ag, '{"avulsos:a": "2026-'); assert.throws(() => J.lerCerto(ag, {}), /agenda\.json/); fs.rmSync(ag); assert.deepStrictEqual(J.lerCerto(ag, {}), {})
  console.log('registro ok')
})().then(() => 0, e => { console.error(e.stack); return 1 }).then(c => { global.fetch = rede; try { fs.rmSync(BASE, { recursive: true, force: true }) } catch { } process.exit(c) })
