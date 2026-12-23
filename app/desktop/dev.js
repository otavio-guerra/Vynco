'use strict'
// Vynco direto do código, com os seus dados de verdade e sem gerar instalador: "npm run dev".
// Faz o mesmo que o app instalado (backend.js copia o motor para Documentos\Vynco e sobe o painel),
// só que a partir desta pasta do projeto, e abre o painel no navegador. Mudou o código? Feche (Ctrl+C) e rode de novo;
// mudança só na tela (app/public) aparece com F5 depois de rodar de novo, porque o painel roda da cópia em Documentos.
const fs = require('fs')
const path = require('path')
const os = require('os')
const { execFileSync, spawn } = require('child_process')

const ROOT = path.resolve(__dirname, '..', '..')
const WIN = process.platform === 'win32'

// o Vynco instalado e este, juntos, rodariam as rotinas e a agenda em dobro
if (WIN) {
  const t = execFileSync('tasklist', ['/FI', 'IMAGENAME eq vynco-node.exe', '/NH'], { encoding: 'latin1' })
  if (/vynco-node\.exe/i.test(t)) { console.error('Feche o Vynco instalado antes (inclusive pelo ícone perto do relógio). Os dois abertos publicariam em dobro.'); process.exit(1) }
}
// a mesma pasta do app instalado: Documentos\Vynco (no Windows, a pasta Documentos de verdade, mesmo se estiver no OneDrive)
const docs = WIN ? execFileSync('powershell.exe', ['-NoProfile', '-Command', '[Environment]::GetFolderPath("MyDocuments")'], { encoding: 'utf8' }).trim() : path.join(os.homedir(), 'Documents')
const casa = process.env.VYNCO_HOME || path.join(docs, 'Vynco')
if (!fs.existsSync(path.join(casa, 'config')) && !process.env.VYNCO_HOME) console.log('Aviso: não achei dados do Vynco em', casa, '— vai abrir como na primeira vez.')
console.log('Vynco (do código): usando os dados em', casa)

const p = spawn(process.execPath, [path.join(__dirname, 'backend.js')], { env: { ...process.env, VYNCO_RECURSOS: ROOT, VYNCO_HOME: casa }, stdio: ['ignore', 'pipe', 'inherit'] })
let aberto = false
p.stdout.on('data', d => {
  process.stdout.write(d)
  const m = !aberto && String(d).match(/Vynco: (http:\/\/127\.0\.0\.1:\d+\/)/)
  if (m && !process.env.VYNCO_SEM_NAVEGADOR) { aberto = true; WIN ? spawn('cmd', ['/c', 'start', '', m[1]], { stdio: 'ignore', detached: true }) : spawn('xdg-open', [m[1]], { stdio: 'ignore', detached: true }) }
})
p.on('exit', c => process.exit(c == null ? 0 : c))
