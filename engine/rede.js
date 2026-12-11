'use strict'
// Rede: conexões e vagas sugeridas pela sua IA a partir do perfil.
// A API do LinkedIn não dá acesso a busca de pessoas, conexões nem vagas para apps comuns, e automatizar isso viola
// os termos do LinkedIn. Então: a IA pesquisa na web (só leitura), sugere TIPOS de pessoas (nunca nomes inventados)
// com a busca pronta para abrir no próprio LinkedIn, e lista vagas públicas cujo link é conferido antes de aparecer.
// Convites e candidaturas são sempre feitos pela pessoa.
const fs = require('fs')
const path = require('path')
const C = require('./config.js')
const PERFIS = require('./perfis.js')

const arq = id => path.join(C.ws('perfis'), id, 'rede.json')
const ler = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return d } }
const txt = (v, n = 300) => String(v ?? '').trim().slice(0, n)
const longos = (v, n) => (Array.isArray(v) ? v : []).map(x => txt(x, 320)).filter(Boolean).slice(0, n)
const lista = (v, n) => (Array.isArray(v) ? v : []).map(x => txt(x, 140)).filter(Boolean).slice(0, n)
const buscaPessoas = q => 'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent(q)
const buscaVagas = (q, local) => 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(q) + (local ? '&location=' + encodeURIComponent(local) : '')

function carregar(id) { return ler(arq(id), { conexoes: [], seguir: [], vagas: [], prefs: {} }) }

function prompt(p, tipo, prefs) {
  const vagas = tipo !== 'conexoes'
  return `Você vai ajudar uma pessoa a crescer no LinkedIn. Responda em português do Brasil.

${PERFIS.resumo(p)}
Preferências para vagas: local "${prefs.local || 'não informado'}", modalidade "${prefs.modalidade || 'qualquer'}", senioridade "${prefs.senioridade || 'não informada'}".

Tarefa:
1. CONEXÕES: sugira de 6 a 8 TIPOS de pessoas para ela se conectar (cargos ou perfis, nunca nomes de pessoas reais), por que cada tipo ajuda o objetivo dela, as palavras-chave para buscar no LinkedIn e uma mensagem de convite curta (até 200 caracteres), no tom do perfil, sem prometer nada que ela não informou. Sugira também até 5 comunidades, eventos recorrentes ou hashtags para seguir na área dela.
${vagas ? `2. VAGAS: pesquise na web vagas publicadas nos últimos 30 dias que combinem com a área, o objetivo, o local, a modalidade e a senioridade. Inclua só vagas cuja página você realmente abriu, com o link direto da vaga. Até 8. Para cada vaga, leia a página e preencha o que estiver escrito nela: nível, tipo de contrato (CLT, PJ, estágio, freelance...), faixa salarial (só se a vaga mostrar; senão deixe vazio), até 4 requisitos principais, até 3 diferenciais ou benefícios, como se candidatar e o site onde a vaga está. Em "combina" diga, olhando o perfil, o que a pessoa já tem para a vaga; em "falta" o que talvez falte (seja honesto e curto). Não invente vagas, empresas, salários, requisitos nem links: campo que a página não mostra fica vazio. Se não achar nenhuma, devolva a lista vazia.` : ''}

Responda SOMENTE com um bloco JSON neste formato:
{"conexoes": [{"perfil": "", "por_que": "", "busca": "", "convite": ""}], "seguir": [{"nome": "", "tipo": "comunidade|evento|hashtag", "por_que": ""}]${vagas ? ', "vagas": [{"titulo": "", "empresa": "", "local": "", "modalidade": "", "link": "", "por_que": "", "publicada": "", "nivel": "", "contrato": "", "salario": "", "requisitos": [""], "diferenciais": [""], "combina": "", "falta": "", "candidatura": "", "fonte": ""}]' : ''}}`
}

