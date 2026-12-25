'use strict'
// npm run teste: confere o Vynco antes de cada versão, sem instalar nada.
//  1. sintaxe de todos os .js (node --check)
//  2. nomes repetidos no topo dos scripts da tela (eles dividem o mesmo escopo: um nome repetido derruba o arquivo seguinte)
//  3. texto de fora (IA, web, perfil) entrando no HTML sem esc() (aviso)
//  4. as regras da aprovação automática, o pedido de mudança pelo Telegram (celular.js) e o registro de publicados (registro.js)
//  5. o OpenCode do pacote chamado sem o serviço de fundo (ele trava o opencode.exe e a atualização)
//  6. a demo no Edge do Windows, invisível: abre as 10 telas no computador e no celular,
//     procura erros no console e rolagem para o lado. Não chama a API de verdade: é a demonstração.
const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const { spawn, spawnSync } = require('child_process')

const RAIZ = path.join(__dirname, '..'), PUB = path.join(RAIZ, 'app', 'public')
const FRENTE = ['gif.js', 'animacoes.js', 'app.js', 'demo.js', 'conteudo.js', 'rede.js', 'inicio.js', 'telas.js', 'fx.js', 'controles.js']
const TELAS = ['inicio', 'fila', 'calendario', 'biblioteca', 'rotinas', 'perfil', 'conexoes', 'vagas', 'ajustes']
let falhas = 0, avisos = 0
const ok = t => console.log('  ok   ' + t), erro = t => { falhas++; console.log('  ERRO ' + t) }, aviso = t => { avisos++; console.log('  aviso ' + t) }

function arquivos(d, ext) { const r = []; for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'workspace', '.git', 'dist', 'target'].includes(f.name)) continue; const p = path.join(d, f.name); if (f.isDirectory()) r.push(...arquivos(p, ext)); else if (f.name.endsWith(ext)) r.push(p) } return r }

