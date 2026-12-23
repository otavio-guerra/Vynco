'use strict'
// Resultados dos posts: anotados por você ou importados da planilha do LinkedIn (engine/numeros.js).
// Também guarda o lembrete "Repostar daqui a 3 meses". Arquivo: workspace/resultados.json, por post (tipo:id).
const C = require('./config.js')
const ARQ = () => C.ws('resultados.json')
const J = require('./json.js')
const ler = () => J.ler(ARQ(), {}), gravar = o => J.gravar(ARQ(), o)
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
// números da planilha do LinkedIn: só crescem, porque um período menor traz só uma parte
function importar(porChave) {
  const t = ler(), agora = new Date().toISOString()
  for (const [chave, m] of Object.entries(porChave)) { const r = t[chave] = t[chave] || {}; for (const [k, v] of Object.entries(m)) r[k] = Math.max(r[k] || 0, num(v)); r.anotado = agora }
  gravar(t)
}
module.exports = { lista: ler, salvar, importar }
