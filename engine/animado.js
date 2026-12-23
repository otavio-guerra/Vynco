'use strict'
// Vídeo animado: a IA escreve uma cena em HTML e o Vynco renderiza em MP4 com o HyperFrames (Apache 2.0), no seu PC e sem créditos.
// Precisa do npx (vem com o Node) e do FFmpeg. Na primeira vez, o HyperFrames e o Chrome dele são baixados.
// A cena é código escrito por uma IA: só pode carregar o GSAP abaixo e as imagens 01.png, 02.jpg… ao lado dela, e a renderização roda numa pasta temporária.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn, spawnSync } = require('child_process')
const FERR = require('./ferramentas.js')

const VERSAO = '0.10.60'   // fixa: o projeto muda rápido
const GSAP = 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js'
const MIN_BYTES = 75 * 1024   // mínimo do LinkedIn

function falta() {
  const l = []
  if (!FERR.achar(['npx'])) l.push('o Node.js (nodejs.org)')
  if (!FERR.achar(['ffmpeg'])) l.push('o FFmpeg (no terminal: winget install Gyan.FFmpeg)')
  return l.length ? `Para vídeo animado, instale ${l.join(' e ')} e abra o Vynco de novo.` : null
}

function conferirCena(html) {
  const dur = Number((/data-duration="([\d.]+)"/.exec(html) || [])[1])
  if (!/data-composition-id="main"/.test(html) || !/__timelines\["main"\]/.test(html)) throw new Error('A cena do vídeo veio incompleta.')
  if (!(dur >= 3 && dur <= 60)) throw new Error('A cena do vídeo precisa ter de 3 a 60 segundos.')
  const fora = html.split(GSAP).join('').replace(/http:\/\/www\.w3\.org\/[\w/.]+/g, '')
  if (/(https?:)?\/\/[a-z0-9-]+\.[a-z]|file:|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\bimport\s*\(|<iframe|\.\.\//i.test(fora)) throw new Error('A cena do vídeo tenta carregar algo de fora, e o Vynco não deixa.')
  return dur
}

const env = () => ({ ...process.env, HYPERFRAMES_NO_TELEMETRY: '1', DO_NOT_TRACK: '1' })
function hf(args, cwd, aoAbrir) {
  const npx = FERR.achar(['npx']), cli = npx && path.join(path.dirname(npx), 'node_modules', 'npm', 'bin', 'npx-cli.js')
  const [exe, pre] = cli && fs.existsSync(cli) ? [process.execPath, [cli]] : [npx || 'npx', []]
  return new Promise((ok, falhou) => {
    const pr = spawn(exe, [...pre, '-y', `hyperframes@${VERSAO}`, ...args], { cwd, env: env(), windowsHide: true, timeout: 15 * 60000 })
    if (aoAbrir) aoAbrir(pr)
    let s = ''
    for (const o of [pr.stdout, pr.stderr]) o.on('data', d => { s = (s + d).slice(-20000) })
    pr.on('error', falhou)
    pr.on('close', code => ok({ code, saida: s }))
  })
}

// devolve { duracao, bytes, avisos }; aoAbrir recebe o processo, para dar para cancelar
function copiarImagens(de, para) {
  for (const e of fs.readdirSync(de, { withFileTypes: true })) if (e.isFile() && /^\d\d\.(png|jpg)$/.test(e.name)) fs.copyFileSync(path.join(de, e.name), path.join(para, e.name))
}
async function renderizar(cena, destino, aoAbrir) {
  const f = falta(); if (f) throw new Error(f)
  const html = fs.readFileSync(cena, 'utf8'), duracao = conferirCena(html)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-video-'))
  try {
    fs.writeFileSync(path.join(tmp, 'index.html'), html, 'utf8')
    copiarImagens(path.dirname(cena), tmp)
    const c = await hf(['check', '--json'], tmp, aoAbrir)   // texto cortado, sobreposto ou sem contraste
    const r = await hf(['render', '--quality', 'delivery', '--refuse-outside-files', '-o', 'video.mp4'], tmp, aoAbrir)
    const mp4 = path.join(tmp, 'video.mp4')
    if (r.code !== 0 || !fs.existsSync(mp4)) throw new Error('O HyperFrames não terminou o vídeo: ' + (r.saida.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('@hf')).slice(-2).join(' ').slice(0, 240) || 'erro ' + r.code))
    const bytes = fs.statSync(mp4).size
    if (bytes < MIN_BYTES) throw new Error('O vídeo ficou menor do que o LinkedIn aceita (75 KB). Peça uma cena com mais movimento.')
    if (/\.gif$/i.test(destino)) {   // 720 px e 12 quadros por segundo: leve o bastante para o feed
      const gif = path.join(tmp, 'video.gif')
      const g = spawnSync(FERR.achar(['ffmpeg']), ['-y', '-i', mp4, '-vf', 'fps=12,scale=720:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', '-loop', '0', gif], { windowsHide: true, timeout: 120000 })
      if (g.status !== 0 || !fs.existsSync(gif)) throw new Error('O FFmpeg não conseguiu transformar a cena em GIF.')
      fs.copyFileSync(gif, destino)
    } else fs.copyFileSync(mp4, destino)
    return { duracao, bytes: fs.statSync(destino).size, avisos: c.code !== 0 }
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }) } catch { } }
}

