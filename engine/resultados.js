'use strict'
// Resultados dos posts, anotados por você (o LinkedIn não deixa apps lerem impressões nem comentários).
// Também guarda o lembrete "Repostar daqui a 3 meses". Arquivo: workspace/resultados.json, por post (tipo:id).
const fs = require('fs')
const C = require('./config.js')
const ARQ = () => C.ws('resultados.json')
const ler = () => { try { return JSON.parse(fs.readFileSync(ARQ(), 'utf8')) } catch { return {} } }
const gravar = o => { const p = ARQ(), tmp = p + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(o, null, 2), 'utf8'); fs.renameSync(tmp, p) }
const num = v => v === '' || v == null ? null : Math.max(0, Math.min(1e9, Math.round(+v) || 0))
function salvar(b) {
  const chave = String(b.chave || ''); if (!/^[^:\s]{1,40}:[^\n]{1,200}$/.test(chave)) throw new Error('post desconhecido')
  const t = ler(), r = t[chave] || {}
  if (b.repostar !== undefined) r.repostar = b.repostar && /^\d{4}-\d{2}-\d{2}$/.test(b.repostar) ? b.repostar : null
  for (const k of ['impressoes', 'reacoes', 'comentarios', 'compartilhamentos']) if (b[k] !== undefined) r[k] = num(b[k])
  if (['impressoes', 'reacoes', 'comentarios', 'compartilhamentos'].some(k => b[k] !== undefined)) r.anotado = new Date().toISOString()
  t[chave] = r; gravar(t)
  return { itens: t }
}
module.exports = { lista: ler, salvar }
