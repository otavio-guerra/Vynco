'use strict'
// Números dos posts, lidos da planilha que o próprio LinkedIn exporta (Análises → Exportar).
// A API do LinkedIn não libera isso para apps comuns, e o Vynco não entra na conta da pessoa para copiar da tela.
// No automático, o Vynco procura planilhas novas na pasta Downloads: a pessoa só clica em Exportar.
// Teste: node engine/numeros.js
const fs = require('fs')
const os = require('os')
const path = require('path')
const zlib = require('zlib')
const C = require('./config.js')
const J = require('./json.js')
const RES = require('./resultados.js')

const ARQ = () => C.ws('numeros.json')
const NOME = /^(Content|AggregateAnalytics)_.*\.xlsx$/i, MAX = 10e6
// shortcut: só a Downloads padrão do sistema, ler a pasta do registro do Windows se alguém a mudou de lugar
const PASTA = () => path.join(os.homedir(), 'Downloads')

// ---------------------------------------------------------------- .xlsx (um zip com XML dentro)
function abrirZip(b) {
  let f = b.length - 22; while (f >= 0 && b.readUInt32LE(f) !== 0x06054b50) f--
  if (f < 0) throw new Error('Esse arquivo não é uma planilha do Excel (.xlsx).')
  const r = {}; let p = b.readUInt32LE(f + 16)
  for (let n = b.readUInt16LE(f + 10); n > 0; n--) {
    const met = b.readUInt16LE(p + 10), tam = b.readUInt32LE(p + 20), ln = b.readUInt16LE(p + 28), loc = b.readUInt32LE(p + 42)
    const nome = b.toString('utf8', p + 46, p + 46 + ln)
    if (/^xl\/(sharedStrings|worksheets\/[^/]+)\.xml$/.test(nome)) {
      const ini = loc + 30 + b.readUInt16LE(loc + 26) + b.readUInt16LE(loc + 28), d = b.subarray(ini, ini + tam)
      r[nome] = (met ? zlib.inflateRawSync(d, { maxOutputLength: 5e7 }) : d).toString('utf8').replace(/<(\/?)\w+:/g, '<$1')
    }
    p += 46 + ln + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32)
  }
  return r
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const texto = x => [...x.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map(m => m[1]).join('').replace(/&(\w+);/g, (m, e) => ENT[e] || m)
const coluna = s => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0)
function abas(b) {
  const z = abrirZip(b), ss = [...(z['xl/sharedStrings.xml'] || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => texto(m[1]))
  return Object.keys(z).filter(n => n.includes('worksheets')).map(n => [...z[n].matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)].map(l => {
    const lin = []; let c = 0
    for (const m of (l[1] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /\br="([A-Z]+)/.exec(m[1]), t = (/\bt="(\w+)"/.exec(m[1]) || [])[1], v = (/<v[^>]*>([^<]*)<\/v>/.exec(m[2] || '') || [])[1]
      c = ref ? coluna(ref[1]) : c + 1
      lin[c] = t === 's' ? ss[+v] || '' : t === 'inlineStr' ? texto(m[2] || '') : v || ''
    }
    return lin
  }))
}

// ---------------------------------------------------------------- posts da planilha
// só o nome exato da coluna: "Impressões (na rede)" e "Engajamentos no botão personalizado" são outra coisa
const METRICAS = [['impressoes', /^(impress|exibi)\S*$/i], ['interacoes', /^(engag|engaj|intera)\S*$/i], ['reacoes', /^rea[cç]/i], ['comentarios', /^coment|^comment/i], ['compartilhamentos', /^(repost|share|compartilh)/i]]
const LINK = /linkedin\.com\/\S*?(?:activity|share|ugcPost)(?::|%3A|-)(\d{15,20})/i
const numero = v => { const s = String(v ?? '').trim(); return /^\d{1,3}([.,]\d{3})+$/.test(s) ? +s.replace(/\D/g, '') : s && isFinite(s) ? Math.round(+s) : null }
// as duas tabelas (por interações e por impressões) ficam lado a lado: cada link vale até o próximo link da linha
function posts(b) {
  const r = {}
  for (const linhas of abas(b)) {
    let cab = []
    for (const lin of linhas) {
      const links = []; lin.forEach((v, c) => { const m = LINK.exec(v); if (m) links.push([c, m[1]]) })
      if (!links.length) { const n = []; lin.forEach((v, c) => { const m = METRICAS.find(([, re]) => re.test(String(v).trim())); if (m) n[c] = m[0] }); if (n.length) cab = n; continue }
      links.forEach(([c0, id], k) => cab.forEach((met, c) => {
        if (c <= c0 || c >= (links[k + 1] || [Infinity])[0]) return
        const n = numero(lin[c]); if (n != null) { const p = r[id] = r[id] || {}; p[met] = Math.max(p[met] || 0, n) }
      }))
    }
  }
  return r
}

// ---------------------------------------------------------------- ligar ao post do Vynco
// O link da planilha traz o id da atividade e o Vynco guarda o id do post. Os dois começam pela hora em que nasceram, então se acham por ela.
const nasceu = id => Number(BigInt(id) >> 22n)
function ligar(lidos, publicados) {
  const pub = publicados.map(p => ({ chave: p.chave, id: (/(\d{15,20})$/.exec(p.post || '') || [])[1] })).filter(p => p.id), r = {}; let fora = 0
  for (const [id, m] of Object.entries(lidos)) {
    const perto = pub.map(p => [p.id === id ? -1 : Math.abs(nasceu(p.id) - nasceu(id)), p]).sort((a, b) => a[0] - b[0])[0]
    if (perto && perto[0] < 60000) r[perto[1].chave] = m; else fora++
  }
  return { ligados: r, fora }
}

const estado = () => { const e = J.ler(ARQ(), {}); return { auto: !!e.auto, ultima: e.ultima || null, erro: e.erro || null, pasta: PASTA() } }
function importar(b, publicados, arquivo = '') {
  let lidos; try { lidos = posts(b) } catch (e) { throw new Error(/planilha/.test(e.message) ? e.message : 'Não consegui ler essa planilha. Exporte de novo no LinkedIn.') }
  const total = Object.keys(lidos).length
  if (!total) throw new Error('Não achei posts nessa planilha. Use a exportação das análises de posts do seu perfil no LinkedIn.')
  const { ligados, fora } = ligar(lidos, publicados)
  RES.importar(ligados)
  const ultima = { quando: new Date().toISOString(), arquivo: path.basename(arquivo), total, ligados: Object.keys(ligados).length, fora }
  J.gravar(ARQ(), { ...J.ler(ARQ(), {}), ultima, erro: null })
  return ultima
}
function automatico(ligado) { J.gravar(ARQ(), { ...J.ler(ARQ(), {}), auto: !!ligado, erro: null }); return estado() }
// planilha mais nova da Downloads que ainda não foi lida
function varrer(publicados, pasta = PASTA()) {
  const e = J.ler(ARQ(), {}); if (!e.auto) return null
  let l; try { l = fs.readdirSync(pasta).filter(n => NOME.test(n)).map(n => ({ n, s: fs.statSync(path.join(pasta, n)) })) } catch { return null }
  const novas = l.filter(x => x.s.mtimeMs > (e.visto || 0) && x.s.size <= MAX).sort((a, b) => a.s.mtimeMs - b.s.mtimeMs)
  let r = null
  for (const x of novas) {
    let erro = null; try { r = importar(fs.readFileSync(path.join(pasta, x.n)), typeof publicados === 'function' ? publicados() : publicados, x.n) } catch (err) { erro = `${x.n}: ${err.message}` }
    J.gravar(ARQ(), { ...J.ler(ARQ(), {}), visto: x.s.mtimeMs, erro })
  }
  return r
}
const receber = req => new Promise((ok, no) => {
  const l = []; let n = 0
  req.on('data', c => { n += c.length; if (n > MAX) { no(new Error('Planilha grande demais (o limite é 10 MB).')); req.destroy() } else l.push(c) })
  req.on('end', () => ok(Buffer.concat(l))); req.on('error', no)
})

module.exports = { importar, automatico, varrer, estado, receber }

// ---------------------------------------------------------------- teste: uma planilha montada aqui, no formato do LinkedIn
if (require.main === module) {
  const A = require('assert'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-num-')); C.ws = (...p) => path.join(dir, 'ws', ...p)
  const zip = arqs => {
    const loc = [], cen = []; let pos = 0
    for (const [nome, txt] of Object.entries(arqs)) {
      const n = Buffer.from(nome), d = zlib.deflateRawSync(Buffer.from(txt)), h = Buffer.alloc(30), c = Buffer.alloc(46)
      h.writeUInt32LE(0x04034b50); h.writeUInt16LE(8, 8); h.writeUInt32LE(d.length, 18); h.writeUInt16LE(n.length, 26)
      c.writeUInt32LE(0x02014b50); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(pos, 42)
      loc.push(h, n, d); cen.push(c, n); pos += 30 + n.length + d.length
    }
    const cd = Buffer.concat(cen), f = Buffer.alloc(22); f.writeUInt32LE(0x06054b50); f.writeUInt16LE(Object.keys(arqs).length, 10); f.writeUInt32LE(pos, 16)
    return Buffer.concat([...loc, cd, f])
  }
  const id = (min, resto) => String((BigInt(Date.UTC(2026, 0, 5, 12, min)) << 22n) + BigInt(resto))
  const url = x => `https://www.linkedin.com/feed/update/urn:li:activity:${x}`, cel = (r, v) => `<c r="${r}" t="inlineStr"><is><t>${v}</t></is></c>`
  const plan = (imp, h = ['Engagements', 'Impressions']) => zip({
    'xl/sharedStrings.xml': `<sst><si><t>${h[0]}</t></si><si><t>${h[1]}</t></si></sst>`,
    'xl/worksheets/sheet3.xml': `<worksheet><sheetData><row r="1">${cel('A1', 'Maximum of 50 posts available')}</row><row r="3">${cel('A3', 'Post URL')}<c r="C3" t="s"><v>0</v></c>${cel('E3', 'Post URL')}<c r="G3" t="s"><v>1</v></c></row>`
      + `<row r="4">${cel('A4', url(id(0, 7)))}${cel('C4', '12')}${cel('E4', url(id(10, 9)))}${cel('G4', imp)}</row><row r="5">${cel('A5', url(id(10, 9)))}<c r="C5"><v>5</v></c>${cel('E5', url(id(0, 7)))}<c r="G5"><v>300</v></c></row><row r="6">${cel('A6', url(id(40, 1)))}${cel('C6', '1')}</row></sheetData></worksheet>`,
    // "Publicações mais recentes", como veio na planilha real em português
    'xl/worksheets/sheet4.xml': `<worksheet><sheetData><row r="1">${['URL da publicação', 'Impressões', 'Impressões (na rede)', 'Reações', 'Engajamentos no botão personalizado'].map((v, i) => cel('ABCDE'[i] + 1, v)).join('')}</row><row r="2">${[`https://www.linkedin.com/posts/pessoa_um-post-ugcPost-${id(20, 3)}-bPW6`, '35', '11%', '3', '0'].map((v, i) => cel('ABCDE'[i] + 2, v)).join('')}</row></sheetData></worksheet>`
  })
  const pub = [{ chave: 'series:a', post: 'urn:li:share:' + id(0, 1) }, { chave: 'avulsos:b', post: 'urn:li:ugcPost:' + id(10, 2) }, { chave: 'avulsos:c', post: null }, { chave: 'publicado:d', post: 'urn:li:ugcPost:' + id(20, 3) }]
  try {
    const r = importar(plan('1,234'), pub); A.deepStrictEqual([r.total, r.ligados, r.fora], [4, 3, 1])
    const t = RES.lista(); A.deepStrictEqual([t['series:a'].interacoes, t['series:a'].impressoes, t['avulsos:b'].interacoes, t['avulsos:b'].impressoes], [12, 300, 5, 1234])
    A.deepStrictEqual([t['publicado:d'].impressoes, t['publicado:d'].reacoes, t['publicado:d'].interacoes], [35, 3, undefined])
    importar(plan('900', ['Interações', 'Impressões']), pub); A.strictEqual(RES.lista()['avulsos:b'].impressoes, 1234)   // período menor não abaixa o número
    A.throws(() => importar(Buffer.from('oi, isto não é zip, é só um texto'), pub), /Excel/)
    A.throws(() => importar(zip({ 'xl/worksheets/sheet1.xml': '<worksheet/>' }), pub), /Não achei posts/)
    fs.writeFileSync(path.join(dir, 'AggregateAnalytics_Pessoa_1_2.xlsx'), plan('2.000')); fs.writeFileSync(path.join(dir, 'outra.xlsx'), 'x')
    A.strictEqual(varrer(pub, dir), null); automatico(true)
    A.strictEqual(varrer(pub, dir).ligados, 3); A.strictEqual(RES.lista()['avulsos:b'].impressoes, 2000); A.strictEqual(varrer(pub, dir), null)
    fs.writeFileSync(path.join(dir, 'Content_quebrada.xlsx'), 'x'.repeat(40)); fs.utimesSync(path.join(dir, 'Content_quebrada.xlsx'), new Date(), new Date(Date.now() + 5000))
    varrer(pub, dir); A.match(estado().erro, /quebrada/); A.strictEqual(estado().auto, true)
    console.log('numeros.js ok')
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}
