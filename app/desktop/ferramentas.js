'use strict'
// Coloca as ferramentas DENTRO do pacote do Vynco (pasta ferramentas/, que o Tauri leva para o instalador).
// Cada uma vem do site oficial, na versão fixa de ferramentas.json, e só entra se a impressão digital bater.
// Já baixada e conferida? Pula. Roda sozinho no "npm run desktop:build" (via preparar.js).
//   node app/desktop/ferramentas.js            prepara tudo
//   node app/desktop/ferramentas.js --hash     mostra o SHA-256 do que foi baixado (para fixar um hash que falta)
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync } = require('child_process')

const ROOT = path.resolve(__dirname, '..', '..'), DEST = path.join(ROOT, 'ferramentas'), TMP = path.join(DEST, '.baixando')
const { itens } = JSON.parse(fs.readFileSync(path.join(__dirname, 'ferramentas.json'), 'utf8'))
const soHash = process.argv.includes('--hash')

async function baixar(url, arq) {
  if (!/^https:\/\/(github\.com|registry\.npmjs\.org)\//.test(url)) throw new Error('só baixo do GitHub oficial ou do registro do npm: ' + url)
  const r = await fetch(url, { redirect: 'follow' }); if (!r.ok) throw new Error(`download falhou (${r.status}): ${url}`)
  fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer()))
}
const digest = (arq, alg, enc) => crypto.createHash(alg).update(fs.readFileSync(arq)).digest(enc)
function extrair(arq, para) {
  fs.rmSync(para, { recursive: true, force: true }); fs.mkdirSync(para, { recursive: true })
  // o tar do Windows (bsdtar) abre .zip e .tgz
  const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar'
  execFileSync(tar, ['-xf', arq, '-C', para], { stdio: 'inherit' })
}
// o .zip às vezes traz uma pasta por dentro: acha o programa e sobe tudo um nível
function achatar(dir, bin) {
  if (fs.existsSync(path.join(dir, bin))) return
  const subs = fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory())
  if (subs.length === 1 && fs.existsSync(path.join(dir, subs[0].name, bin))) {
    const s = path.join(dir, subs[0].name); for (const f of fs.readdirSync(s)) fs.renameSync(path.join(s, f), path.join(dir, f)); fs.rmdirSync(s)
  }
}

;(async () => {
  fs.mkdirSync(TMP, { recursive: true })
  for (const it of itens) {
    const dir = path.join(DEST, it.id), marca = path.join(dir, '.versao')
    if (!soHash && fs.existsSync(marca) && fs.readFileSync(marca, 'utf8').trim() === it.versao && fs.existsSync(path.join(dir, it.bin))) { console.log(`ferramentas: ${it.nome} ${it.versao} (já estava)`); continue }
    const arq = path.join(TMP, path.basename(new URL(it.url).pathname))
    if (!fs.existsSync(arq)) { console.log(`ferramentas: baixando ${it.nome} ${it.versao}…`); await baixar(it.url, arq) }
    const s256 = digest(arq, 'sha256', 'hex'), s512 = digest(arq, 'sha512', 'base64')
    if (soHash) { console.log(`${it.id}: sha256 ${s256}`); continue }
    const ok = it.sha256 ? s256 === it.sha256 : it.sha512 ? s512 === it.sha512 : false
    if (!ok) { fs.rmSync(arq, { force: true }); throw new Error(`${it.nome}: a impressão digital não bate (ou falta no ferramentas.json). Baixado: sha256 ${s256}. Nada entrou no pacote.`) }
    extrair(arq, dir); achatar(dir, it.bin)
    if (!fs.existsSync(path.join(dir, it.bin))) throw new Error(`${it.nome}: não achei ${it.bin} depois de extrair`)
    for (const f of it.remover || []) fs.rmSync(path.join(dir, f), { force: true })   // exemplos que não precisam ir no instalador
    fs.writeFileSync(marca, it.versao); fs.writeFileSync(path.join(dir, 'ORIGEM.txt'), `${it.nome} ${it.versao}\nLicença: ${it.licenca}\nOrigem: ${it.url}\n`)
    fs.rmSync(arq, { force: true })
    console.log(`ferramentas: ${it.nome} ${it.versao} conferido e pronto`)
  }
  fs.rmSync(TMP, { recursive: true, force: true })
})().catch(e => { console.error('ferramentas: ' + e.message); process.exit(1) })
