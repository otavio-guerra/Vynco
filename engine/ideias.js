'use strict'
// Ideias do dia: a IA propõe 3 posts sozinha, a partir do perfil e do que já saiu. Uma vez por dia, guardadas em workspace/ideias.json.
// Cada ideia já vem como um pedido pronto (vai para "Peça à sua IA") e com o porquê dela.
const fs = require('fs')
const C = require('./config.js')
const F = require('./formatos.js')

const FORMATOS = ['texto', 'carrossel', 'fotos', 'imagem', 'video']
const ARQ = () => C.ws('ideias.json')
const hoje = () => new Date().toLocaleDateString('sv')   // AAAA-MM-DD no horário local

function prompt() {
  const perfil = (() => { try { return fs.readFileSync(C.ws('perfil.md'), 'utf8').slice(0, 4000) } catch { return '' } })()
  const rec = F.recentes(8).map(r => `- ${r.gancho}`).join('\n')
  const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return `Você sugere posts de LinkedIn para uma pessoa. Português do Brasil. Hoje é ${dia}.
${perfil ? `Quem publica (área, público, objetivo, tom):\n${perfil}\n` : ''}${rec ? `Começos dos posts mais recentes (não repita esses assuntos nem esses começos):\n${rec}\n` : ''}
Sugira 3 posts diferentes entre si (assunto e formato). Regras:
- Use só o que está no perfil. Não invente números, clientes, resultados nem acontecimentos da vida da pessoa.
- Se depender de uma experiência dela, deixe isso claro no pedido (ex.: "sobre um erro que eu cometi em [projeto]").
- formato: texto, carrossel, fotos, imagem ou video. Prefira texto e carrossel; imagem e video gastam créditos.
- pedido: escrito como a pessoa pediria, em primeira pessoa, com formato e dia (ex.: "Um carrossel com 5 dicas sobre X, para sexta de manhã").
- porque: uma frase dizendo por que essa ideia faz sentido agora para ela (perfil, público, o que já saiu, o dia da semana).
Responda SOMENTE com um JSON neste formato:
{"ideias":[{"titulo":"até 60 caracteres","formato":"texto","pedido":"...","porque":"..."}]}`
}

function ler(saida) {
  const m = String(saida || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('A IA não devolveu as ideias. Tente de novo.')
  let j; try { j = JSON.parse(m[0]) } catch { throw new Error('A IA devolveu um texto que não deu para ler. Tente de novo.') }
  const t = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n)
  const ideias = (Array.isArray(j.ideias) ? j.ideias : []).map(x => ({ titulo: t(x.titulo, 80), formato: FORMATOS.includes(x.formato) ? x.formato : 'texto', pedido: t(x.pedido, 600), porque: t(x.porque, 300) }))
    .filter(x => x.titulo && x.pedido).slice(0, 3)
  if (!ideias.length) throw new Error('A IA não sugeriu nada. Tente de novo.')
  return ideias
}

// as de hoje, se já existem (não gasta nada)
function doDia() { try { const j = JSON.parse(fs.readFileSync(ARQ(), 'utf8')); return j.dia === hoje() ? j : null } catch { return null } }

let rodando = null
function gerar(ag, perguntar) {
  if (rodando) return rodando
  rodando = (async () => {
    const ideias = ler(await perguntar(ag, prompt(), { timeout: 180000 }))
    const j = { dia: hoje(), quando: new Date().toISOString(), ideias }
    fs.writeFileSync(ARQ(), JSON.stringify(j, null, 2), 'utf8'); return j
  })().finally(() => { rodando = null })
  return rodando
}

module.exports = { prompt, ler, doDia, gerar }

// autoteste: node engine/ideias.js
if (require.main === module) {
  const assert = require('assert')
  const r = ler('Aqui: {"ideias":[{"titulo":"A","formato":"podcast","pedido":"Um post","porque":"x"},{"titulo":"","pedido":"y"},{"titulo":"B","formato":"carrossel","pedido":"Um carrossel"}]} ok')
  assert.deepStrictEqual(r.map(x => [x.titulo, x.formato]), [['A', 'texto'], ['B', 'carrossel']])
  assert.throws(() => ler('nada')); assert.throws(() => ler('{"ideias":[]}'))
  assert.ok(prompt().includes('"ideias"'))
  console.log('ideias ok')
}