// confere cada link de vaga: some o que não existe (404, 410, endereço inválido); fica marcado o que o site não deixa conferir
// O link vem da IA, que leu páginas da web: só conferimos endereços públicos (nunca o roteador, a rede de casa ou este computador),
// e cada redirecionamento passa pela mesma checagem.
const PRIVADO = [/^0\./, /^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./, /^(::1?|fc|fd|fe80:)/i, /^::ffff:(10|127|192\.168|169\.254)\./i]
async function publico(u) {
  let url; try { url = new URL(u) } catch { return false }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) return false
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (/^localhost$|\.local$|\.internal$|\.lan$|\.home$/i.test(host)) return false
  try { const ips = await require('dns').promises.lookup(host, { all: true }); return ips.length > 0 && ips.every(a => !PRIVADO.some(r => r.test(a.address))) } catch { return false }
}
async function conferir(link) {
  if (!/^https?:\/\/[^\s"<>]+$/i.test(link || '')) return 'invalido'
  try {
    let atual = link
    for (let i = 0; i < 5; i++) {
      if (!(await publico(atual))) return 'invalido'
      const r = await fetch(atual, { redirect: 'manual', signal: AbortSignal.timeout(9000), headers: { 'User-Agent': 'Mozilla/5.0 (Vynco)' } })
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { atual = new URL(r.headers.get('location'), atual).href; continue }
      if (r.status < 400) return 'ok'
      return [404, 410].includes(r.status) ? 'quebrado' : 'bloqueado'   // 403, 429 e o 999 do LinkedIn: o site barra robôs
    }
    return 'bloqueado'
  } catch { return 'quebrado' }
}

let JOB = null
function buscar(id, agente, perguntar, { tipo = 'ambos', local = '', modalidade = '', senioridade = '', auto = false } = {}) {
  if (JOB && JOB.estado === 'rodando') throw new Error('Já tem uma busca em andamento.')
  const p = PERFIS.carregar(id)
  if (!p.area && !p.temas.length && !p.sobre) throw new Error('Conte a sua área no Perfil antes: é dela que saem as sugestões.')
  const prefs = { local: txt(local, 80), modalidade: txt(modalidade, 40), senioridade: txt(senioridade || p.nivel, 40) }
  JOB = { id, tipo, estado: 'rodando', inicio: Date.now() }
  const J = JOB
  perguntar(agente, prompt(p, tipo, prefs), { timeout: 420000 }).then(async saida => {
    const r = PERFIS.extrairJSON(saida), antes = carregar(id)
    const conexoes = (r.conexoes || []).slice(0, 10).map(c => ({ perfil: txt(c.perfil, 120), por_que: txt(c.por_que), busca: txt(c.busca, 120), convite: txt(c.convite, 300) })).filter(c => c.perfil)
      .map(c => ({ ...c, url: buscaPessoas(c.busca || c.perfil) }))
    const seguir = (r.seguir || []).slice(0, 6).map(s => ({ nome: txt(s.nome, 100), tipo: txt(s.tipo, 20), por_que: txt(s.por_que, 200) })).filter(s => s.nome)
    let vagas = antes.vagas, descartadas = 0
    if (tipo !== 'conexoes') {
      const brutas = (r.vagas || []).slice(0, 10).map(v => ({ titulo: txt(v.titulo, 140), empresa: txt(v.empresa, 100), local: txt(v.local, 100), modalidade: txt(v.modalidade, 40), link: txt(v.link, 600), por_que: txt(v.por_que), publicada: txt(v.publicada, 40), nivel: txt(v.nivel, 40), contrato: txt(v.contrato, 40), salario: txt(v.salario, 80), requisitos: lista(v.requisitos, 4), diferenciais: lista(v.diferenciais, 3), combina: txt(v.combina), falta: txt(v.falta), candidatura: txt(v.candidatura, 200), fonte: txt(v.fonte, 60) })).filter(v => v.titulo && v.link)
      const marcas = await Promise.all(brutas.map(v => conferir(v.link)))
      vagas = brutas.map((v, i) => ({ ...v, conferido: marcas[i] === 'ok' })).filter((v, i) => !['quebrado', 'invalido'].includes(marcas[i]))
      descartadas = brutas.length - vagas.length
    }
    const termo = p.area || p.temas[0] || ''
    const dados = { auto: !!auto, conexoes: tipo === 'vagas' ? antes.conexoes : conexoes, seguir: tipo === 'vagas' ? antes.seguir : seguir, vagas, descartadas, prefs, maisVagas: buscaVagas(termo, prefs.local), agente, quando: new Date().toISOString() }
    fs.mkdirSync(path.dirname(arq(id)), { recursive: true }); fs.writeFileSync(arq(id), JSON.stringify(dados, null, 2), 'utf8')
    Object.assign(J, { estado: 'pronto' })
  }).catch(e => Object.assign(J, { estado: 'falhou', erro: e.message }))
  return { estado: 'rodando' }
}
// ---------------------------------------------------------------- convites que você mandou
// O Vynco não lê nem envia nada no LinkedIn: a pessoa manda o convite lá e anota aqui, para acompanhar quem aceitou
// e lembrar de retirar os convites parados (muitos convites sem resposta pesam contra a conta).
const arqConv = id => path.join(C.ws('perfis'), id, 'convites.json')
const ESTADOS = ['enviado', 'aceito', 'conversando', 'sem-resposta', 'retirado']
const convites = id => ler(arqConv(id), [])
function anotarConvite(id, b = {}) {
  const l = convites(id)
  if (b.acao === 'add') {
    const quem = txt(b.quem, 120); if (!quem) throw new Error('Diga para quem você mandou (o nome ou o cargo).')
    l.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), quem, sugestao: txt(b.sugestao, 120), nota: Number.isInteger(b.nota) ? Math.max(0, Math.min(10, b.nota)) : null, quando: new Date().toISOString(), estado: 'enviado' })
  } else {
    const c = l.find(x => x.id === b.id); if (!c) throw new Error('convite não encontrado')
    if (b.acao === 'estado') { if (!ESTADOS.includes(b.estado)) throw new Error('estado desconhecido'); c.estado = b.estado; c.mudou = new Date().toISOString() }
    else if (b.acao === 'remover') l.splice(l.indexOf(c), 1)
    else throw new Error('ação desconhecida')
  }
  fs.mkdirSync(path.dirname(arqConv(id)), { recursive: true }); fs.writeFileSync(arqConv(id), JSON.stringify(l.slice(0, 1000), null, 2), 'utf8')
  return l
}
// ---------------------------------------------------------------- candidaturas que você mandou
// Mesma ideia dos convites: a pessoa se candidata no site da vaga e anota aqui para acompanhar.
const arqCand = id => path.join(C.ws('perfis'), id, 'candidaturas.json')
const ESTADOS_CAND = ['salva', 'enviada', 'entrevista', 'proposta', 'recusada', 'sem-resposta', 'desisti']
const candidaturas = id => ler(arqCand(id), [])
function anotarCandidatura(id, b = {}) {
  const l = candidaturas(id)
  if (b.acao === 'add') {
    const vaga = txt(b.vaga, 140); if (!vaga) throw new Error('Diga qual é a vaga.')
    const link = /^https?:\/\//i.test(String(b.link || '')) ? txt(b.link, 500) : ''
    l.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), vaga, empresa: txt(b.empresa, 100), link, nota: Number.isInteger(b.nota) ? Math.max(0, Math.min(10, b.nota)) : null, quando: new Date().toISOString(), estado: b.estado === 'salva' ? 'salva' : 'enviada' })
  } else {
    const c = l.find(x => x.id === b.id); if (!c) throw new Error('candidatura não encontrada')
    if (b.acao === 'estado') { if (!ESTADOS_CAND.includes(b.estado)) throw new Error('estado desconhecido'); c.estado = b.estado; c.mudou = new Date().toISOString() }
    else if (b.acao === 'anotacao') c.anotacao = txt(b.texto, 1000)   // suas anotações sobre a vaga (só ficam no seu PC)
    else if (b.acao === 'remover') l.splice(l.indexOf(c), 1)
    else throw new Error('ação desconhecida')
  }
  fs.mkdirSync(path.dirname(arqCand(id)), { recursive: true }); fs.writeFileSync(arqCand(id), JSON.stringify(l.slice(0, 1000), null, 2), 'utf8')
  return l
}
const estado = () => JOB && { id: JOB.id, tipo: JOB.tipo, estado: JOB.estado, erro: JOB.erro, inicio: JOB.inicio }

