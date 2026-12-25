'use strict'
// Agentes de IA que o Vynco sabe usar. Cada um tem um "adaptador": como instalar, entrar, conferir a conta,
// onde ficam as skills, os prompts e os plugins (MCP), e como rodar uma rotina sem ninguém no teclado.
// Tudo o que é sincronizado sai de agent/ (fonte única) e vai para as pastas que cada agente lê dentro do Vynco.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn, execFile } = require('child_process')
const C = require('./config.js')

const ROOT = C.ROOT, HOME = os.homedir(), IS_WIN = process.platform === 'win32'
const FONTE = path.join(ROOT, 'agent')
const POSTAR = 'node engine/linkedin/postar.js'
// O que as rotinas podem rodar e onde podem escrever. Todo o resto fica bloqueado para a IA:
// ela não roda "node -e", PowerShell nem outros programas, não lê config/ (onde fica o cofre) e não mexe no resto do motor.
// O código que ela escreve (dias/, pautas/) roda dentro da caixa de permissões (engine/caixa.js): sem processos, sem rede, sem cofre.
const SCRIPTS = ['node engine/dailyui/dia.js', 'node engine/exportar-png.js', 'node engine/noticias/carrossel.js', 'node engine/noticias/exportar.js', 'node engine/desigma/anexar.js', 'node --max-old-space-size=6144 engine/desigma/anexar.js']
const ESCRITA = ['engine/dailyui/dias', 'engine/noticias/pautas', 'workspace/avulsos']
const TRAVA_TXT = 'não pode publicar nem ler o cofre; o código que escreve roda numa caixa sem rede.'

// ---------------------------------------------------------------- achar e rodar a linha de comando de cada agente
// ferramentas que vieram DENTRO do instalador (app/desktop/ferramentas.js) e as IAs que o Vynco instalou com o npm dele
const PACOTE = process.env.VYNCO_FERRAMENTAS || path.join(ROOT, 'ferramentas')   // no app instalado, a pasta de recursos (app/desktop/backend.js)
const NPM_VYNCO = () => C.ws('.ferramentas', 'npm-global')
const PASTAS = () => [path.join(PACOTE, 'opencode'), NPM_VYNCO()].concat((process.env.PATH || '').split(path.delimiter)).concat([
  path.join(HOME, '.local', 'bin'),
  process.env.APPDATA && path.join(process.env.APPDATA, 'npm'),
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'GitHubCopilotCLI'),
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'agy', 'bin'),
  path.join(HOME, '.local', 'share', 'agy', 'bin'),
  process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'nodejs'),
].filter(Boolean))
// o OpenCode Desktop (v2) traz a própria linha de comando; ela vem antes da do npm, que é antiga e não lê o banco do Desktop
const OPENCODE_DESKTOP = () => process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'ai.opencode.desktop', 'resources', IS_WIN ? 'opencode-cli.exe' : 'opencode-cli')
function achar(nome) {
  // o OpenCode do pacote vem primeiro (PASTAS); se não houver, o do OpenCode Desktop, antes do npm antigo
  if (nome === 'opencode') { for (const d of [path.join(PACOTE, 'opencode', IS_WIN ? 'opencode.exe' : 'opencode'), OPENCODE_DESKTOP()]) try { if (d && fs.statSync(d).isFile()) return d } catch {} }
  for (const d of PASTAS()) for (const n of IS_WIN ? [nome + '.exe', nome + '.cmd'] : [nome]) { const p = path.join(d, n); try { if (fs.statSync(p).isFile()) return p } catch {} }
  return null
}
// no Windows, .cmd (instalados pelo npm) só rodam com shell; aí cada argumento precisa de aspas
const aspas = a => /[\s"&|<>^%]/.test(a) ? '"' + String(a).replace(/"/g, '""') + '"' : String(a)
// o OpenCode 2 abre um serviço que continua ligado depois do Vynco e trava o opencode.exe (a atualização não troca o arquivo).
// Com --standalone o servidor fecha junto com o pedido. Só no do pacote: um OpenCode de outra versão pode não conhecer a opção.
const semServico = (bin, args) => path.dirname(bin) === path.join(PACOTE, 'opencode') ? ['--standalone', ...args] : args
function preparar(bin, args) {
  args = semServico(bin, args)
  const shell = IS_WIN && /\.cmd$/i.test(bin)
  return shell ? { cmd: aspas(bin), args: args.map(aspas), shell: true } : { cmd: bin, args, shell: false }
}
function rodar(bin, args, { stdin, timeout = 30000, cwd = ROOT } = {}) {
  return new Promise(ok => {
    const p = preparar(bin, args)
    const ch = execFile(p.cmd, p.args, { cwd, timeout, windowsHide: true, shell: p.shell, maxBuffer: 8e6 }, (err, out, er) => ok({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, out: String(out || ''), err: String(er || '') }))
    if (stdin != null) ch.stdin.end(stdin); else ch.stdin.end()
  })
}
function soltar(bin, args, o = {}) { const p = preparar(bin, args); return spawn(p.cmd, p.args, { cwd: ROOT, windowsHide: true, shell: p.shell, ...o }) }
// abre um console visível (plano B quando o login precisa de terminal)
function console_(titulo, bin, args) {
  const linha = [aspas(bin), ...semServico(bin, args).map(aspas)].join(' ')
  if (IS_WIN) spawn('cmd.exe', ['/c', 'start', `"${titulo}"`, 'cmd', '/k', linha], { cwd: ROOT, detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).unref()
  else spawn('sh', ['-c', linha], { cwd: ROOT, detached: true, stdio: 'ignore' }).unref()
}
// abre um link no navegador padrão (ou um arquivo no programa padrão) sem passar pelo shell: nada no endereço vira comando
const abrirUrl = u => spawn(IS_WIN ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open', [u], { detached: true, stdio: 'ignore', windowsHide: true }).on('error', () => {}).unref()
const { ler: lerJSON } = require('./json.js')
const lerTexto = t => { try { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)) } catch { return null } }
const escrever = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, 'utf8') }
const fundir = (p, patch) => { const cur = lerJSON(p, {}); const deep = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) ? deep(a[k] || {}, v) : v; return o }; escrever(p, JSON.stringify(deep(cur, patch), null, 2) + '\n') }

