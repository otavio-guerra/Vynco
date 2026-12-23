'use strict'
// Traz as candidaturas do career-ops (github.com/career-ops-hq/career-ops) para Vagas. Só leitura: o Vynco nunca escreve lá.
const fs = require('fs')
const os = require('os')
const path = require('path')
const C = require('./config.js')

// ao lado da pasta do Vynco, na pasta do usuário, ou onde "careerOps" do engine.config.json disser
function pasta() {
  const cfg = C.load().careerOps
  const l = [cfg, path.join(C.ROOT, '..', 'career-ops'), path.join(os.homedir(), 'career-ops'), path.join(os.homedir(), 'career-ops-data')].filter(Boolean)
  return l.find(p => fs.existsSync(path.join(p, 'data', 'applications.md'))) || null
}
// estados de templates/states.yml → colunas do Vynco; descartadas não entram, só atualizam uma que já veio
const ESTADO = { evaluated: 'salva', speculative: 'salva', applied: 'enviada', responded: 'enviada', assessment: 'entrevista', interview: 'entrevista', offer: 'proposta', hired: 'proposta', rejected: 'recusada', discarded: 'desisti', skip: 'desisti' }

function lerTabela(md) {
  const linhas = md.split(/\r?\n/).filter(l => l.startsWith('|')).map(l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => x.replace(/\\\|/g, '|').trim()))
  const cab = (linhas.shift() || []).map(x => x.toLowerCase())
  if (!cab.includes('company') || !cab.includes('status')) throw new Error('Não entendi a lista do career-ops (data/applications.md).')
  return linhas.filter(l => l.length === cab.length && !/^[-: ]+$/.test(l[0])).map(l => Object.fromEntries(cab.map((k, i) => [k, l[i]])))
}

// junta na lista do Vynco: não duplica e não desfaz o que você mudou aqui (só atualiza quando mudou LÁ)
function juntar(atual, linhas) {
  const chave = (v, e) => `${v}|${e}`.toLowerCase().replace(/\s+/g, ' ')
  let novas = 0, atualizadas = 0
  for (const r of linhas) {
    const la = String(r.status).replace(/\*/g, '').toLowerCase(), estado = ESTADO[la]; if (!estado || !r.role) continue
    const vaga = r.role.slice(0, 140), empresa = r.company.slice(0, 100)
    const link = (/https?:\/\/[^\s)\]>]+/.exec(r.url || '') || [''])[0].slice(0, 500)
    const c = atual.find(x => (link && x.link === link) || chave(x.vaga, x.empresa) === chave(vaga, empresa))
    if (c) {
      if (c.careerOps !== la) { if (c.careerOps || c.estado === 'salva') { if (c.estado !== estado) { c.estado = estado; c.mudou = new Date().toISOString(); atualizadas++ } } c.careerOps = la }
      continue
    }
    if (estado === 'desisti' || (estado === 'salva' && /^skip\b/i.test(r.notes || ''))) continue   // o próprio career-ops recomendou pular
    const nota = parseFloat(r.score), d = new Date(`${r.date}T12:00:00`)
    atual.push({ id: 'co' + Date.now().toString(36) + novas, vaga, empresa, link, nota: nota >= 0 ? Math.min(10, Math.round(nota * 2)) : null, quando: (isNaN(d) ? new Date() : d).toISOString(), estado, anotacao: (r.notes || '').slice(0, 1000), careerOps: la })
    novas++
  }
  atual.sort((a, b) => String(b.quando).localeCompare(String(a.quando)))
  return { novas, atualizadas }
}