// ---------------------------------------------------------------- preparar uma candidatura (a IA ajuda, a pessoa envia)
// Sai só do perfil e da vaga: nada de experiência inventada. O que faltar no perfil vira um aviso, não um texto falso.
function preparar(id, agente, perguntar, b = {}) {
  if (JOB && JOB.estado === 'rodando') throw new Error('A sua IA já está trabalhando na Rede. Espere terminar.')
  const l = candidaturas(id), c = l.find(x => x.id === b.id); if (!c) throw new Error('candidatura não encontrada')
  const p = PERFIS.carregar(id)
  if (!p.area && !p.sobre) throw new Error('Conte a sua área e um pouco sobre você em Estratégia antes.')
  const v = (carregar(id).vagas || []).find(x => x.titulo === c.vaga && (x.empresa || '') === (c.empresa || '')) || {}
  const det = [v.local && `Local: ${v.local}`, v.modalidade && `Modalidade: ${v.modalidade}`, v.nivel && `Nível: ${v.nivel}`, (v.requisitos || []).length && `Requisitos: ${v.requisitos.join('; ')}`, (v.diferenciais || []).length && `Diferenciais: ${v.diferenciais.join('; ')}`, v.por_que && `Resumo: ${v.por_que}`].filter(Boolean).join('\n')
  const pr = `Ajude uma pessoa a se preparar para uma vaga. Responda em português do Brasil.

${PERFIS.resumo(p)}

Vaga: "${c.vaga}"${c.empresa ? ` na empresa "${c.empresa}"` : ''}.
${det || 'Sem mais detalhes da vaga.'}

Regras: use SÓ o que está no perfil acima. Não invente experiência, empresas, números, cursos nem resultados. Se faltar algo importante no perfil para esta vaga, diga o que falta em "falta" em vez de inventar.

Responda só com JSON:
{"resumo": "um parágrafo curto do perfil da pessoa adaptado a esta vaga", "carta": ["de 3 a 5 pontos para a carta ou a mensagem para quem recruta"], "perguntas": ["de 3 a 5 perguntas que a pessoa pode fazer na entrevista"], "falta": ["o que falta no perfil para esta vaga (pode ser vazio)"]}`
  JOB = { id, tipo: 'preparar', estado: 'rodando', inicio: Date.now() }
  const J = JOB
  perguntar(agente, pr, { timeout: 300000 }).then(saida => {
    const r = PERFIS.extrairJSON(saida), l2 = candidaturas(id), c2 = l2.find(x => x.id === b.id)
    if (!c2) throw new Error('A candidatura foi apagada.')
    c2.prep = { resumo: txt(r.resumo, 900), carta: longos(r.carta, 6), perguntas: longos(r.perguntas, 6), falta: longos(r.falta, 5), quando: new Date().toISOString() }
    if (!c2.prep.resumo && !c2.prep.carta.length) throw new Error('A IA não devolveu a preparação. Tente de novo.')
    fs.writeFileSync(arqCand(id), JSON.stringify(l2, null, 2), 'utf8')
    Object.assign(J, { estado: 'pronto' })
  }).catch(e => Object.assign(J, { estado: 'falhou', erro: e.message }))
  return { estado: 'rodando' }
}

module.exports = { carregar, buscar, preparar, estado, conferir, buscaPessoas, buscaVagas, convites, anotarConvite, candidaturas, anotarCandidatura }
