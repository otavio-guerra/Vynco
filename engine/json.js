'use strict'
// Ler e gravar JSON do jeito que o motor todo usa.
const fs = require('fs')
const path = require('path')

// arquivo que não existe ou está quebrado: devolve o padrão
const ler = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return d } }
// para o que não pode ser confundido com vazio (publicados, agenda): só vale o padrão se o arquivo nunca existiu; quebrado ou sumido, para e avisa
const lerCerto = (p, d) => {
  const copia = fs.existsSync(p + '.bak') ? ` Há uma cópia da versão anterior em ${path.basename(p)}.bak.` : ''
  let t; try { t = fs.readFileSync(p, 'utf8') } catch (e) { if (e.code === 'ENOENT' && !copia) return d; throw new Error(`Não consegui ler ${path.basename(p)} (${e.code}).${copia}`) }
  let o; try { o = JSON.parse(t.replace(/^\uFEFF/, '')) } catch { }
  if (!o || typeof o !== 'object' || Array.isArray(o) !== Array.isArray(d)) throw new Error(`O arquivo ${path.basename(p)} está quebrado.${copia}`)
  return o
}
// grava num temporário e troca: se o PC desligar no meio, o arquivo antigo continua inteiro
const gravar = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); const tmp = p + '.tmp'; fs.writeFileSync(tmp, typeof o === 'string' ? o : JSON.stringify(o, null, 2), 'utf8'); fs.renameSync(tmp, p) }

module.exports = { ler, lerCerto, gravar }
