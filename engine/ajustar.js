'use strict'
// Ajustar o texto de um post com a IA, sem tocar em arquivo: entra o texto, sai o texto novo (ou 3 ganchos).
// Quem salva é a pessoa, no editor; salvar tira a aprovação, como qualquer edição.
const fs = require('fs')
const C = require('./config.js')
const { ESTRUTURAS } = require('./formatos.js')

const ACOES = {
  curto: 'Deixe o post com no máximo metade do tamanho. Mantenha o gancho e a ideia principal; corte o que repete.',
  pessoal: 'Deixe o post mais pessoal: primeira pessoa, voz própria, um detalhe concreto. Não invente fatos: se faltar um detalhe, deixe entre colchetes para a pessoa completar, como [conte aqui o que aconteceu].',
  claro: 'Deixe o post mais claro e direto: frases curtas, uma ideia por parágrafo, sem jargão. Corrija o português.',
  estrutura: e => `Reescreva o post com a estrutura "${e}" da skill vynco-legendas (história: cena, conflito e virada; contrária: o que todo mundo diz e o seu contraponto; lição: erro, aprendizado e o que faria diferente; bastidor: como você faz, com um detalhe de quem faz; lista: 3 a 5 itens numerados; antes-depois: como era, o que mudou e como ficou; pergunta: dilema curto e pergunta aberta; micro: 2 a 4 linhas, uma ideia só). Mantenha os fatos do original.`,
  ganchos: 'Escreva 3 ganchos novos para este post (a primeira linha, até 140 caracteres), cada um de um tipo: uma cena, uma opinião firme e um contraste. Não comece com "Você sabia" nem "Hoje quero falar".',
}

function prompt(texto, acao, rnd = Math.random) {
  if (!ACOES[acao]) throw new Error('ajuste desconhecido')
  const perfil = (() => { try { return fs.readFileSync(C.ws('perfil.md'), 'utf8').slice(0, 4000) } catch { return '' } })()
  const outra = ESTRUTURAS[Math.floor(rnd() * ESTRUTURAS.length)]
  const pedido = typeof ACOES[acao] === 'function' ? ACOES[acao](outra) : ACOES[acao]
  const saida = acao === 'ganchos' ? '{"ganchos": ["...", "...", "..."]}' : '{"texto": "o post inteiro, já ajustado"}'
  return { estrutura: acao === 'estrutura' ? outra : null, texto: `Você ajusta posts do LinkedIn. Português do Brasil.${perfil ? `\nQuem publica (tom, público, área):\n${perfil}` : ''}
Regras: não invente números, datas, falas, clientes nem resultados; até 1.300 caracteres; no máximo 2 emojis; mantenha as hashtags do fim se houver.
O que fazer: ${pedido}
O post atual:
"""
${texto}
"""
Responda SOMENTE com um JSON neste formato, sem nada antes ou depois: ${saida}` }
}

// lê o JSON da resposta (a IA às vezes escreve algo em volta)
function ler(saida, acao) {
  const m = String(saida || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('A IA não devolveu o texto. Tente de novo.')
  let j; try { j = JSON.parse(m[0]) } catch { throw new Error('A IA devolveu um texto que não deu para ler. Tente de novo.') }
  if (acao === 'ganchos') {
    const g = (Array.isArray(j.ganchos) ? j.ganchos : []).map(x => String(x || '').trim().slice(0, 200)).filter(Boolean).slice(0, 3)
    if (!g.length) throw new Error('A IA não sugeriu ganchos. Tente de novo.'); return { ganchos: g }
  }
  const t = String(j.texto || '').trim(); if (t.length < 10) throw new Error('A IA devolveu um texto vazio. Tente de novo.')
  return { texto: t.slice(0, 3000) }
}

async function ajustar(ag, perguntar, texto, acao) {
  texto = String(texto || '').trim(); if (texto.length < 20) throw new Error('Escreva um pouco do post antes de pedir ajuste.')
  if (texto.length > 3000) throw new Error('O texto passou de 3.000 caracteres.')
  const p = prompt(texto, acao)
  return { ...ler(await perguntar(ag, p.texto, { timeout: 180000 }), acao), estrutura: p.estrutura }
}

module.exports = { ACOES, prompt, ler, ajustar }

// autoteste: node engine/ajustar.js
if (require.main === module) {
  const assert = require('assert')
  assert.deepStrictEqual(ler('Claro! {"texto": "Um post bem ajustado aqui."} fim', 'curto'), { texto: 'Um post bem ajustado aqui.' })
  assert.deepStrictEqual(ler('{"ganchos": ["a", " ", "b", "c", "d"]}', 'ganchos'), { ganchos: ['a', 'b', 'c'] })
  assert.throws(() => ler('sem json', 'curto')); assert.throws(() => ler('{"texto": ""}', 'claro')); assert.throws(() => prompt('x', 'apagar'))
  assert.ok(prompt('texto do post', 'estrutura', () => 0).texto.includes('"historia"'))
  console.log('ajustar ok')
}