// ponto de partida que o Vynco põe na pasta; a IA troca o miolo e a animação
const BASE = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1350" />
    <script src="${GSAP}"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1350px; overflow: hidden; background: #0f0a1e; }
      #root { position: relative; width: 1080px; height: 1350px; overflow: hidden; font-family: Inter, sans-serif; color: #f6f2ff; background: #0f0a1e; }
      .cena { position: absolute; inset: 0; padding: 120px 96px; display: flex; flex-direction: column; justify-content: center; gap: 40px; }
      h1 { font-size: 104px; line-height: 1.05; letter-spacing: -0.03em; }
      p { font-size: 48px; line-height: 1.35; color: #d3caec; }
      .marca { color: #26eda0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="10" data-width="1080" data-height="1350">
      <section id="c1" class="cena"><h1>Gancho em <span class="marca">poucas palavras</span></h1></section>
      <section id="c2" class="cena"><h1>A ideia</h1><p>Uma frase curta que explica.</p></section>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#c1 h1", { y: 60 }, { y: 0, duration: 0.7, ease: "power3.out" }, 0);   // sem opacity: o primeiro quadro é a capa
      tl.to("#c1", { opacity: 0, duration: 0.4 }, 4.4);
      tl.fromTo("#c2", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 4.8);
      tl.fromTo("#c2 p", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 5.3);
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`

module.exports = { falta, conferirCena, renderizar, BASE, GSAP }

// autoteste: node engine/animado.js · com --render, renderiza a cena de base de verdade (--gif: em GIF)
if (require.main === module) {
  const assert = require('assert')
  assert.strictEqual(conferirCena(BASE), 10)
  for (const mau of ['<img src="https://x.com/a.png">', '<script src="//x.com/a.js"></script>', '<script>fetch("/a")</script>', '<img src="file:///c:/a">', '<img src="../../a.png">']) assert.throws(() => conferirCena(BASE + mau), /de fora/, mau)
  assert.throws(() => conferirCena('<p>oi</p>'), /incompleta/)
  assert.throws(() => conferirCena(BASE.replace('data-duration="10"', 'data-duration="1"')), /3 a 60/)
  assert.strictEqual(conferirCena(BASE + '<img src="01.png" alt="">'), 10)
  const de = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-de-')), para = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-para-'))
  for (const n of ['01.png', '02.jpg', 'segredo.json', '03.svg']) fs.writeFileSync(path.join(de, n), 'x')
  copiarImagens(de, para)
  assert.deepStrictEqual(fs.readdirSync(para).sort(), ['01.png', '02.jpg'])
  for (const d of [de, para]) fs.rmSync(d, { recursive: true, force: true })
  console.log('animado ok ·', falta() || 'npx e FFmpeg encontrados')
  if (process.argv.includes('--render')) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-teste-')), c = path.join(d, 'index.html'); fs.writeFileSync(c, BASE)
    const saida = path.join(d, process.argv.includes('--gif') ? '01.gif' : 'video.mp4')
    renderizar(c, saida).then(r => console.log(r, saida), e => { console.error(e.message); process.exitCode = 1 })
  }
}