let CONTA_AGY = null
function confiarAgy() {
  const p = path.join(HOME, '.gemini', 'antigravity-cli', 'settings.json'), s = lerJSON(p, {})
  const ws = new Set([...(s.trustedWorkspaces || []), ROOT])
  const perm = s.permissions || {}
  const allow = new Set([...(perm.allow || []), ...SCRIPTS.map(c => `command(${c})`)])
  const deny = new Set([...(perm.deny || []), 'command(regex:.*postar\\.js.*)', 'command(regex:.*linkedin.*token.*)'])
  escrever(p, JSON.stringify({ ...s, trustedWorkspaces: [...ws], permissions: { ...perm, allow: [...allow], deny: [...deny] } }, null, 2))
}

// ---------------------------------------------------------------- adaptadores
// pergunta curta para as rotinas: o agente lê o arquivo de instruções (evita passar textos longos pela linha de comando)
const pedir = arq => `Leia o arquivo ${arq} e siga as instruções dele à risca.`
const npm = pkg => ({ tipo: 'npm', pkg, rotulo: `npm i -g ${pkg}` })

const AGENTES = {
  claude: {
    nome: 'Claude', via: 'Claude Code', bin: 'claude', cor: '#D97757',
    instalar: IS_WIN ? { tipo: 'ps', cmd: 'irm https://claude.ai/install.ps1 | iex', rotulo: 'instalador oficial do Claude Code' } : { tipo: 'sh', cmd: 'curl -fsSL https://claude.ai/install.sh | bash', rotulo: 'instalador oficial do Claude Code' },
    login: ['auth', 'login'],
    async conta(bin) { const r = await rodar(bin, ['auth', 'status', '--json']); const j = lerTexto(r.out); return j && j.loggedIn ? { ok: true, conta: j.email, plano: j.subscriptionType } : { ok: false } },
    instrucoes: 'CLAUDE.md', skills: ['.claude/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.claude', 'commands', n + '.md'), fmt: 'md' }),
    plugins(d) { fundir(path.join(ROOT, '.mcp.json'), { mcpServers: { desigma: { command: d.mcpExe, args: ['--workspace', d.workspace] } } }); fundir(path.join(ROOT, '.claude', 'settings.json'), { enabledMcpjsonServers: ['desigma'] }) },
    trava() { fundir(path.join(ROOT, '.claude', 'settings.json'), { permissions: { deny: [`Bash(${POSTAR}:*)`, 'Read(./config/**)', 'Edit(./config/**)'] } }); return 'O Claude ' + TRAVA_TXT },
    // sem acceptEdits: no modo -p, tudo o que não está na lista é negado (testado: escrever fora de dias/ e pautas/, ler config/ e "node -e" ficam bloqueados)
    // dontAsk: o que não está na lista é negado na hora; sem isso a rotina espera 5 minutos por uma aprovação que ninguém dá
    rotina: arq => ({ args: ['-p', '--permission-mode', 'dontAsk', '--allowedTools', ['Read', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'mcp__desigma', ...ESCRITA.map(d => `Edit(./${d}/**)`), ...SCRIPTS.map(s => `Bash(${s}:*)`)].join(','), '--disallowedTools', [`Bash(${POSTAR}:*)`, 'Read(./config/**)', 'Edit(./config/**)'].join(',')], stdin: fs.readFileSync(path.join(ROOT, arq), 'utf8') }),
    teste: ['-p', 'Responda apenas: ok'],
  },
  codex: {
    nome: 'ChatGPT', via: 'Codex', bin: 'codex', cor: '#10A37F',
    instalar: npm('@openai/codex'),
    login: ['login'],
    async conta(bin) { const r = await rodar(bin, ['login', 'status']); const t = r.out + r.err; return r.code === 0 && /logged in/i.test(t) ? { ok: true, conta: /api key/i.test(t) ? 'chave de API' : 'conta do ChatGPT' } : { ok: false } },
    instrucoes: 'AGENTS.md', skills: ['.agents/skills'],
    prompts: n => ({ arq: path.join(HOME, '.codex', 'prompts', n + '.md'), fmt: 'md' }),
    async plugins(d, bin) { if ((await rodar(bin, ['mcp', 'get', 'desigma'])).code === 0) return 'já estava ligado'; const r = await rodar(bin, ['mcp', 'add', 'desigma', '--', d.mcpExe, '--workspace', d.workspace]); if (r.code) throw new Error((r.err || r.out).slice(0, 200)) },
    trava: () => 'O Codex roda no sandbox workspace-write, sem rede no terminal; o código que ele escreve roda numa caixa sem rede.',
    rotina: arq => ({ args: ['exec', '--sandbox', 'workspace-write', '-c', 'sandbox_workspace_write.network_access=false', '--skip-git-repo-check', '-c', 'tools.web_search=true', pedir(arq)] }),
    teste: ['exec', '--skip-git-repo-check', 'Responda apenas: ok'],
  },
  // Antigravity CLI (Google): substituiu o Gemini CLI grátis para contas pessoais em junho de 2026.
  // Login: rodar "agy" uma vez (abre o navegador); a conta fica no Gerenciador de Credenciais do Windows.
  antigravity: {
    nome: 'Antigravity', via: 'Antigravity CLI', bin: 'agy', cor: '#3B82F6', gratis: true,
    instalar: IS_WIN ? { tipo: 'ps', cmd: 'irm https://antigravity.google/cli/install.ps1 | iex', rotulo: 'instalador oficial do Antigravity CLI' } : { tipo: 'sh', cmd: 'curl -fsSL https://antigravity.google/cli/install.sh | bash', rotulo: 'instalador oficial do Antigravity CLI' },
    antesDoLogin() { confiarAgy() },
    login: ['-p', 'Responda apenas: ok', '--print-timeout', '300s'], loginConsole: [], codigo: true,
    // conferir a conta sem abrir nada: "agy models" só lista os modelos quando há login (um "-p" sem login abriria o navegador)
    async conta(bin) {
      const c = CONTA_AGY; if (c && Date.now() - c.t < (c.ok ? 20 * 60000 : 45000)) return c.r
      const r = await rodar(bin, ['models'], { timeout: 30000 })
      const t = r.out + r.err, ok = r.code === 0 && /\t/.test(r.out)
      CONTA_AGY = { t: Date.now(), ok, r: ok ? { ok: true, conta: 'conta do Google' } : { ok: false, erro: t.trim().split('\n').pop() } }
      if (!ok) CONTA_AGY.t = Date.now() - 40000   // sem login: confere de novo logo (enquanto a pessoa entra)
      return CONTA_AGY.r
    },
    instrucoes: 'AGENTS.md', skills: ['.agents/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.agents', 'workflows', n + '.md'), fmt: 'md' }),
    plugins(d) { fundir(path.join(ROOT, '.agents', 'mcp_config.json'), { mcpServers: { desigma: { command: d.mcpExe, args: ['--workspace', d.workspace] } } }) },
    trava() { confiarAgy(); return 'O Antigravity ' + TRAVA_TXT },
    rotina: arq => ({ args: ['-p', pedir(arq), '--mode', 'accept-edits', '--print-timeout', '25m'] }),
    teste: ['-p', 'Responda apenas: ok', '--print-timeout', '90s'],
  },
  gemini: {
    nome: 'Gemini', via: 'Gemini CLI', bin: 'gemini', cor: '#4285F4', beta: true, aviso: 'O Google desligou o plano grátis do Gemini CLI em junho de 2026. Só funciona com chave paga da API do Gemini.',
    instalar: npm('@google/gemini-cli'),
    // o Gemini CLI abre o login do Google no navegador quando o tipo de login já está escolhido
    antesDoLogin() { const p = path.join(HOME, '.gemini', 'settings.json'), s = lerJSON(p, {}); if (!(s.security && s.security.auth && s.security.auth.selectedType) && !s.selectedAuthType) fundir(p, { security: { auth: { selectedType: 'oauth-personal' } } }) },
    login: ['-p', 'Responda apenas: ok'],
    loginConsole: [],
    async conta() { const ok = fs.existsSync(path.join(HOME, '.gemini', 'oauth_creds.json')) || !!process.env.GEMINI_API_KEY; const g = lerJSON(path.join(HOME, '.gemini', 'google_accounts.json'), {}); return ok ? { ok: true, conta: g.active || 'conta do Google' } : { ok: false } },
    instrucoes: 'GEMINI.md', skills: ['.gemini/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.gemini', 'commands', n + '.toml'), fmt: 'toml' }),
    plugins(d) { fundir(path.join(ROOT, '.gemini', 'settings.json'), { mcpServers: { desigma: { command: d.mcpExe, args: ['--workspace', d.workspace] } } }) },
    // sem --yolo: edições são aceitas sozinhas e o terminal só roda os scripts da lista (tools.allowed)
    trava() { fundir(path.join(ROOT, '.gemini', 'settings.json'), { tools: { allowed: SCRIPTS.map(s => `run_shell_command(${s})`), exclude: [`run_shell_command(${POSTAR})`] } }); return 'O Gemini ' + TRAVA_TXT },
    rotina: arq => ({ args: ['--skip-trust', '--approval-mode', 'auto_edit', '-p', pedir(arq)] }),
    teste: ['--skip-trust', '-p', 'Responda apenas: ok'],
  },
  // ---- outros (beta): login pelo próprio terminal do agente
  copilot: {
    nome: 'GitHub Copilot', via: 'Copilot CLI', bin: 'copilot', cor: '#8957E5', beta: true,
    instalar: npm('@github/copilot'), login: [], loginConsole: [],
    async conta() { const c = lerJSON(path.join(HOME, '.copilot', 'config.json'), {}); const u = (c.logged_in_users || [])[0] || c.last_logged_in_user; return u ? { ok: true, conta: u.login || 'conta do GitHub' } : { ok: false } },
    instrucoes: '.github/copilot-instructions.md', skills: ['.github/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.github', 'prompts', n + '.prompt.md'), fmt: 'md' }),
    plugins(d) { fundir(path.join(HOME, '.copilot', 'mcp-config.json'), { mcpServers: { desigma: { type: 'local', command: d.mcpExe, args: ['--workspace', d.workspace], tools: ['*'] } } }) },
    trava: () => 'O Copilot ' + TRAVA_TXT,
    rotina: arq => ({ args: ['-p', pedir(arq), '--allow-tool', 'write', ...SCRIPTS.flatMap(s => ['--allow-tool', `shell(${s})`]), '--deny-tool', `shell(${POSTAR})`] }),
    teste: ['-p', 'Responda apenas: ok'],
  },
  qwen: {
    nome: 'Qwen Code', via: 'Qwen Code', bin: 'qwen', cor: '#615CED', beta: true,
    instalar: npm('@qwen-code/qwen-code'), login: [], loginConsole: [],
    async conta() { return fs.existsSync(path.join(HOME, '.qwen', 'oauth_creds.json')) ? { ok: true, conta: 'conta do Qwen' } : { ok: false } },
    instrucoes: 'QWEN.md', skills: ['.qwen/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.qwen', 'commands', n + '.toml'), fmt: 'toml' }),
    plugins(d) { fundir(path.join(ROOT, '.qwen', 'settings.json'), { mcpServers: { desigma: { command: d.mcpExe, args: ['--workspace', d.workspace] } } }) },
    trava() { fundir(path.join(ROOT, '.qwen', 'settings.json'), { tools: { allowed: SCRIPTS.map(s => `run_shell_command(${s})`), exclude: [`run_shell_command(${POSTAR})`] } }); return 'O Qwen ' + TRAVA_TXT },
    rotina: arq => ({ args: ['--approval-mode', 'auto_edit', '-p', pedir(arq)] }),
    teste: ['-p', 'Responda apenas: ok'],
  },
  opencode: {
    nome: 'OpenCode', via: 'OpenCode', bin: 'opencode', cor: '#9BA7BF', beta: true,
    instalar: { tipo: 'pacote', rotulo: 'já vem no instalador do Vynco' }, login: ['auth', 'login'], loginConsole: ['auth', 'login'],
    // v2: "auth list" diz as contas ligadas; sem conta, os modelos grátis do OpenCode Zen já funcionam ("models" lista opencode/...)
    async conta(bin) {
      const a = lerJSON(path.join(HOME, '.local', 'share', 'opencode', 'auth.json'), {}), k = Object.keys(a || {}); if (k.length) return { ok: true, conta: k.join(', ') }
      const l = await rodar(bin, ['auth', 'list'], { timeout: 30000 }).catch(() => ({ code: 1, out: '' }))
      const linhas = String(l.out || '').replace(/\x1b\[[0-9;]*m/g, '').split('\n').map(x => x.trim()).filter(Boolean)
      if (l.code === 0 && linhas.length && !/no authenticated/i.test(linhas.join(' '))) return { ok: true, conta: linhas.slice(0, 3).join(', ').slice(0, 80) }
      const m = await rodar(bin, ['models'], { timeout: 60000 }).catch(() => ({ code: 1, out: '' }))
      return /^opencode\//m.test(String(m.out || '')) ? { ok: true, conta: 'modelos grátis do OpenCode Zen' } : { ok: false }
    },
    instrucoes: 'AGENTS.md', skills: ['.opencode/skills'],
    prompts: n => ({ arq: path.join(ROOT, '.opencode', 'command', n + '.md'), fmt: 'md' }),
    plugins(d) { fundir(path.join(ROOT, 'opencode.json'), { mcp: { desigma: { type: 'local', command: [d.mcpExe, '--workspace', d.workspace], enabled: true } } }) },
    trava() { fundir(path.join(ROOT, 'opencode.json'), { permission: { bash: { '*': 'deny', ...Object.fromEntries(SCRIPTS.map(s => [`${s}*`, 'allow'])), [`${POSTAR}*`]: 'deny' } } }); return 'O OpenCode ' + TRAVA_TXT },
    rotina: arq => ({ args: ['run', pedir(arq)] }),
    teste: ['run', 'Responda apenas: ok'],
  },
}
const lista = () => Object.entries(AGENTES).map(([id, a]) => ({ id, nome: a.nome, via: a.via, cor: a.cor, beta: !!a.beta, gratis: !!a.gratis, aviso: a.aviso || null }))