function sintaxe() {
  console.log('\n1. Sintaxe')
  const l = [...arquivos(path.join(RAIZ, 'engine'), '.js'), ...arquivos(path.join(RAIZ, 'app'), '.js').filter(f => !f.includes(`${path.sep}desktop${path.sep}`)), ...arquivos(__dirname, '.js')]
  let n = 0; for (const f of l) { const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status) erro(`${path.relative(RAIZ, f)}: ${(r.stderr || '').trim().split('\n').slice(0, 4).join(' | ')}`); else n++ }
  ok(`${n} de ${l.length} arquivos sem erro de sintaxe`)
}
function nomesRepetidos() {
  console.log('\n2. Nomes repetidos entre os scripts da tela')
  const onde = {}
  for (const f of FRENTE) for (const m of fs.readFileSync(path.join(PUB, f), 'utf8').matchAll(/^(?:const|let|var|function|async function|class)\s+([A-Za-z_$][\w$]*)/gm)) (onde[m[1]] = onde[m[1]] || []).push(f)
  const rep = Object.entries(onde).filter(([, l]) => l.length > 1)
  rep.length ? rep.forEach(([n, l]) => erro(`"${n}" aparece em ${l.join(', ')}`)) : ok('nenhum nome repetido')
}
function semEsc() {
  console.log('\n3. Texto de fora sem esc() no HTML')
  const campos = 'title|titulo|nome|texto|caption|legenda|empresa|vaga|resumo|motivo|descricao|prompt|conta|headline|sobre'
  // constantes do próprio código (TUDO_MAIUSCULO) ficam de fora
  const re = new RegExp(`\\$\\{\\s*(?![A-Z_]+\\.)[A-Za-z_$][\\w$]*(?:\\?)?\\.(?:${campos})\\s*\\}`, 'g')
  let n = 0
  for (const f of FRENTE) { const linhas = fs.readFileSync(path.join(PUB, f), 'utf8').split('\n'); linhas.forEach((l, k) => { if (!/innerHTML|`</.test(l) && !/<\w/.test(l)) return; for (const m of l.matchAll(re)) { n++; aviso(`${f}:${k + 1} ${m[0]}`) } }) }
  if (!n) ok('nada encontrado')
}

// repetição com `auto`: o que pode ir ao ar sem ninguém olhar
function automatico() {
  console.log('\n4. Aprovação automática')
  const A = require('../engine/automatico.js'), leg = 'Todo mundo diz que portfólio criativo atrapalha. Eu discordo em parte.'
  const barra = x => A.conferir({ formato: 'texto', caption: leg, ...x })
  const casos = [['texto normal com "todo" passa', !barra({})], ['trecho entre colchetes não passa', !!barra({ caption: leg + ' [conte aqui o resultado]' })], ['rascunho não passa', !!barra({ rascunho: true })], ['vídeo sem arquivo não passa', !!barra({ formato: 'video', hasFile: false })]]
  const q = A.horarioHoje('00:00'), r = A.horarioHoje('00:00', [q.toISOString()])
  casos.push(['horário já passado sai logo', q > Date.now() && q - Date.now() < 6 * 60000], ['dois posts ficam a 30 minutos um do outro', r - q >= 29 * 60000])
  const V = require('../engine/conferencia.js').lerVeredito
  casos.push(['conferência: OK libera', V('Olhei tudo.\n**VEREDITO: OK**').ok === true], ['conferência: problema segura com o motivo', V('VEREDITO: PROBLEMA - tela trocada').motivo === 'tela trocada'], ['conferência: sem veredito não libera', V('Parece ok') === null])
  for (const [t, v] of casos) v ? ok(t) : erro(t)
  for (const [arq, t] of [['celular.js', 'pedido de mudança pelo Telegram, do começo ao fim'], ['registro.js', 'registro ou agenda quebrados não repetem post nem apagam o histórico']]) {
    const c = spawnSync(process.execPath, [path.join(__dirname, arq)], { encoding: 'utf8' })
    c.status === 0 ? ok(t) : erro(`${arq}: ` + (c.stderr || c.stdout).trim().slice(0, 300))
  }
}

function openCode() {
  console.log('\n5. OpenCode sem serviço de fundo')
  const { preparar, PACOTE } = require('../engine/agentes.js'), so = (bin, args) => preparar(bin, args).args.join(' ')
  so(path.join(PACOTE, 'opencode', 'opencode.exe'), ['models']) === '--standalone models' ? ok('o do pacote fecha junto com o pedido') : erro('o OpenCode do pacote deixaria um serviço aberto')
  so(path.join(os.tmpdir(), 'opencode.exe'), ['models']) === 'models' && so(path.join(PACOTE, 'npm', 'claude.exe'), ['-p']) === '-p' ? ok('outro OpenCode e as outras IAs ficam como estavam') : erro('a opção do OpenCode vazou para outro programa')
}

// ---------------------------------------------------------------- navegador (Edge invisível + protocolo DevTools, sem dependências)
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webp': 'image/webp', '.gif': 'image/gif' }
function servir() {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), p = path.normalize(path.join(PUB, u === '/' ? 'index.html' : u))
    if (!p.startsWith(PUB)) { r.writeHead(403); return r.end() }
    fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(b) })
  })
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)))
}
function acharEdge() {
  const c = [process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'), process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'), '/usr/bin/google-chrome', '/usr/bin/chromium']
  return c.filter(Boolean).find(p => fs.existsSync(p)) || null
}
const espera = ms => new Promise(r => setTimeout(r, ms))
async function cdp(porta) {
  let alvo; for (let k = 0; k < 50 && !alvo; k++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page') } catch {} if (!alvo) await espera(200) }
  if (!alvo) throw new Error('o navegador não abriu a página')
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  let id = 0; const pend = {}, ouvir = []
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] } else ouvir.forEach(f => f(d)) }
  const env = (method, params = {}) => new Promise(ok => { const i = ++id; pend[i] = ok; ws.send(JSON.stringify({ id: i, method, params })) })
  return { env, ouvir, fechar: () => ws.close() }
}
// roda dentro da página: passa por todas as telas e mede a rolagem para o lado
const VARRER = telas => `(async () => {
  const r = { telas: {}, erros: [] }; addEventListener('error', e => r.erros.push(e.message))
  for (const t of ${JSON.stringify(telas)}) {
    try { cena(t, { som: false }) } catch (e) { r.erros.push(t + ': ' + e.message) }
    await new Promise(x => setTimeout(x, 700))
    // clientWidth, e não innerWidth: no celular o innerWidth cresce junto com a página larga e esconde o problema
    const larg = document.documentElement.scrollWidth - document.documentElement.clientWidth
    const vis = document.querySelector('[data-scene="' + (t === 'conexoes' || t === 'vagas' ? 'rede' : t) + '"]') || document.querySelector('[data-scene]:not([hidden])')
    r.telas[t] = { rolagemLado: larg > 1 ? larg : 0, vazia: !vis || !(vis.innerText || '').trim() }
  }
  return JSON.stringify(r)
})()`
// cliques: em cada tela, aperta até 25 botões visíveis (menos os que publicam, baixam, saem do app ou enviam formulário),
// fecha o que abrir e volta; depois troca de tela 40 vezes bem rápido (estresse)
const CLICAR = telas => `(async () => {
  const r = { cliques: 0, erros: [] }; addEventListener('error', e => r.erros.push(e.message))
  addEventListener('unhandledrejection', e => { const m = String(e.reason?.message || e.reason || ''); if (!/demonstra|demo/i.test(m)) r.erros.push('promessa: ' + m) })
  window.open = () => null; window.confirm = () => false
  const evitar = '[data-act*="publi"], [data-act="li-off"], [data-act="li-again"], [data-act="li-add"], [data-exportar], [type=submit], a, [data-tour], [data-goscene], [data-iac-papel], [data-pd-x], [data-finish], [disabled], [data-vg-prep], [data-cd-prep]'
  const fechar = () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) }
  for (const t of ${JSON.stringify(telas)}) {
    cena(t, { som: false }); await new Promise(x => setTimeout(x, 600))
    const bs = [...document.querySelectorAll('[data-scene]:not([hidden]) button')].filter(b => b.offsetParent && !b.matches(evitar) && !b.closest(evitar)).slice(0, 25)
    for (const b of bs) { if (!b.isConnected || !b.offsetParent) continue; try { b.click(); r.cliques++ } catch (e) { r.erros.push(t + ': ' + e.message) } await new Promise(x => setTimeout(x, 120)); fechar(); if (document.querySelector('[data-scene]:not([hidden])')?.dataset.scene !== (t === 'conexoes' || t === 'vagas' ? 'rede' : t)) { cena(t, { som: false }); await new Promise(x => setTimeout(x, 300)) } }
  }
  for (let k = 0; k < 40; k++) { cena(${JSON.stringify(telas)}[k % ${telas.length}], { som: false }); await new Promise(x => setTimeout(x, 25)) }
  await new Promise(x => setTimeout(x, 1500)); cena('inicio', { som: false }); await new Promise(x => setTimeout(x, 800))
  return JSON.stringify(r)
})()`
async function navegador() {
  console.log('\n6. Demo no navegador (computador e celular)')
  const bin = acharEdge(); if (!bin) return aviso('Edge ou Chrome não encontrado: pulei o teste no navegador')
  const srv = await servir(), porta = 9300 + Math.floor(Math.random() * 500), pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-teste-'))
  const nav = spawn(bin, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${pasta}`, '--no-first-run', '--disable-extensions', '--mute-audio', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  try {
    const c = await cdp(porta), console_ = []
    c.ouvir.push(d => { if (d.method === 'Runtime.exceptionThrown') console_.push(d.params.exceptionDetails?.exception?.description?.split('\n')[0] || d.params.exceptionDetails?.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') console_.push(d.params.args.map(a => a.value ?? a.description).join(' ')) })
    await c.env('Runtime.enable'); await c.env('Page.enable')
    for (const [nome, w, h, movel] of [['computador', 1280, 800, false], ['celular', 390, 844, true]]) {
      await c.env('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: movel })
      console_.length = 0
      await c.env('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/?tela=inicio&captura=1&teste=1` }); await espera(2500)
      const r = await c.env('Runtime.evaluate', { expression: VARRER(TELAS), awaitPromise: true, returnByValue: true, timeout: 60000 })
      const v = JSON.parse(r.result?.result?.value || '{"telas":{},"erros":["a página não respondeu"]}')
      const errs = [...new Set([...v.erros, ...console_])].filter(Boolean)
      errs.length ? errs.forEach(e => erro(`${nome}: ${e}`)) : ok(`${nome}: ${Object.keys(v.telas).length} telas sem erro no console`)
      for (const [t, x] of Object.entries(v.telas)) { if (x.rolagemLado) erro(`${nome}: a tela "${t}" rola ${x.rolagemLado}px para o lado`); if (x.vazia) aviso(`${nome}: a tela "${t}" ficou sem texto`) }
      if (nome !== 'computador') continue
      console_.length = 0
      const k = await c.env('Runtime.evaluate', { expression: CLICAR(TELAS), awaitPromise: true, returnByValue: true, timeout: 180000 })
      const kv = JSON.parse(k.result?.result?.value || '{"cliques":0,"erros":["a página não respondeu aos cliques"]}')
      const ke = [...new Set([...kv.erros, ...console_])].filter(Boolean)
      ke.length ? ke.forEach(e => erro(`cliques: ${e}`)) : ok(`cliques: ${kv.cliques} botões apertados e 40 trocas rápidas de tela, sem erro`)
    }
    c.fechar()
  } catch (e) { erro('navegador: ' + e.message) }
  finally { try { nav.kill() } catch {} srv.close(); await espera(500); try { fs.rmSync(pasta, { recursive: true, force: true }) } catch {} }
}

;(async () => {
  console.log('Vynco · teste antes da versão')
  sintaxe(); nomesRepetidos(); semEsc(); automatico(); openCode()
  if (!process.argv.includes('--sem-navegador')) await navegador()
  console.log(`\n${falhas ? `${falhas} erro(s)` : 'Tudo certo'}${avisos ? `, ${avisos} aviso(s)` : ''}.`)
  process.exit(falhas ? 1 : 0)
})()
