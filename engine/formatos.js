'use strict'
// Variedade dos posts: sorteia a estrutura e o tipo de gancho (os nomes estão na skill vynco-legendas),
// sem repetir os dos últimos posts, e junta os ganchos recentes para a IA não copiar o próprio começo.
const fs = require('fs')
const path = require('path')
const C = require('./config.js')

const ESTRUTURAS = ['historia', 'contraria', 'licao', 'bastidor', 'lista', 'antes-depois', 'pergunta', 'micro']
const GANCHOS = ['cena', 'opiniao', 'confissao', 'contraste', 'pergunta', 'frase-curta']
const lerJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return {} } }

// os posts mais novos de workspace/avulsos: primeira linha da legenda e o molde gravado no post.json
function recentes(n = 8) {
  const base = C.ws('avulsos')
  let dirs = []; try { dirs = fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => path.join(base, d.name)) } catch { return [] }
  return dirs.map(d => { try { return { d, t: fs.statSync(path.join(d, 'legenda.txt')).mtimeMs } } catch { return null } }).filter(Boolean)
    .sort((a, b) => b.t - a.t).slice(0, n)
    .map(({ d }) => {
      const gancho = (fs.readFileSync(path.join(d, 'legenda.txt'), 'utf8').split('\n').find(l => l.trim()) || '').trim().slice(0, 140)
      const j = lerJSON(path.join(d, 'post.json'))
      return { gancho, estrutura: j.estrutura || null, tipoGancho: j.gancho || null }
    })
}

// sorteia entre as opções que não apareceram nos últimos `evitar` posts (se todas apareceram, entre todas)
function sortear(opcoes, usadas, evitar, rnd = Math.random) {
  const livres = opcoes.filter(o => !usadas.slice(0, evitar).includes(o))
  const l = livres.length ? livres : opcoes
  return l[Math.floor(rnd() * l.length)]
}

// o trecho que entra nas instruções da IA; `estrutura` fixa (de um modelo, por exemplo) pula o sorteio dela
function bloco({ estrutura = null, rnd } = {}) {
  const r = recentes()
  const e = estrutura || sortear(ESTRUTURAS, r.map(x => x.estrutura), 3, rnd)
  const g = sortear(GANCHOS, r.map(x => x.tipoGancho), 2, rnd)
  const ganchos = r.map(x => x.gancho).filter(Boolean).slice(0, 6)
  return { estrutura: e, gancho: g, texto: `Molde deste post (skill vynco-legendas): estrutura "${e}", gancho do tipo "${g}". Grave os dois no post.json.${ganchos.length ? `\nGanchos dos posts recentes. Não repita o começo nem o jeito de abrir:\n${ganchos.map(x => `- "${x}"`).join('\n')}` : ''}` }
}

module.exports = { ESTRUTURAS, GANCHOS, recentes, sortear, bloco }

// autoteste: node engine/formatos.js
if (require.main === module) {
  const assert = require('assert')
  assert.strictEqual(sortear(['a', 'b', 'c'], ['a', 'b'], 3, () => 0), 'c')
  assert.strictEqual(sortear(['a', 'b'], ['a', 'b'], 2, () => 0.99), 'b')   // tudo usado: sorteia entre todas
  const b = bloco({ estrutura: 'licao', rnd: () => 0 })
  assert.strictEqual(b.estrutura, 'licao'); assert.ok(GANCHOS.includes(b.gancho)); assert.ok(b.texto.includes('"licao"'))
  console.log('formatos ok ·', recentes().length, 'posts recentes lidos')
}