async function status(id) {
  const a = AGENTES[id]; if (!a) throw new Error('agente desconhecido')
  const bin = achar(a.bin)
  if (!bin) return { id, instalado: false, conectado: false }
  const c = await a.conta(bin).catch(() => ({ ok: false }))
  return { id, instalado: true, conectado: !!c.ok, conta: c.conta, plano: c.plano }
}

// ---------------------------------------------------------------- login (instala se faltar, abre o navegador, espera)
const JOBS = {}
function login(id, { console: emConsole = false } = {}) {
  const a = AGENTES[id]; if (!a) throw new Error('agente desconhecido')
  const job = JOBS[id] = { id, fase: 'conferindo', msg: `Conferindo o ${a.via}`, inicio: Date.now(), log: '' }
  ;(async () => {
    try {
      let bin = achar(a.bin)
      if (!bin) {
        Object.assign(job, { fase: 'instalando', msg: `Instalando o ${a.via} (leva um ou dois minutos)` })
        await instalar(a, job)
        bin = achar(a.bin)
        if (!bin) throw new Error(`Instalei o ${a.via}, mas não achei o comando. Feche e abra o Vynco de novo.`)
      }
      const ja = await a.conta(bin).catch(() => ({ ok: false }))
      if (ja.ok) return Object.assign(job, { fase: 'ok', msg: `Conectado`, conta: ja.conta })
      a.antesDoLogin && a.antesDoLogin()
      Object.assign(job, { fase: 'abrindo', msg: 'Abrindo o login no navegador' })
      if (emConsole || !a.login.length) console_(`Entrar no ${a.nome}`, bin, a.loginConsole || a.login)
      else {
        const p = soltar(bin, a.login, { stdio: ['pipe', 'pipe', 'pipe'] })
        let abriu = false, respondeu = false
        // o Gemini CLI novo pergunta antes de abrir o navegador ("Do you want to continue? [Y/n]"): o Vynco responde sim
        const ler = b => { job.log = (job.log + b).slice(-2000); if (!respondeu && /\[Y\/n\]|continue\?|Press Enter/i.test(job.log)) { respondeu = true; try { p.stdin.write('Y\n') } catch {} } const m = !abriu && String(b).match(/https:\/\/[^\s"'<>]+/); if (m && /auth|login|oauth|signin|device/i.test(m[0])) { abriu = true; setTimeout(() => job.fase === 'esperando' && abrirUrl(m[0]), 2500) } }
        p.stdout.on('data', ler); p.stderr.on('data', ler); p.on('error', () => {})
        job.proc = p
      }
      Object.assign(job, { fase: 'esperando', msg: 'Esperando você entrar na sua conta' })
      for (let i = 0; i < 100 && JOBS[id] === job && job.fase === 'esperando'; i++) {
        await new Promise(r => setTimeout(r, 3000))
        const c = await a.conta(bin).catch(() => ({ ok: false }))
        if (c.ok) { Object.assign(job, { fase: 'ok', msg: 'Conectado', conta: c.conta }); break }
      }
      if (job.fase === 'esperando') Object.assign(job, { fase: 'erro', msg: 'O login não terminou a tempo. Tente de novo.' })
    } catch (e) { Object.assign(job, { fase: 'erro', msg: e.message }) }
    finally { if (job.proc && job.fase !== 'esperando') { try { job.proc.kill() } catch {} } }
  })()
  return pub(job)
}
const pub = j => j && ({ id: j.id, fase: j.fase, msg: j.msg, conta: j.conta, codigo: !!(AGENTES[j.id] && AGENTES[j.id].codigo) })
function enviarCodigo(id, codigo) {
  const j = JOBS[id]; if (!j || !j.proc || j.fase !== 'esperando') throw new Error('O login não está esperando um código agora. Comece de novo.')
  const c = String(codigo || '').trim(); if (!/^[\w\-./=+]{4,512}$/.test(c)) throw new Error('Esse código não parece certo. Copie só o código que o navegador mostrou.')
  j.proc.stdin.write(c + '\n'); if (AGENTES[id].nome === 'Antigravity') CONTA_AGY = null
  return { ok: true }
}
const job = id => pub(JOBS[id])
function cancelar(id) { const j = JOBS[id]; if (j) { try { j.proc && j.proc.kill() } catch {} delete JOBS[id] } }

async function instalar(a, job) {
  const i = a.instalar
  let r
  // o OpenCode vem dentro do instalador (o do npm é a versão antiga e briga com o banco do OpenCode Desktop)
  if (i.tipo === 'pacote') throw new Error(`O ${a.via} vem no instalador do Vynco e não foi encontrado. Reinstale o Vynco para trazer de volta.`)
  if (i.tipo === 'npm') {
    // o npm que veio no pacote, rodando com o Node do próprio Vynco: quem não tem o Node.js não precisa instalar nada
    const cli = path.join(PACOTE, 'npm', 'package', 'bin', 'npm-cli.js')
    if (fs.existsSync(cli)) {
      const pre = NPM_VYNCO(); fs.mkdirSync(pre, { recursive: true })
      // os atalhos .cmd do npm procuram node.exe na própria pasta: deixa uma cópia do Node do Vynco ali (uma vez)
      const nodeAli = path.join(pre, IS_WIN ? 'node.exe' : 'node')
      if (!fs.existsSync(nodeAli) || fs.statSync(nodeAli).size !== fs.statSync(process.execPath).size) { try { fs.rmSync(nodeAli, { force: true }); fs.linkSync(process.execPath, nodeAli) } catch { fs.copyFileSync(process.execPath, nodeAli) } }
      r = await rodar(process.execPath, [cli, 'i', '-g', '--prefix', pre, '--no-fund', '--no-audit', i.pkg], { timeout: 600000 })
    } else {
      const npmBin = achar('npm')
      if (!npmBin) throw new Error(`Para instalar o ${a.via} o Vynco precisa do npm, que vem no instalador do Vynco. Reinstale o Vynco e tente de novo.`)
      r = await rodar(npmBin, ['i', '-g', i.pkg], { timeout: 600000 })
    }
  } else if (i.tipo === 'ps') r = await rodar('powershell.exe', ['-NoProfile', '-Command', i.cmd], { timeout: 600000 })
  else r = await rodar('sh', ['-c', i.cmd], { timeout: 600000 })
  job.log = (r.out + r.err).slice(-2000)
  if (r.code) throw new Error(`Não consegui instalar o ${a.via}: ${(r.err || r.out).trim().split('\n').pop().slice(0, 200)}`)
}

// ---------------------------------------------------------------- sincronização (skills, prompts, plugins, trava, teste)
const ROTINAS = { 'daily-ui': { titulo: 'Gerar o Daily UI de hoje', prompt: 'prompts/daily-ui.md' }, 'pauta-noticias': { titulo: 'Montar os carrosséis de notícias', prompt: 'prompts/pauta-noticias.md' } }
const skillsFonte = () => { try { return fs.readdirSync(path.join(FONTE, 'skills')).filter(n => fs.existsSync(path.join(FONTE, 'skills', n, 'SKILL.md'))) } catch { return [] } }
function copiarPasta(de, para) { fs.mkdirSync(para, { recursive: true }); for (const f of fs.readdirSync(de, { withFileTypes: true })) { const a = path.join(de, f.name), b = path.join(para, f.name); f.isDirectory() ? copiarPasta(a, b) : fs.copyFileSync(a, b) } }

let SYNC = null
// os arquivos que cada IA lê dentro do Vynco (regras, skills, prompts e trava); servem à sincronização e ao restaurar
function escreverInstrucoes(a) { escrever(path.join(ROOT, a.instrucoes), `<!-- gerado pelo Vynco a partir de agent/AGENTS.md: edite lá e sincronize de novo -->\n${fs.readFileSync(path.join(FONTE, 'AGENTS.md'), 'utf8')}`) }
function copiarSkills(a, skills) { for (const dir of a.skills) for (const n of skills) copiarPasta(path.join(FONTE, 'skills', n), path.join(ROOT, dir, n)) }
function copiarPrompts(a, rot) {
  for (const [rid, r] of rot) {
    const { arq, fmt } = a.prompts('vynco-' + rid), corpo = fs.readFileSync(path.join(ROOT, r.prompt), 'utf8')
    escrever(arq, fmt === 'toml' ? `description = ${JSON.stringify(r.titulo)}\nprompt = """\n${corpo.replace(/"""/g, '\\"\\"\\"')}\n"""\n` : `---\ndescription: ${r.titulo}\n---\n\n${corpo}`)
  }
}
// instalar ou atualizar o Vynco troca a pasta do app e apaga esses arquivos (a trava inclusive): o servidor refaz tudo ao abrir
function restaurar(id, desigma, comPlugins) {
  const a = AGENTES[id]; if (!a) return
  escreverInstrucoes(a); copiarSkills(a, skillsFonte()); copiarPrompts(a, Object.entries(ROTINAS)); a.trava()
  if (comPlugins && desigma && desigma.mcpOk) Promise.resolve().then(() => a.plugins(desigma, achar(a.bin))).catch(() => {})
}
function sincronizar(id, desigma, { reserva = false } = {}) {
  const a = AGENTES[id]; if (!a) throw new Error('agente desconhecido')
  if (SYNC && !SYNC.fim) throw new Error('A sincronização já está rodando.')
  const skills = skillsFonte(), rot = Object.entries(ROTINAS)
  const passos = [
    { id: 'conta', rotulo: `Conferindo a sua conta do ${a.nome}` },
    { id: 'instrucoes', rotulo: 'Ensinando as regras do Vynco' },
    { id: 'skills', rotulo: `Instalando ${skills.length} skills` },
    { id: 'prompts', rotulo: `Copiando ${rot.length} prompts das rotinas` },
    { id: 'plugins', rotulo: 'Ligando o Desigma (plugin MCP)' },
    { id: 'trava', rotulo: 'Travando a publicação para o agente' },
    { id: 'teste', rotulo: `Testando uma resposta do ${a.nome}` },
  ].map(p => ({ ...p, estado: 'espera', detalhe: '' }))
  SYNC = { agente: id, nome: a.nome, passos, inicio: Date.now(), fim: null, ok: false, resumo: { skills: 0, prompts: 0, plugins: 0 } }
  const S = SYNC
  const passo = async (pid, fn) => {
    const p = passos.find(x => x.id === pid); if (S.cancelado) { p.estado = 'pulado'; return 'pulado' }
    p.estado = 'rodando'
    const t0 = Date.now()
    try { const d = await fn(); p.estado = d && d.aviso ? 'aviso' : 'ok'; p.detalhe = (d && (d.aviso || d.detalhe)) || '' } catch (e) { p.estado = 'falhou'; p.detalhe = e.message }
    const falta = 450 - (Date.now() - t0); if (falta > 0) await new Promise(r => setTimeout(r, falta))   // dá tempo de ler cada passo
    return p.estado
  }
  ;(async () => {
    const bin = achar(a.bin)
    if (await passo('conta', async () => {
      if (!bin) throw new Error(`O ${a.via} não está instalado.`)
      const c = await a.conta(bin); if (!c.ok) throw new Error('Você ainda não entrou na sua conta.')
      return { detalhe: c.conta }
    }) === 'falhou') { passos.filter(p => p.estado === 'espera').forEach(p => (p.estado = 'pulado')); S.fim = Date.now(); return }

    await passo('instrucoes', () => { escreverInstrucoes(a); return { detalhe: a.instrucoes } })
    await passo('skills', () => {
      copiarSkills(a, skills)
      S.resumo.skills = skills.length
      return { detalhe: skills.join(', ') }
    })
    await passo('prompts', () => {
      copiarPrompts(a, rot)
      S.resumo.prompts = rot.length
      return { detalhe: rot.map(([rid]) => '/vynco-' + rid).join(', ') }
    })
    await passo('plugins', async () => {
      if (!desigma || !desigma.mcpOk) return { aviso: 'Desigma não encontrado neste computador. Dá para ligar depois em Ajustes.' }
      const r = await a.plugins(desigma, bin); S.resumo.plugins = 1
      return { detalhe: r || 'desigma' }
    })
    await passo('trava', () => ({ detalhe: a.trava() }))
    await passo('teste', async () => {
      const r = await rodar(bin, a.teste, { timeout: 120000 })
      if (r.code !== 0 || !/ok/i.test(r.out)) return { aviso: 'O agente demorou ou não respondeu. As rotinas devem funcionar mesmo assim; se não, sincronize de novo.' }
      return { detalhe: 'respondeu "ok"' }
    })
    if (S.cancelado) return   // cancelada no meio: não marca como sincronizada
    if (reserva) C.save({ agenteReserva: { id, sincronizado: new Date().toISOString() } })
    else C.save({ agente: { id, sincronizado: new Date().toISOString(), desigma: S.resumo.plugins > 0 } })
    S.ok = !passos.some(p => p.estado === 'falhou'); S.fim = Date.now()
  })()
  return estadoSync()
}
const estadoSync = () => SYNC && { agente: SYNC.agente, nome: SYNC.nome, passos: SYNC.passos, fim: SYNC.fim, ok: SYNC.ok, resumo: SYNC.resumo, cancelado: !!SYNC.cancelado }
// para de esperar: o passo que está rodando termina sozinho, os próximos são pulados, e dá para sincronizar de novo na hora
function cancelarSync() { if (!SYNC || SYNC.fim) return estadoSync(); SYNC.cancelado = true; SYNC.passos.filter(p => p.estado === 'espera').forEach(p => (p.estado = 'pulado')); SYNC.fim = Date.now(); return estadoSync() }

// ---------------------------------------------------------------- modelo e esforço de cada IA (Ajustes → Modelo e esforço)
// Dois tipos de tarefa: "criar" (as rotinas que fazem posts) e "ler" (análise do perfil e busca da Rede).
// Vazio = o padrão da conta. Só vale para as IAs que aceitam escolher pela linha de comando.
const ESFORCOS = ['low', 'medium', 'high', 'xhigh', 'max']
const SEGURO = /^[\w.\-:/]{1,80}$/   // o nome do modelo vai para a linha de comando: nada de espaço, aspas ou símbolos
const ESCOLHA = {
  claude: { modelo: m => ['--model', m], esforco: e => ['--effort', e], modelos: [['haiku', 'Haiku', 'rápido, gasta menos'], ['sonnet', 'Sonnet', 'equilibrado'], ['opus', 'Opus', 'mais capaz'], ['fable', 'Fable', 'o mais capaz, gasta mais']] },
  antigravity: { modelo: m => ['--model', m], esforco: e => ['--effort', e], lista: true },
  // Codex: o esforço vai como configuração (model_reasoning_effort) e só tem até "high"
  codex: { modelo: m => ['-m', m], esforco: e => ['-c', `model_reasoning_effort=${e === 'low' ? 'low' : e === 'medium' ? 'medium' : 'high'}`], depois: 1, livre: true },
  // OpenCode: "opencode models" lista provedor/modelo (os grátis do OpenCode Zen mudam toda semana: nada de lista fixa). Sem esforço.
  opencode: { modelo: m => ['-m', m], depois: 1, lista: true, semEsforco: true },
}
const MODELOS_VIVOS = {}   // lista lida da própria IA (1 hora de cache)
async function modelosDe(id) {
  const e = ESCOLHA[id]; if (!e) return []
  if (e.modelos) return e.modelos.map(([v, n, d]) => ({ v, n, d }))
  if (!e.lista) return []
  const c = MODELOS_VIVOS[id]; if (c && Date.now() - c.t < 36e5) return c.l
  const bin = achar(AGENTES[id].bin); if (!bin) return []
  const r = await rodar(bin, ['models'], { timeout: 30000 }).catch(() => ({ code: 1, out: '' }))
  const l = id === 'opencode'
    ? r.out.split('\n').map(x => x.trim()).filter(x => /^[\w.\-]+\/[\w.\-:/]+$/.test(x) && SEGURO.test(x)).slice(0, 200).map(v => ({ v, n: v, d: /free|gratis/i.test(v) ? 'grátis, pode sair do ar' : '' }))
    : r.out.split('\n').map(x => x.trim().split('\t')).filter(x => x.length >= 2 && SEGURO.test(x[0])).map(([v, n]) => ({ v, n: n.trim() }))
  if (l.length) MODELOS_VIVOS[id] = { t: Date.now(), l }
  return l
}
function escolhaDe(id, tipo, forcar) {
  const e = ESCOLHA[id], c = forcar || ((C.load().ia || {})[id] || {})[tipo] || {}
  if (!e) return []
  const x = []
  // o modelo escolhido sumiu da lista (comum nos grátis)? volta para o padrão da IA em vez de falhar
  const viva = e.lista && MODELOS_VIVOS[id]?.l, sumiu = viva && c.modelo && !viva.some(m => m.v === c.modelo)
  if (c.modelo && SEGURO.test(c.modelo) && !sumiu) x.push(...e.modelo(c.modelo))
  if (c.esforco && e.esforco && ESFORCOS.includes(c.esforco)) x.push(...e.esforco(c.esforco))
  return x
}
function comEscolha(id, tipo, args, forcar) { const x = escolhaDe(id, tipo, forcar); if (!x.length) return args; const d = ESCOLHA[id].depois || 0; return [...args.slice(0, d), ...x, ...args.slice(d)] }
function salvarEscolha(id, tipo, { modelo = '', esforco = '' } = {}) {
  if (!ESCOLHA[id]) throw new Error('Esta IA não deixa escolher modelo nem esforço.')
  if (!['criar', 'ler'].includes(tipo)) throw new Error('tipo de tarefa desconhecido')
  modelo = String(modelo || '').trim(); esforco = String(esforco || '').trim()
  if (modelo && !SEGURO.test(modelo)) throw new Error('Esse nome de modelo não parece certo: use só letras, números, ponto, hífen e barra.')
  if (esforco && !ESFORCOS.includes(esforco)) throw new Error('esforço desconhecido')
  C.save({ ia: { [id]: { [tipo]: { modelo, esforco } } } })
  return { ok: true }
}
// "Testar agora": um pedido curto, com o modelo escolhido, para ver se a IA responde e quanto demora
async function testar(id) {
  const a = AGENTES[id]; if (!a || !a.teste) throw new Error('IA desconhecida.')
  const bin = achar(a.bin); if (!bin) return { ok: false, msg: `O ${a.via} não está instalado.` }
  const t0 = Date.now(), r = await rodar(bin, ESCOLHA[id] ? comEscolha(id, 'criar', a.teste) : a.teste, { timeout: 120000 }).catch(e => ({ code: 1, out: '', err: e.message }))
  const ms = Date.now() - t0, ok = r.code === 0 && /\bok\b/i.test(r.out)
  return { ok, ms, msg: ok ? 'Respondeu.' : String((r.err || r.out || 'sem resposta').trim().split('\n').pop()).slice(0, 200) }
}
const escolhaPub = id => ({ criar: ((C.load().ia || {})[id] || {}).criar || {}, ler: ((C.load().ia || {})[id] || {}).ler || {} })

// ---------------------------------------------------------------- rotinas (o agente escolhido, sem ninguém no teclado)
function rotina(id, rid) {
  const a = AGENTES[id]; if (!a) throw new Error('agente desconhecido')
  const r = require('./modelos.js').preparar(rid)   // escreve as instruções do modelo a partir do perfil
  const bin = achar(a.bin); if (!bin) throw new Error(`O ${a.via} não está instalado.`)
  const { args, stdin } = a.rotina(r.prompt)
  const p = soltar(bin, comEscolha(id, 'criar', args), { stdio: ['pipe', 'pipe', 'pipe'] })
  p.stdin.end(stdin || '')
  return p
}
// comando para o Agendador de Tarefas do Windows
function agendamento(id, rid) {
  const a = AGENTES[id] || AGENTES.claude, r = require('./modelos.js').preparar(rid)
  const { args, stdin } = a.rotina(r.prompt)
  const linha = [a.bin, ...args.map(aspas)].join(' ') + (stdin ? ` < ${r.prompt.replace(/\//g, '\\')}` : '')
  return `schtasks /Create /SC WEEKLY /D MON,TUE,WED,THU,FRI /ST 08:00 /TN "Vynco - ${r.titulo}" /TR "cmd /c cd /d ${ROOT} && ${linha.replace(/"/g, '\\"')}"`
}

// ---------------------------------------------------------------- pergunta avulsa (ex.: análise do perfil)
// Só leitura e busca na web: a IA não escreve arquivos nem roda comandos. Roda numa pasta vazia, longe do motor e do cofre.
// O texto vai pela entrada padrão (nada de textos longos na linha de comando).
const LEITURA = {
  claude: ['-p', '--allowedTools', 'WebFetch,WebSearch', '--disallowedTools', 'Bash,Edit,Write'],
  codex: ['exec', '--sandbox', 'read-only', '--skip-git-repo-check', '-c', 'tools.web_search=true', '-'],
  gemini: ['--skip-trust', '-p', 'Siga as instruções recebidas acima.'],
  antigravity: ['-p', 'Leia o arquivo pergunta.md nesta pasta e responda exatamente como ele pede. Só leitura e pesquisa na web: não crie nem altere arquivos.', '--mode', 'plan', '--print-timeout', '6m'],
  qwen: ['-p', 'Siga as instruções recebidas acima.'],
}
// a escolha mais barata de cada IA, para tarefas que são só raciocínio (entender um pedido, montar um plano)
const BARATO = { claude: { modelo: 'haiku', esforco: 'low' }, codex: { esforco: 'low' }, antigravity: { esforco: 'low' } }
const nomeBarato = id => { const b = BARATO[id]; if (!b) return AGENTES[id] ? AGENTES[id].nome : id; const m = b.modelo && (ESCOLHA[id].modelos || []).find(x => x[0] === b.modelo); return `${AGENTES[id].nome}${m ? ' ' + m[1] : ''} · esforço baixo` }
// saída em JSON (Claude e Codex) para saber quantos tokens a tarefa usou
const COM_USO = {
  claude: args => [...args, '--output-format', 'json'],
  codex: args => [args[0], '--json', ...args.slice(1)],
}
// lê o texto e o uso de uma saída. Sem números da IA, estima pelo tamanho do texto (4 caracteres ≈ 1 token) e marca como estimado.
function lerUso(id, saida, entrada = '') {
  const est = t => Math.ceil(String(t || '').length / 4)
  if (id === 'claude') {
    let j = null; const t = String(saida || '').trim()
    try { j = JSON.parse(t.slice(t.indexOf('{'))) } catch { }
    if (j && (j.type === 'result' || (j.usage && 'result' in j))) {
      const u = j.usage || {}, modelos = Object.keys(j.modelUsage || {})
      const ent = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0)
      return { texto: String(j.result || ''), erro: j.is_error ? String(j.result || 'erro') : null, uso: { entrada: ent, saida: u.output_tokens || 0, cache: u.cache_read_input_tokens || 0, total: ent + (u.output_tokens || 0), custoUsd: typeof j.total_cost_usd === 'number' ? +j.total_cost_usd.toFixed(4) : null, modelo: modelos.join(', ') || null, estimado: false } }
    }
  }
  if (id === 'codex') {
    let ent = 0, sai = 0, cache = 0, achou = false; const msgs = []
    for (const l of String(saida || '').split('\n')) {
      let j; try { j = JSON.parse(l) } catch { continue }
      const u = j.usage || (j.msg && j.msg.info && j.msg.info.total_token_usage)
      if (j.type === 'turn.completed' && u) { achou = true; ent += u.input_tokens || 0; sai += u.output_tokens || 0; cache += u.cached_input_tokens || 0 }
      const it = j.item || {}
      if (j.type === 'item.completed' && (it.type === 'agent_message' || it.item_type === 'assistant_message') && it.text) msgs.push(it.text)
    }
    if (achou || msgs.length) return { texto: msgs.join('\n') || String(saida || ''), erro: null, uso: { entrada: ent, saida: sai, cache, total: ent + sai, custoUsd: null, modelo: null, estimado: !achou } }
  }
  return { texto: String(saida || ''), erro: null, uso: { entrada: est(entrada), saida: est(saida), cache: 0, total: est(entrada) + est(saida), custoUsd: null, modelo: null, estimado: true } }
}

async function perguntar(id, texto, { timeout = 240000, barato = false, detalhe = false } = {}) {
  const a = AGENTES[id], args = LEITURA[id]
  if (!a || !args) throw new Error('Esta função usa o Claude, o ChatGPT ou o Gemini. Troque de IA em Ajustes.')
  const bin = achar(a.bin); if (!bin) throw new Error(`O ${a.via} não está instalado.`)
  const pasta = C.ws('perfis', '.ia'); fs.mkdirSync(pasta, { recursive: true })
  if (id === 'antigravity') fs.writeFileSync(path.join(pasta, 'pergunta.md'), texto, 'utf8')
  let lin = comEscolha(id, 'ler', args, barato ? BARATO[id] : undefined)
  if (detalhe && COM_USO[id]) lin = COM_USO[id](lin)
  const r = await rodar(bin, lin, { stdin: id === 'antigravity' ? null : texto, timeout, cwd: pasta })
  if (r.code !== 0 && !r.out.trim()) throw new Error(`O ${a.nome} não respondeu${r.err ? ': ' + r.err.trim().split('\n').pop().slice(0, 200) : '.'}`)
  if (r.code !== 0 && /limit|quota|rate.?limit|429|usage|credit|crédito|exceeded|esgot/i.test(r.out.slice(-600))) throw new Error(`O ${a.nome} chegou ao limite de uso: ${r.out.trim().split('\n').pop().slice(0, 160)}`)
  if (!detalhe) return r.out
  const x = lerUso(id, r.out, texto)
  if (x.erro) throw new Error(`O ${a.nome} não conseguiu: ${x.erro.slice(0, 200)}`)
  return x
}

// ---------------------------------------------------------------- pedido (as instruções num arquivo, como as rotinas, com o uso no fim)
function executar(id, arq) {
  const a = AGENTES[id]; if (!a) throw new Error('agente desconhecido')
  const bin = achar(a.bin); if (!bin) throw new Error(`O ${a.via} não está instalado.`)
  const { args, stdin } = a.rotina(arq)
  let lin = comEscolha(id, 'criar', args)
  if (COM_USO[id]) lin = COM_USO[id](lin)
  const p = soltar(bin, lin, { stdio: ['pipe', 'pipe', 'pipe'] })
  p.stdin.end(stdin || '')
  return p
}

module.exports = { preparar, PACOTE, restaurar, testar, BARATO, nomeBarato, lerUso, executar, ESCOLHA, ESFORCOS, modelosDe, salvarEscolha, escolhaPub, AGENTES, ROTINAS, lista, status, login, job, cancelar, enviarCodigo, sincronizar, estadoSync, cancelarSync, rotina, agendamento, achar, abrirUrl, perguntar }
