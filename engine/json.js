'use strict'
// Ler e gravar JSON do jeito que o motor todo usa.
const fs = require('fs')
const path = require('path')

// arquivo que não existe ou está quebrado: devolve o padrão
const ler = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return d } }
// grava num temporário e troca: se o PC desligar no meio, o arquivo antigo continua inteiro
const gravar = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); const tmp = p + '.tmp'; fs.writeFileSync(tmp, typeof o === 'string' ? o : JSON.stringify(o, null, 2), 'utf8'); fs.renameSync(tmp, p) }

module.exports = { ler, gravar }
