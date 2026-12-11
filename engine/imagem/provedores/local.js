'use strict'
// "No seu PC (grátis)": melhora imagens com o Real-ESRGAN (ncnn/Vulkan), sem conta, sem chave e sem internet.
// Roda um processo por tarefa; o resultado fica numa pasta temporária até o laço de engine/imagem guardar na biblioteca.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn } = require('child_process')
const F = require('../../ferramentas.js')

const RECURSOS = { melhorar: { titulo: 'Aumentar 4x no seu PC (Real-ESRGAN, grátis)', fatores: ['4x'], maxPixels: 64e6, local: true } }
const JOBS = {}
const disponivel = () => !!F.caminho('realesrgan')
function estimar() { return { valor: 0, moeda: 'EUR', nota: 'grátis: roda no seu computador (pode levar de segundos a alguns minutos)' } }
async function validar() { return true }
async function iniciar(op, p, _chave, imagemB64) {
  if (op !== 'melhorar') throw new Error('No seu PC, por enquanto, só dá para melhorar imagens.')
  const bin = F.caminho('realesrgan'); if (!bin) throw new Error('O Real-ESRGAN não está instalado. Veja em Ajustes → Ferramentas no seu PC.')
  const id = 'loc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vynco-esrgan-')), ent = path.join(dir, 'entrada.png'), sai = path.join(dir, 'saida.png')
  fs.writeFileSync(ent, Buffer.from(imagemB64, 'base64'))
  const j = JOBS[id] = { fim: false, ok: false, erro: '', saida: sai }
  // a pasta "models" fica ao lado do programa (vem no .zip oficial)
  const proc = spawn(bin, ['-i', ent, '-o', sai, '-s', '4', '-n', 'realesrgan-x4plus', '-f', 'png'], { cwd: path.dirname(bin), windowsHide: true })
  let err = ''; proc.stderr.on('data', d => { err = (err + d).slice(-2000) })
  const limite = setTimeout(() => { try { proc.kill() } catch {} }, 15 * 60000)
  proc.on('close', code => { clearTimeout(limite); j.fim = true; j.ok = code === 0 && fs.existsSync(sai); if (!j.ok) j.erro = (err.trim().split('\n').pop() || `o Real-ESRGAN parou (código ${code})`).slice(0, 200) })
  proc.on('error', e => { j.fim = true; j.erro = e.message })
  return { tarefa: id }
}
async function consultar(t) {
  const j = JOBS[t.tarefa]
  if (!j) return { estado: 'falhou', erro: 'O Vynco foi fechado no meio da tarefa. Peça de novo.' }
  if (!j.fim) return { estado: 'rodando' }
  delete JOBS[t.tarefa]
  return j.ok ? { estado: 'pronto', locais: [j.saida] } : { estado: 'falhou', erro: j.erro }
}
module.exports = { id: 'local', nome: 'No seu PC (grátis)', site: null, docs: null, chaveUrl: null, semChave: true, disponivel, nota: 'Roda no seu computador, sem conta e sem custo.', recursos: RECURSOS, validar, estimar, iniciar, consultar }
