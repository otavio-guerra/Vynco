'use strict'
// Ferramentas locais, grátis e sem conta (Fase 3d). O Vynco só procura e usa: não baixa nada sozinho.
// Cada uma pode estar no PATH do Windows ou na pasta workspace/ferramentas (cada ferramenta na sua subpasta).
const fs = require('fs')
const path = require('path')
const C = require('./config.js')

const IS_WIN = process.platform === 'win32'
const PASTA = () => C.ws('ferramentas')
const FERRAMENTAS = [
  { id: 'realesrgan', nome: 'Real-ESRGAN', bins: ['realesrgan-ncnn-vulkan'], para: 'Melhorar imagens (4x) no seu PC, grátis', licenca: 'código aberto (BSD-3)', site: 'https://github.com/xinntao/Real-ESRGAN', nota: 'Precisa de placa de vídeo com Vulkan (a maioria das integradas recentes tem).' },
  { id: 'opencode', nome: 'OpenCode', bins: ['opencode'], para: 'IA grátis (modelos do OpenCode Zen), sem assinatura', licenca: 'código aberto (MIT)', site: 'https://opencode.ai', nota: '' },
]
// as que vieram no instalador ficam em <app>/ferramentas/<id>
const PACOTE = process.env.VYNCO_FERRAMENTAS || path.join(C.ROOT, 'ferramentas')   // no app instalado, a pasta de recursos (app/desktop/backend.js)
const noPacote = id => { try { return fs.statSync(path.join(PACOTE, id, '.versao')).isFile() } catch { return false } }
function pastas() {
  const pac = (() => { try { return fs.readdirSync(PACOTE, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => path.join(PACOTE, d.name)) } catch { return [] } })()
  const base = PASTA(), sub = (() => { try { return fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => path.join(base, d.name)) } catch { return [] } })()
  return [...pac, base, ...sub, ...(process.env.PATH || '').split(path.delimiter)].filter(Boolean)
}
function achar(bins) {
  const ps = pastas()
  for (const b of bins) for (const d of ps) for (const n of IS_WIN ? [b + '.exe', b + '.cmd'] : [b]) { const p = path.join(d, n); try { if (fs.statSync(p).isFile()) return p } catch {} }
  return null
}
const caminho = id => { const f = FERRAMENTAS.find(x => x.id === id); return f ? achar(f.bins) : null }
// para a tela: nunca manda o caminho completo, só se está instalada
const lista = () => FERRAMENTAS.map(f => ({ id: f.id, nome: f.nome, para: f.para, licenca: f.licenca, site: f.site, nota: f.nota, instalada: !!achar(f.bins), noPacote: noPacote(f.id) }))
module.exports = { lista, caminho, achar, PASTA, FERRAMENTAS }