function trazer(atual) {
  const p = pasta(); if (!p) throw new Error('Não achei o career-ops. Deixe a pasta dele ao lado da pasta do Vynco ou escreva o caminho em "careerOps", no config/engine.config.json.')
  return juntar(atual, lerTabela(fs.readFileSync(path.join(p, 'data', 'applications.md'), 'utf8')))
}
// kits de candidatura prontos (output/NNN-empresa-application-kit.md): só os que o career-ops ainda não marcou como enviados
function lerKit(md, hoje = new Date()) {
  const h1 = (/^# (.+)$/m.exec(md) || [, ''])[1].replace(/\s*\((?:rascunho|draft)[^)]*\)\s*$/i, ''), corte = h1.indexOf(' — ')
  const dl = md.split('\n').filter(l => /inscri|prazo|encerra|deadline/i.test(l)).map(l => /(\d{2})\/(\d{2})\/(\d{4})/.exec(l)).find(Boolean)
  return { empresa: (corte < 0 ? '' : h1.slice(0, corte)).slice(0, 100), vaga: (corte < 0 ? h1 : h1.slice(corte + 3)).slice(0, 140), link: (/https?:\/\/[^\s)>\]]+/.exec(md) || [''])[0].slice(0, 500),
    prazo: dl ? dl[0] : null, vencido: !!dl && new Date(+dl[3], dl[2] - 1, +dl[1], 23, 59, 59) < hoje,
    carta: (/^## (?:Carta|Cover letter|Short cover message)[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/im.exec(md) || [, ''])[1].trim().replace(/\n\n\([^()]*\)$/, ''), texto: md.replace(/^# .*\n+/, '').replace(/\*\*/g, '').replace(/^#+ /gm, '').trim().slice(0, 12000) }
}
// fila de vagas que a busca achou e ninguém avaliou: "- [ ] link | empresa | vaga"
const lerFila = md => md.split(/\r?\n/).map(l => /^- \[ \] (https?:\/\/\S+)(?: \| ([^|]*))?(?: \| (.*))?$/.exec(l)).filter(Boolean)
  .map(m => ({ link: m[1].slice(0, 500), empresa: (m[2] || '').trim().slice(0, 100), vaga: (m[3] || 'Vaga').replace(/\s+/g, ' ').trim().slice(0, 140) }))
function painel() {
  const p = pasta(); if (!p) return null
  const ler = (...a) => { try { return fs.readFileSync(path.join(p, ...a), 'utf8').replace(/\r\n/g, '\n') } catch { return '' } }
  let situacao = {}; try { situacao = Object.fromEntries(lerTabela(ler('data', 'applications.md')).map(r => [+r['#'], String(r.status).replace(/\*/g, '').toLowerCase()])) } catch { }
  let arqs = []; try { arqs = fs.readdirSync(path.join(p, 'output')).filter(f => /^\d+-.*application-kit\.md$/i.test(f)) } catch { }
  return { kits: arqs.filter(f => !situacao[parseInt(f)] || ESTADO[situacao[parseInt(f)]] === 'salva').map(f => ({ id: f, ...lerKit(ler('output', f)) })).filter(k => k.vaga), vagas: lerFila(ler('data', 'pipeline.md')).slice(0, 300) }
}
module.exports = { pasta, lerTabela, juntar, trazer, painel }

// autoteste: node engine/carreira.js
if (require.main === module) {
  const assert = require('assert')
  const md = s => `# T\n\n| # | Date | Company | Role | Score | Status | PDF | Report | Notes | URL |\n|---|---|---|---|---|---|---|---|---|---|\n| 1 | 2026-12-17 | A | UI \\| UX | 4.0/5 | ${s} | x | y | Apply: ok | https://a.com/1 |\n| 2 | 2026-12-16 | B | PD | 2.0/5 | Evaluated | x | y | Skip: não | https://b.com/2 |\n`
  const l = [], t = s => juntar(l, lerTabela(md(s)))
  assert.deepStrictEqual(t('Evaluated'), { novas: 1, atualizadas: 0 })
  assert.deepStrictEqual([l[0].vaga, l[0].nota, l[0].estado, l[0].link], ['UI | UX', 8, 'salva', 'https://a.com/1'])
  l[0].estado = 'entrevista'; assert.deepStrictEqual(t('Evaluated'), { novas: 0, atualizadas: 0 }); assert.strictEqual(l[0].estado, 'entrevista')
  assert.deepStrictEqual(t('Rejected'), { novas: 0, atualizadas: 1 }); assert.strictEqual(l[0].estado, 'recusada')
  assert.throws(() => lerTabela('nada'))
  const k = lerKit('# Loja X — UI | UX (Pleno) (rascunho, não enviado)\n\nVaga: https://a.com/1\n\n- **Inscrições só até 21/12/2026.**\n\n## Carta (português)\n\nOlá,\n\nEu.\n\n## Respostas\n\n- x', new Date(2026, 11, 22))
  assert.deepStrictEqual([k.empresa, k.vaga, k.link, k.prazo, k.vencido, k.carta], ['Loja X', 'UI | UX (Pleno)', 'https://a.com/1', '21/12/2026', true, 'Olá,\n\nEu.'])
  const k2 = lerKit('# B — PD\n\nEnviado em 01/01/2020\n\n## Short cover message (English)\n\nHi\n\n(Nota para você.)', new Date(2026, 11, 22)); assert.deepStrictEqual([k2.vencido, k2.carta], [false, 'Hi'])
  assert.deepStrictEqual(lerFila('- [ ] https://a.com/1 | A | UI | UX  Pleno\n- [x] #1 | https://b.com | B | C\n- [ ] https://c.com/2'), [{ link: 'https://a.com/1', empresa: 'A', vaga: 'UI | UX Pleno' }, { link: 'https://c.com/2', empresa: '', vaga: 'Vaga' }])
  console.log('carreira ok ·', pasta() ? 'career-ops encontrado' : 'career-ops não encontrado')
}
