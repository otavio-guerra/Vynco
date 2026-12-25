'use strict'
// Vynco · demonstração: os dados de exemplo e as respostas falsas do servidor (site estático, sem o servidor local).
// Carrega logo depois de app.js. No app de verdade (DEMO falso) nada daqui é usado.
const svgDemo = cor => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><radialGradient id="c" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="${cor}" stop-opacity=".55"/><stop offset="1" stop-color="#0e1524"/></radialGradient></defs><rect width="400" height="500" fill="url(#c)"/><path d="M0 380 120 300l80 50 90-70 110 90v130H0z" fill="${cor}" opacity=".45"/><path d="M186 170h28l10 120h-48z" fill="#eef1f8"/><circle cx="200" cy="155" r="14" fill="#ffb547"/><path d="M200 155 400 110v90z" fill="#ffb547" opacity=".22"/></svg>`)
const D = DEMO && (() => {
  const ja = store.get('onboarded') === '1' || ['inicio', 'fila', 'rotinas', 'ajustes', 'calendario', 'rede', 'conexoes', 'vagas', 'biblioteca', 'perfil'].includes(new URLSearchParams(location.search).get('tela'))
  return {
    linkedin: { proprio: false, connected: ja, name: ja ? 'Seu Nome' : null, expiresAt: Date.now() + 59 * 864e5, via: 'vynco', redirectUri: 'http://localhost:8765/callback' },
    agentes: { claude: { instalado: true, conectado: false }, codex: { instalado: false, conectado: false }, antigravity: { instalado: false, conectado: false }, gemini: { instalado: false, conectado: false }, copilot: {}, qwen: {}, opencode: { instalado: false, conectado: false } },
    escolhido: ja ? 'claude' : null, sincronizado: ja,
    lista: [['claude', 'Claude', 'Claude Code', '#D97757'], ['codex', 'ChatGPT', 'Codex', '#10A37F'], ['antigravity', 'Antigravity', 'Antigravity CLI', '#3B82F6'], ['gemini', 'Gemini', 'Gemini CLI', '#4285F4'], ['copilot', 'GitHub Copilot', 'Copilot CLI', '#8957E5', 1], ['qwen', 'Qwen Code', 'Qwen Code', '#615CED', 1], ['opencode', 'OpenCode', 'OpenCode', '#9BA7BF', 1]].map(([id, nome, via, cor, beta]) => ({ id, nome, via, cor, beta: !!beta })),
    jobs: {}, sync: null, posts: {}, rotinas: { dicas: { ativo: true, dias: [2], hora: '08:00' }, pergunta: { ativo: true, dias: [5], hora: '09:00' } }, tarefas: [], ops: 0, gasto: 0, analise: null, rede: { conexoes: [], seguir: [], vagas: [], prefs: {} }, redeEstado: null,
    perfil: { id: 'principal', nome: 'Seu Nome', area: ja ? 'Design de produto' : '', publico: '', objetivo: '', tom: '', temas: [], evitar: [], links: { site: '', portfolio: '' }, sobre: '', pilares: [], marca: { cores: { principal: '', secundaria: '', acento: '', fundo: '', texto: '' }, fontes: { titulo: '', texto: '' }, estilo: '', referencias: [], aplicarNoMotor: false, usarNoEstudio: true }, analise: null, atualizado: null },
    // biblioteca de exemplo: imagens desenhadas aqui mesmo (wireframes), nenhuma peça real
    midia: [['#4cc2ff', 'tela-de-login.png', 'envio', 'Tela de login com campos de e-mail e senha.'], ['#8b7cff', 'antes.png', 'envio', ''], ['#3ddc84', 'depois.png', 'envio', ''], ['#ffb547', 'daily-ui-003.png', 'dailyui', '']].map(([cor, nome, origem, alt], k) => ({
      arquivo: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#16203a"/><rect x="40" y="40" width="320" height="260" rx="18" fill="${cor}" opacity=".22"/><circle cx="112" cy="112" r="30" fill="${cor}"/><path d="M40 280 150 175l70 60 50-40 90 80v5H40z" fill="${cor}" opacity=".6"/><rect x="40" y="340" width="230" height="22" rx="11" fill="#fff" opacity=".35"/><rect x="40" y="380" width="300" height="16" rx="8" fill="#fff" opacity=".18"/><rect x="40" y="410" width="200" height="16" rx="8" fill="#fff" opacity=".18"/></svg>`),
      nome, tipo: 'imagem', bytes: 180000 + k * 41000, largura: 1080, altura: 1350, criado: Date.now() - k * 36e5, origem, alt, avisos: [], apagavel: origem === 'envio' })).concat([
      { arquivo: 'demo:processo.mp4', nome: 'processo.mp4', tipo: 'video', bytes: 8.4 * 1048576, criado: Date.now() - 9e6, origem: 'envio', alt: '', avisos: [], apagavel: true },
      { arquivo: 'demo:guia.pdf', nome: 'guia-de-estilo.pdf', tipo: 'documento', bytes: 2.1 * 1048576, criado: Date.now() - 2e7, origem: 'envio', alt: '', avisos: [], apagavel: true }]),
    fila: [
      { kind: 'dailyui', id: '003', title: 'Daily UI 003 · Tela de entrada', formato: 'gif', cover: svgDemo('#8b7cff'), hasFile: true, approved: false, published: null, caption: 'Daily UI 003 · Tela de entrada\n\nUm campo por vez, erro que explica o que fazer e foco sempre visível.\n\n- Rótulo fora do campo, para não sumir ao digitar\n- Mensagem de erro perto do erro\n- Botão com o verbo da ação\n\n#dailyui #uidesign #ux' },
      { kind: 'noticias', id: 'hoje-a', title: 'Carrossel A · notícias do dia', formato: 'carrossel', paginas: 7, cover: svgDemo('#4cc2ff'), hasFile: true, approved: false, published: null, caption: 'O assunto do dia em 7 slides: o que aconteceu, o outro lado e o que muda para quem desenha.\n\nFontes checadas no último slide.\n\n#design #ia #tecnologia' },
      { kind: 'avulsos', id: 'processo', title: 'Vídeo · bastidores de um projeto', formato: 'video', hasFile: true, approved: false, published: null, caption: 'Quarenta segundos de processo: do rascunho à tela final.\n\nO que você mudaria?\n\n#processo #design' },
      { kind: 'avulsos', id: 'antes-depois', title: 'Antes e depois · 4 telas', formato: 'multi', arquivos: [svgDemo('#3ddc84'), svgDemo('#ffb547'), svgDemo('#ff7a85'), svgDemo('#4cc2ff')], cover: svgDemo('#3ddc84'), hasFile: true, approved: false, published: null, caption: 'Quatro telas, antes e depois do redesenho.\n\nArraste para o lado e diga qual mudança você notou primeiro.\n\n#uxdesign #redesign' },
      { kind: 'avulsos', id: 'reflexao', title: 'Só texto · uma lição da semana', formato: 'texto', hasFile: true, approved: true, published: null, agendado: new Date(new Date().setHours(33, 0, 0, 0)).toISOString(), caption: 'Uma lição desta semana: mostrar o rascunho cedo economiza três rodadas de ajuste.\n\nO que você aprendeu esta semana?' },
      { kind: 'series', id: '04', title: 'Série 04 · ferramentas', formato: 'imagem', cover: svgDemo('#ffb547'), hasFile: true, approved: true, published: null, agendado: new Date(new Date().setHours(42, 0, 0, 0)).toISOString(), caption: 'As ferramentas que eu abro todo dia, e por quê.\n\n#design #ferramentas' },
      { kind: 'series', id: '03', title: 'Série 03 · apresentação', formato: 'imagem', cover: svgDemo('#ff7a85'), hasFile: true, approved: true, published: { link: 'https://github.com/otavio-guerra/vynco', quando: new Date(Date.now() - 864e5).toISOString() }, caption: 'Quem sou eu, em uma imagem.\n\n#portfolio' },
    ],
  }
})()
const ag = id => D.lista.find(a => a.id === id)
// os mesmos modelos de engine/modelos.js (a demonstração não tem servidor)
const MODELOS_DEMO = [['noticias-da-area', 'Notícias da sua área', 'carrossel', 1, 'semanal', 'O assunto mais quente da semana na sua área, com o que aconteceu, o outro lado e a sua leitura. Fontes checadas.'], ['dicas', 'Dicas práticas', 'carrossel', 0, 'semanal', 'De 5 a 7 dicas curtas e acionáveis sobre um dos seus pilares, uma por slide.'], ['mito-verdade', 'Mito ou verdade', 'carrossel', 0, 'quinzenal', 'Crenças comuns da sua área desmontadas com argumentos simples.'], ['passo-a-passo', 'Passo a passo', 'carrossel', 0, 'quinzenal', 'Como fazer algo que o seu público precisa, em etapas claras.'], ['licao', 'Lição aprendida', 'texto', 0, 'semanal', 'Uma história curta: o que aconteceu, o que você aprendeu e o que faria diferente.'], ['bastidores', 'Bastidores do trabalho', 'texto', 0, 'quinzenal', 'Um processo, uma rotina ou uma ferramenta do seu dia a dia, contado com honestidade.'], ['opiniao', 'Opinião sobre uma tendência', 'texto', 1, 'quinzenal', 'Uma tendência recente da área e o seu ponto de vista, com os dois lados.'], ['pergunta', 'Pergunta para a rede', 'texto', 0, 'semanal', 'Um post curto que termina numa pergunta e puxa conversa nos comentários.'], ['recomendacao', 'Recomendação', 'texto', 0, 'mensal', 'Um livro, curso, ferramenta ou pessoa que ajudou você, e por quê.'], ['daily-ui', 'Daily UI', 'imagem', 0, 'diario', 'A tela do desafio Daily UI do dia, com as decisões de UX numeradas.', 1]]
  .map(([id, titulo, formato, web, freq, desc, design]) => ({ id, titulo, formato, web: !!web, freq, desc, design: !!design, freqTxt: { diario: 'todo dia útil', semanal: 'uma vez por semana', quinzenal: 'a cada 15 dias', mensal: 'uma vez por mês' }[freq] }))
// imagem de exemplo desenhada na hora (wireframe colorido), para a demonstração
const PLANO_DEMO = () => ({ nivel: 'normal', motivo: 'A sua semana está em 61%: carrossel (o mais pesado) cai para 1 por semana e a IA reserva divide o resto.', slots: [[1, 'dicas', 'Dicas práticas', 'carrossel', 'principal'], [3, 'licao', 'Lição aprendida', 'texto', 'reserva'], [5, 'pergunta', 'Pergunta para a rede', 'texto', 'principal']].map(([dia, modelo, titulo, formato, ia]) => ({ dia, modelo, titulo, formato, criar: '07:00', publicar: '12:00', ia })) })
const usoDemo = () => ({ mes: new Date().toISOString().slice(0, 7), operacoes: D.ops, gasto: D.gasto, semPreco: D.tarefas.filter(t => t.op !== 'melhorar').reduce((s, t) => s + t.itens.length, 0), limiteMensal: 30, orcamentoMensal: 10 })
const RECURSOS_DEMO = {
  gerar: { proporcoes: [['social_post_4_5', '4:5 · feed'], ['square_1_1', '1:1'], ['widescreen_16_9', '16:9'], ['social_story_9_16', '9:16 · story']], resolucoes: [['1k', '1K'], ['2k', '2K'], ['4k', '4K']], modelos: [['realism', 'Realismo'], ['fluid', 'Fluido'], ['zen', 'Zen'], ['flexible', 'Flexível'], ['super_real', 'Super real'], ['editorial_portraits', 'Retratos editoriais']], maxVersoes: 4 },
  melhorar: { fatores: ['2x', '4x', '8x', '16x'], maxPixels: 25.3e6, otimizado: [['standard', 'Padrão'], ['art_n_illustration', 'Arte e ilustração'], ['films_n_photography', 'Cinema e fotografia'], ['3d_renders', 'Renders 3D']] },
  refinar: {},
  video: { maxImagem: 10485760, modelos: [
    { id: 'kling', nome: 'Kling 2.6 Pro', dica: 'movimento natural e realista', duracoes: ['5', '10'], proporcoes: [['widescreen_16_9', '16:9'], ['social_story_9_16', '9:16 · story'], ['square_1_1', '1:1']], negativo: true, audio: true },
    { id: 'seedance', nome: 'Seedance 2.0 Pro', dica: 'cenas mais longas, câmera parada ou livre', duracoes: ['5', '10'], resolucoes: [['720p', '720p'], ['1080p', '1080p']], proporcoes: [['widescreen_16_9', '16:9'], ['social_story_9_16', '9:16 · story'], ['square_1_1', '1:1'], ['traditional_3_4', '3:4'], ['classic_4_3', '4:3']], camera: true, audio: true }] },
}
async function apiDemo(path, data) {
  await espera(160)
  const q = new URL(path, 'http://x'), id = q.searchParams.get('id') || (data && data.id)
  const it = data && D.fila.find(i => i.kind === data.kind && i.id === data.id)
  const status = () => ({ reserva: D.reserva || null, standby: D.standby || { disponivel: true, ligado: false }, agente: D.escolhido ? { id: D.escolhido, nome: ag(D.escolhido).nome, via: ag(D.escolhido).via, instalado: true, conectado: true, conta: 'voce@exemplo.com', sincronizado: D.sincronizado ? new Date().toISOString() : null } : null, linkedin: { ...D.linkedin, dias: Math.floor((D.linkedin.expiresAt - Date.now()) / 864e5), contas: D.linkedin.connected ? [{ id: 'demo', nome: D.linkedin.name, expiresAt: D.linkedin.expiresAt, dias: Math.floor((D.linkedin.expiresAt - Date.now()) / 864e5), valida: true, ativa: true }] : [] }, desigma: { mcpOk: true, exeOk: true, registered: D.sincronizado, workspace: 'C:\\Users\\voce\\Documents\\desigma', exe: 'C:\\Programas\\desigma\\desigma.exe', mcpExe: 'C:\\Programas\\desigma\\desigma-mcp.exe', project: '' }, config: { assetsDir: 'examples/assets', dailyUiStart: '2026-11-03' } })
  switch (q.pathname) {
    case '/api/status': return status()
    case '/api/agente/testar': { await espera(900); const x = D.agentes[data.id] || {}; return x.conectado ? { ok: true, ms: 2400 + Math.round(Math.random() * 3000), msg: 'Respondeu.' } : { ok: false, ms: 300, msg: 'Falta entrar na conta.' } }
    case '/api/agentes': return { escolhido: D.escolhido, reserva: D.reserva?.id || null, agentes: D.lista.map(a => ({ ...a, ...D.agentes[a.id] })) }
    case '/api/agente/login': {
      const a = D.agentes[id], j = D.jobs[id] = { id, fase: 'conferindo', msg: '' }
      ;(async () => {
        if (!a.instalado) { Object.assign(j, { fase: 'instalando', msg: `Instalando o ${ag(id).via}` }); await espera(2200); a.instalado = true }
        if (!a.conectado) { Object.assign(j, { fase: 'abrindo', msg: 'Abrindo o login no navegador' }); await espera(900); Object.assign(j, { fase: 'esperando', msg: 'Esperando você entrar na sua conta' }); await espera(2000) }
        a.conectado = true; Object.assign(j, { fase: 'ok', msg: 'Conectado', conta: 'voce@exemplo.com' })
      })()
      return j
    }
    case '/api/agente/job': return D.jobs[id] || {}
    case '/api/agente/cancelar': delete D.jobs[id]; return { ok: true }
    case '/api/agente/escolher': D.escolhido = id; return { ok: true }
    case '/api/sync/cancelar': if (D.sync && !D.sync.fim) { D.sync.cancelado = true; D.sync.passos.filter(p => p.estado === 'espera').forEach(p => (p.estado = 'pulado')); D.sync.fim = Date.now() } return D.sync || {}
    case '/api/sync': {
      if (!data) return D.sync || {}
      const a = ag(id || D.escolhido); if (data.reserva) { D.reserva = { id: a.id, nome: a.nome, via: a.via, conectado: true, sincronizado: new Date().toISOString() } } else D.escolhido = a.id
      const rot = [['conta', `Conferindo a sua conta do ${a.nome}`, 'voce@exemplo.com'], ['instrucoes', 'Ensinando as regras do Vynco', a.id === 'claude' ? 'CLAUDE.md' : a.id === 'gemini' ? 'GEMINI.md' : 'AGENTS.md'], ['skills', 'Instalando 4 skills', 'vynco-daily-ui, vynco-legendas, vynco-marca, vynco-pauta-noticias'], ['prompts', 'Copiando 2 prompts das rotinas', '/vynco-daily-ui, /vynco-pauta-noticias'], ['plugins', 'Ligando o Desigma (plugin MCP)', 'desigma'], ['trava', 'Travando a publicação para o agente', `O ${a.nome} não pode rodar o script de publicação.`], ['teste', `Testando uma resposta do ${a.nome}`, 'respondeu "ok"']]
      const S = D.sync = { agente: a.id, nome: a.nome, passos: rot.map(([pid, rotulo]) => ({ id: pid, rotulo, estado: 'espera', detalhe: '' })), fim: null, ok: false, resumo: { skills: 4, prompts: 2, plugins: 1 } }
      ;(async () => { for (let i = 0; i < rot.length; i++) { if (S.cancelado) return; S.passos[i].estado = 'rodando'; await espera(i === 6 ? 1400 : 650); Object.assign(S.passos[i], { estado: 'ok', detalhe: rot[i][2] }) } S.ok = true; S.fim = Date.now(); D.sincronizado = true })()
      return S
    }
    case '/api/linkedin/connect': D.liTimer = setTimeout(() => Object.assign(D.linkedin, { connected: true, name: 'Seu Nome', expiresAt: Date.now() + 60 * 864e5 }), 2400); return { ok: true, modo: 'ponte', msg: 'Demonstração: o login é simulado.' }
    case '/api/linkedin/cancelar': clearTimeout(D.liTimer); return { ok: true }
    case '/api/linkedin/disconnect': Object.assign(D.linkedin, { connected: false, name: null }); return { ok: true }
    case '/api/limites': return { imagem: { nome: 'Magnific', temChave: true, site: 'https://www.magnific.com', operacoes: D.ops, gasto: D.gasto, limiteMensal: 30, orcamentoMensal: 10 }, principal: { id: 'claude', nome: 'Claude', medidor: true, janelas: [{ rotulo: 'Sessão (5 horas)', pct: 34, renova: new Date(Date.now() + 2.2 * 36e5).toISOString() }, { rotulo: 'Semana', pct: 61, renova: new Date(Date.now() + 3.4 * 864e5).toISOString() }] }, reserva: D.reserva ? { id: 'antigravity', nome: 'Antigravity', medidor: false, nota: 'Conta Google gratuita: uma cota semanal (o Google não publica o número).' } : null }
    case '/api/agente/reserva': D.reserva = data.id ? { id: data.id, nome: ag(data.id).nome, via: ag(data.id).via, conectado: true, sincronizado: null } : null; return { ok: true, instalado: true, conectado: true }
    case '/api/automatico': if (data) { D.auto = !!data.ativo; D.autoDui = !!data.dailyUi } return { ativo: !!D.auto, dailyUi: !!D.autoDui, veto: 2, design: true, temReserva: !!D.reserva, aplicado: D.auto ? PLANO_DEMO() : null, plano: PLANO_DEMO() }
    case '/api/standby': D.standby = { disponivel: true, ligado: !!data.ligar }; return D.standby
    case '/api/queue': return D.fila
    case '/api/exportar': return { vynco: 'demo', exportado: new Date().toISOString(), posts: D.fila.map(i => ({ titulo: i.title, formato: i.formato, legenda: i.caption || '', agendado: i.agendado || null })) }
    case '/api/runs': return { agente: D.escolhido ? ag(D.escolhido).nome : null, perfil: { area: D.perfil.area }, avisos: [], runs: [], rotinas: MODELOS_DEMO.filter(m => !m.design || /design|ux|ui/i.test(D.perfil.area)).map(m => ({ ...m, agenda: D.rotinas[m.id] || null })) }
    case '/api/agendar': { const k = `${data.kind}:${data.id}`, x = D.fila.find(i => `${i.kind}:${i.id}` === k); if (x) x.agendado = data.quando || null; return { ok: true } }
    case '/api/rotinas/agendar': D.rotinas[data.id] = { ativo: !!data.ativo, dias: data.dias, hora: data.hora }; return { ok: true }
    case '/api/runs-antigo': return { agente: D.escolhido ? ag(D.escolhido).nome : null, rotinas: [{ id: 'daily-ui', titulo: 'Gerar o Daily UI de hoje', agendar: 'schtasks /Create /SC WEEKLY /D MON,TUE,WED,THU,FRI /ST 08:00 /TN "Vynco - Gerar o Daily UI de hoje" /TR "..."' }, { id: 'pauta-noticias', titulo: 'Montar os carrosséis de notícias', agendar: 'schtasks /Create /SC WEEKLY /D MON,TUE,WED,THU,FRI /ST 08:00 /TN "Vynco - Montar os carrosséis de notícias" /TR "..."' }], runs: [] }
    case '/api/approve': it.approved = true; return { ok: true }
    case '/api/unapprove': it.approved = false; return { ok: true }
    case '/api/publish': it.published = { link: 'https://github.com/otavio-guerra/vynco', quando: new Date().toISOString() }; return { ok: true }
    case '/api/run': throw new Error('Na demonstração as rotinas não rodam. Baixe o Vynco para usar de verdade.')
    case '/api/midia': return { itens: D.midia, limites: {} }
    case '/api/midia/alt': { const m = D.midia.find(x => x.arquivo === data.arquivo); if (m) m.alt = String(data.alt || '').trim(); return { ok: true } }
    case '/api/midia/excluir': D.midia = D.midia.filter(x => x.arquivo !== data.arquivo); return { ok: true }
    case '/api/post': { const p = D.posts[id]; if (!p) throw new Error('post não encontrado'); return p }
    case '/api/post/salvar': {
      const pid = data.id || (String(data.titulo || data.legenda || 'post').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 30) || 'post') + '-' + Date.now().toString(36).slice(-4)
      const midias = data.midias.map(m => ({ ...m, tipo: tipoM(m), nome: (D.midia.find(x => x.arquivo === m.arquivo) || {}).nome || 'mídia' }))
      const p = D.posts[pid] = { id: pid, titulo: data.titulo || (data.legenda || '').split('\n')[0].slice(0, 60) || pid, legenda: data.legenda, midias, artigo: data.artigo, aprovado: false, atualizado: new Date().toISOString() }
      const imgs = midias.filter(m => ['imagem', 'gif'].includes(m.tipo)), t = midias.map(m => m.tipo)
      const formato = data.artigo ? 'artigo' : t.includes('video') ? 'video' : t.includes('documento') ? 'documento' : imgs.length > 1 ? 'multi' : imgs.length ? 'imagem' : 'texto'
      const item = { kind: 'avulsos', id: pid, title: p.titulo, formato, pasta: true, editor: true, rascunho: !data.enviar, hasFile: true, approved: false, published: null, caption: data.legenda, caracteres: data.legenda.trim().length, cover: imgs[0]?.arquivo, arquivos: formato === 'multi' ? imgs.map(m => m.arquivo) : undefined, artigo: data.artigo || undefined }
      const k = D.fila.findIndex(x => x.kind === 'avulsos' && x.id === pid); k >= 0 ? (D.fila[k] = item) : D.fila.unshift(item)
      return p
    }
    case '/api/post/enviar': { const it = D.fila.find(x => x.id === id); if (it) it.rascunho = false; return { ok: true } }
    // estúdio de imagens simulado: as "imagens geradas" são desenhos feitos aqui mesmo
    case '/api/perfil/historico': return { ok: true, n: (data.posts || []).length }
    case '/api/resultados/auto': D.numAuto = !!data.ligado; return { numeros: { auto: D.numAuto } }
    case '/api/resultados': { D.res = D.res || {}; if (!data) return { itens: D.res, numeros: { auto: !!D.numAuto } }; const r = D.res[data.chave] = D.res[data.chave] || {}; if (data.repostar !== undefined) r.repostar = data.repostar; for (const k of ['impressoes', 'reacoes', 'comentarios', 'compartilhamentos']) if (data[k] !== undefined) { r[k] = data[k] === '' ? null : +data[k]; r.anotado = new Date().toISOString() } return { itens: D.res } }
    case '/api/ideias': if (!data) return { ideias: null }; await new Promise(r => setTimeout(r, 900)); return { ideias: { dia: ymd(new Date()), ideias: [
      { titulo: 'O erro de briefing que mais custa caro', formato: 'texto', pedido: 'Um post de texto sobre um erro de briefing que eu já cometi em [projeto], para amanhã de manhã', porque: 'Seu público são gestores de produto, e histórias de erro rendem mais comentários do que dicas soltas.' },
      { titulo: '5 sinais de que o fluxo precisa de UX', formato: 'carrossel', pedido: 'Um carrossel com 5 sinais de que um fluxo precisa de UX, para quinta ao meio-dia', porque: 'Faz 3 semanas que você não posta carrossel, e quinta é o seu dia com mais alcance.' },
      { titulo: 'Bastidor do projeto desta semana', formato: 'fotos', pedido: 'Um post com as fotos novas da pasta do projeto, mostrando o bastidor da semana, para sexta à tarde', porque: 'Bastidores mostram o seu processo, que é o que recrutadores querem ver no seu perfil.' },
    ] } }
    case '/api/ia/ajustar': await new Promise(r => setTimeout(r, 600)); return data.acao === 'ganchos' ? { ganchos: ['Terça, 18h, o cliente pediu para refazer tudo.', 'Formulário curto não é formulário bom.', 'Parecia um detalhe. Era o motivo de ninguém responder.'] } : { texto: `[Demonstração: texto ajustado (${data.acao})]\n\n${String(data.texto || '').slice(0, 300)}`, estrutura: data.acao === 'estrutura' ? 'historia' : null }
    case '/api/ferramentas': return { ferramentas: [['realesrgan', 'Real-ESRGAN', 'Melhorar imagens (4x) no seu PC, grátis', 'código aberto (BSD-3)'], ['opencode', 'OpenCode', 'IA grátis (modelos do OpenCode Zen), sem assinatura', 'código aberto (MIT)']].map(([id, nome, para, licenca]) => ({ id, nome, para, licenca, site: '', nota: '', instalada: true, noPacote: true })) }
    case '/api/imagem': return { provedores: [{ id: 'magnific', nome: 'Magnific', chaveUrl: 'https://www.magnific.com/user/organization/api-keys', nota: 'Demonstração: nada é pedido ao Magnific de verdade.', recursos: RECURSOS_DEMO, temChave: true }], uso: usoDemo(), tarefas: D.tarefas }
    case '/api/imagem/tarefas': return { tarefas: D.tarefas, uso: usoDemo() }
    case '/api/imagem/estimar': { const n = data.op === 'gerar' ? data.versoes || 1 : 1, v = data.op === 'melhorar' ? ({ '2x': 0.2, '4x': 0.5 }[data.params.scale_factor] ?? 0.5) : null; return { valor: v, total: v == null ? null : v * n, versoes: n, aPartir: data.op === 'melhorar' && !['2x'].includes(data.params.scale_factor), nota: v == null ? 'demonstração: o preço real é o do painel do Magnific' : 'demonstração: estimativa pelos exemplos de preço', uso: usoDemo() } }
    case '/api/imagem/pedir': {
      const n = data.op === 'gerar' ? data.versoes || 1 : 1, cores = ['#8b7cff', '#4cc2ff', '#3ddc84', '#ffb547']
      const job = { id: 'j' + Date.now().toString(36), provedor: 'magnific', op: data.op, estado: 'rodando', criado: Date.now(), prompt: data.params.prompt || null, origem: data.origem || null, itens: Array.from({ length: n }, () => ({ estado: 'rodando' })) }
      D.tarefas.unshift(job); D.ops += n; if (data.op === 'melhorar') D.gasto += 0.2
      setTimeout(() => { job.itens.forEach((it, k) => { const m = { arquivo: svgDemo(cores[k % 4]), nome: `${(job.prompt || 'imagem').slice(0, 24)}-${k + 1}.png`, tipo: 'imagem', bytes: 900000, largura: 2048, altura: 2560, criado: Date.now(), origem: 'magnific', provedor: 'Magnific', prompt: job.prompt, mae: job.origem, alt: '', avisos: [], apagavel: true }; D.midia.unshift(m); Object.assign(it, { estado: 'pronto', arquivos: [m.arquivo] }) }); job.estado = 'pronto' }, 2600)
      return job
    }
    case '/api/celular': case '/api/celular/token': case '/api/celular/desligar': return { temToken: false, pareado: false }
    case '/api/imagem/chave': case '/api/imagem/config': return { ok: true }
    // perfil simulado (a análise devolve um exemplo genérico, sem chamar IA nenhuma)
    case '/api/perfil': return { perfil: D.perfil, ativo: 'principal', perfis: [{ id: 'principal', nome: D.perfil.nome || 'Perfil principal', conta: D.linkedin.connected ? D.linkedin.name : null }], analise: D.analise, agente: 'Claude' }
    case '/api/perfil/salvar': D.perfil = { ...JSON.parse(JSON.stringify(data.perfil)), atualizado: new Date().toISOString() }; return D.perfil
    case '/api/perfil/analise': return D.analise || {}
    // pedidos à IA simulados: o "entender" lê o texto com regras simples, sem chamar IA nenhuma
    case '/api/pedidos': case '/api/pedidos/confirmar': case '/api/pedidos/ajustar': case '/api/pedidos/cancelar': case '/api/pedidos/apagar': case '/api/pedidos/repeticao': {
      const P = D.ped = D.ped || { pedidos: [], repeticoes: [] }, FM = { texto: 'Post de texto', carrossel: 'Carrossel em PDF', fotos: 'Post com as suas fotos', animado: 'Vídeo animado (feito no seu PC)', gif: 'GIF animado (feito no seu PC)', imagem: 'Imagem gerada no Magnific', video: 'Vídeo gerado no Magnific' }
      const conf = pl => ({ bloqueios: pl.formato === 'fotos' && !pl.pasta ? ['Diga qual pasta tem as fotos.'] : [], avisos: [], fotos: pl.pasta ? { pasta: pl.pasta, novas: 7, usar: Math.min(7, pl.formato === 'video' ? 1 : pl.quantasFotos) } : null, magnific: ['video', 'imagem'].includes(pl.formato) ? { op: pl.formato === 'video' ? 'video' : 'gerar', modelo: pl.formato === 'video' ? (pl.pasta ? 'Kling 2.6 Pro · 5 s' : 'Seedance 2.0 Pro · 720p · 5 s') : 'Mystic · 2K · 4:5', valor: null, usoMes: { operacoes: D.ops, limite: 30 } } : null, escrever: { ia: 'Claude', modelo: 'sonnet', esforco: 'medium', antes: P.pedidos.some(x => x.estado === 'pronto' && x.plano.formato === pl.formato) ? { vezes: 1, tokens: 38400 } : null } })
      const resumo = p => { const u = p.uso || {}, l = []; if (u.entender) l.push(`entender ${milT(u.entender.total)} tokens (${u.entender.ia})`); if (u.escrever) l.push(`escrever ${milT(u.escrever.total)} tokens (${u.escrever.ia} ${u.escrever.modelo})`); if (p.plano && ['video', 'imagem'].includes(p.plano.formato) && p.estado === 'pronto') l.push(`Magnific 1 ${p.plano.formato === 'video' ? 'vídeo' : 'imagem'}`); return l.join(' · ') || 'nada' }
      const achar = () => P.pedidos.find(x => x.id === data.id)
      const fazer = (p, rep) => {
        const t = p.plano.formato, passos = [...(t === 'fotos' ? ['Copiei 3 fotos da pasta.'] : t === 'video' || t === 'imagem' ? [`Pedi ${t === 'video' ? 'o vídeo' : 'a imagem'} ao Magnific (1 operação).`] : []), 'O Claude está escrevendo o post.']
        Object.assign(p, { estado: 'fazendo', passos: [] })
        passos.forEach((x, k) => setTimeout(() => p.passos.push({ t: Date.now(), texto: x }), 500 + k * 900))
        setTimeout(() => {
          const id = 'pedido-' + p.id, cor = { video: '#ff7a85', fotos: '#3ddc84', imagem: '#8b7cff', carrossel: '#4cc2ff' }[t] || '#ffb547'
          D.fila.unshift({ kind: t === 'carrossel' ? 'noticias' : 'avulsos', id, title: p.plano.tema ? p.plano.tema[0].toUpperCase() + p.plano.tema.slice(1) : 'Pedido à IA', formato: t === 'fotos' ? 'multi' : t === 'imagem' ? 'imagem' : t === 'carrossel' ? 'carrossel' : t === 'video' || t === 'animado' ? 'video' : 'texto', ...(t === 'fotos' ? { arquivos: [svgDemo('#3ddc84'), svgDemo('#4cc2ff'), svgDemo('#ffb547')] } : {}), cover: t === 'texto' || t === 'video' || t === 'animado' ? undefined : svgDemo(cor), paginas: t === 'carrossel' ? 6 : undefined, hasFile: true, approved: false, published: null, agendado: p.plano.quando || null, caption: `${p.plano.tema || 'Um post do seu pedido'}\n\nUma demonstração: aqui vem o texto que a sua IA escreveu para o pedido, no seu tom.\n\nO que você acha?` })
          p.uso.escrever = { ia: 'Claude', modelo: 'sonnet', total: 38400, cache: 24100, custoUsd: 0.081, estimado: false }
          Object.assign(p, { estado: 'pronto', post: { kind: D.fila[0].kind, id }, titulo: D.fila[0].title, agendado: p.plano.quando || null })
          if (rep) rep.feitos++
        }, 600 + passos.length * 900 + (t === 'video' ? 1800 : 600))
      }
      if (q.pathname === '/api/pedidos' && data && data.texto) {
        const t = String(data.texto), p = { id: Date.now().toString(36), texto: t, criado: Date.now(), estado: 'entendendo', uso: {} }
        P.pedidos.unshift(p)
        setTimeout(() => {
          const f = /v[ií]deo/i.test(t) ? 'video' : /carrossel/i.test(t) ? 'carrossel' : /foto|pasta/i.test(t) ? 'fotos' : /imagem/i.test(t) ? 'imagem' : 'texto'
          const pasta = (t.match(/[A-Za-z]:\\[^\s,;]+/) || [])[0] || null, d = new Date(), hora = /manh[ãa]/i.test(t) ? 9 : /almo[cç]o/i.test(t) ? 12 : /tarde/i.test(t) ? 15 : /noite/i.test(t) ? 19 : null
          if (/amanh[ãa]/i.test(t)) d.setDate(d.getDate() + 1)
          if (/sexta/i.test(t)) d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7))
          if (hora != null) d.setHours(hora, 0, 0, 0)
          const repetir = /todo dia|toda (segunda|ter[cç]a|quarta|quinta|sexta)|todos os dias/i.test(t) ? { dias: /todos os dias/i.test(t) ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5], hora: '08:00' } : null
          const tema = (t.match(/sobre (.+?)(?:,| para | e agende|$)/i) || [])[1] || (f === 'fotos' ? 'avanço do trabalho' : '')
          const pl = { resumo: `${FM[f]}${tema ? ' sobre ' + tema : ''}${repetir ? ', de segunda a sexta' : hora != null ? `, para ${d.toLocaleString('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}` : ''}.`, formato: f, tema, pasta, quantasFotos: 3, quando: !repetir && hora != null ? d.toISOString() : null, repetir, horaPublicar: repetir ? '12:00' : null, duvida: null }
          Object.assign(p, { plano: pl, conferencia: conf(pl), estado: 'conferir', uso: { entender: { ia: 'Claude Haiku · esforço baixo', total: 46300, cache: 21200, custoUsd: 0.0054, estimado: false } } })
        }, 1500)
        return p
      }
      if (q.pathname === '/api/pedidos/ajustar') { const p = achar(); Object.assign(p.plano, data.plano); if (data.plano.repetir) p.plano.quando = null; p.conferencia = conf(p.plano); return { ...p } }
      if (q.pathname === '/api/pedidos/confirmar') {
        const p = achar()
        if (p.plano.repetir) { if (['video', 'imagem'].includes(p.plano.formato) && !data.magnificTodoDia) throw new Error('Esta repetição usa o Magnific todo dia (gasta créditos). Marque que você concorda antes.'); const r = { id: 'r' + p.id, texto: p.texto, resumo: p.plano.resumo, formato: p.plano.formato, pasta: p.plano.pasta, dias: p.plano.repetir.dias, hora: p.plano.repetir.hora, horaPublicar: p.plano.horaPublicar, ativo: true, feitos: 0 }; P.repeticoes.unshift(r); p.estado = 'repetindo'; if (data.agora) { const n = { id: p.id + 'x', texto: p.texto, criado: Date.now(), plano: { ...p.plano }, uso: {}, daRepeticao: true }; P.pedidos.unshift(n); fazer(n, r) } return p }
        fazer(p); return p
      }
      if (q.pathname === '/api/pedidos/cancelar') { const p = achar(); p.estado = 'cancelado'; return p }
      if (q.pathname === '/api/pedidos/apagar') { P.pedidos = P.pedidos.filter(x => x.id !== data.id); return { ok: true } }
      if (q.pathname === '/api/pedidos/repeticao') { if (data.apagar) P.repeticoes = P.repeticoes.filter(x => x.id !== data.id); else P.repeticoes.find(x => x.id === data.id).ativo = !!data.ativo; return { ok: true } }
      return { pedidos: P.pedidos.map(p => ({ ...p, uso: { ...p.uso, resumo: resumo(p) } })), repeticoes: P.repeticoes, formatos: FM, ia: { principal: 'Claude', barata: 'Claude Haiku · esforço baixo' } }
    }
    case '/api/interacao': case '/api/interacao/ideias': {
      const hoje = new Date().toISOString().slice(0, 10)
      D.int = D.int || { meta: 3, dias: { [new Date(Date.now() - 864e5).toISOString().slice(0, 10)]: 2, [new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)]: 3, [new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10)]: 1 }, ideias: [], buscas: [], job: null }
      if (q.pathname === '/api/interacao/ideias') {
        D.int.job = { estado: 'rodando' }
        setTimeout(() => { D.int.ideias = [
          { tema: 'Design de produto', angulo: 'Concordar com um exemplo da prática', comeco: 'Vivi isso num projeto recente: quando mostramos o rascunho cedo, a conversa com o time mudou. O que mais me ajudou foi…' },
          { tema: 'Pesquisa com usuários', angulo: 'Pergunta que puxa conversa', comeco: 'Fiquei pensando em como isso funciona em times pequenos, sem pesquisador dedicado. Como vocês decidem o que testar primeiro?' },
          { tema: 'Design system', angulo: 'Contraponto respeitoso', comeco: 'Concordo com a ideia, e acrescentaria um cuidado: no começo, um design system pequeno e usado vale mais que um completo e esquecido.' },
          { tema: 'Carreira em design', angulo: 'Dica curta', comeco: 'Uma coisa que funcionou para mim: guardar o antes e o depois de cada projeto. Na hora de contar o caso, ele se explica sozinho.' }], D.int.buscas = ['design de produto', 'ux research', 'design system', 'portfólio de design']; D.int.ideiasEm = new Date().toISOString(); D.int.job = { estado: 'pronto' } }, 2500)
      } else if (data && data.acao) { const n = D.int.dias[hoje] || 0; if (data.acao === 'comentei') D.int.dias[hoje] = n + 1; if (data.acao === 'desfazer') D.int.dias[hoje] = Math.max(0, n - 1); if (data.acao === 'meta') D.int.meta = +data.n }
      const seq = (() => { let k = 0, d = new Date(); if (!(D.int.dias[d.toISOString().slice(0, 10)] > 0)) d = new Date(Date.now() - 864e5); while (D.int.dias[d.toISOString().slice(0, 10)] > 0) { k++; d = new Date(d.getTime() - 864e5) } return k })()
      return { meta: D.int.meta, hoje: D.int.dias[hoje] || 0, sequencia: seq, semana: Array.from({ length: 7 }, (_, i) => { const x = new Date(Date.now() - (6 - i) * 864e5).toISOString().slice(0, 10); return { dia: x, n: D.int.dias[x] || 0 } }), ideias: D.int.ideias, buscas: D.int.buscas, ideiasEm: D.int.ideiasEm || null, perfil: { area: D.perfil.area, temas: D.perfil.temas }, job: D.int.job }
    }
    case '/api/atualizacao': {
      D.att = D.att || { atual: '0.21.0', procurada: new Date().toISOString(), avisar: true, erro: null, download: null,
        nova: { versao: '0.21.0', nome: 'Vynco 0.21.0 beta (exemplo)', publicada: new Date(Date.now() - 864e5).toISOString(), tamanho: 31702947, instalavel: true, pagina: 'https://github.com/otavio-guerra/Vynco/releases/latest',
          notas: '**Demonstração:** esta versão é de exemplo.\n\n- Peça à sua IA, no Início\n- Plano conferido antes de gastar\n- Gasto real de tokens em cada pedido' } }
      if (q.searchParams.get('procurar') === 'agora') D.att.procurada = new Date().toISOString()
      if (D.att.download?.fase === 'baixando') { D.att.download.feito = Math.min(D.att.download.total, D.att.download.feito + 6e6); if (D.att.download.feito >= D.att.download.total) D.att.download.fase = 'pronto' }
      return D.att
    }
    case '/api/atualizacao/baixar': D.att.download = { fase: 'baixando', feito: 0, total: D.att.nova.tamanho }; return D.att
    case '/api/atualizacao/instalar': throw new Error('Demonstração: aqui o instalador abriria e o Vynco fecharia para atualizar.')
    case '/api/atualizacao/avisar': D.att.avisar = !!data.avisar; return D.att
    case '/api/ia/modelos': {
      D.iaMod = D.iaMod || { claude: { criar: { modelo: 'sonnet', esforco: 'medium' }, ler: { modelo: '', esforco: 'low' } }, antigravity: { criar: {}, ler: {} } }
      if (data && data.id) { D.iaMod[data.id] = D.iaMod[data.id] || {}; D.iaMod[data.id][data.tipo] = { modelo: data.modelo || '', esforco: data.esforco || '' }; return { ok: true } }
      return { esforcos: ['low', 'medium', 'high', 'xhigh', 'max'], ias: [
        { id: 'claude', nome: 'Claude', papel: 'principal', instalado: true, livre: false, modelos: [{ v: 'haiku', n: 'Haiku', d: 'rápido, gasta menos' }, { v: 'sonnet', n: 'Sonnet', d: 'equilibrado' }, { v: 'opus', n: 'Opus', d: 'mais capaz' }, { v: 'fable', n: 'Fable', d: 'o mais capaz, gasta mais' }], escolha: D.iaMod.claude },
        { id: 'antigravity', nome: 'Antigravity', papel: 'reserva', instalado: true, livre: false, modelos: [{ v: 'gemini-3.8-flash-low', n: 'Gemini 3.8 Flash (Low)' }, { v: 'gemini-3.8-flash-high', n: 'Gemini 3.8 Flash (High)' }, { v: 'claude-sonnet-4-6', n: 'Claude Sonnet 4.6 (Thinking)' }, { v: 'claude-opus-4-6-thinking', n: 'Claude Opus 4.6 (Thinking)' }], escolha: D.iaMod.antigravity }] }
    }
    case '/api/rede/candidaturas': {
      D.cands = D.cands || []
      if (data.acao === 'add') { if (!String(data.vaga || '').trim()) throw new Error('Diga qual é a vaga.'); D.cands.unshift({ id: 'v' + Date.now().toString(36), vaga: data.vaga.trim(), empresa: data.empresa || '', link: data.link || '', nota: data.nota ?? null, quando: new Date().toISOString(), estado: data.estado === 'salva' ? 'salva' : 'enviada' }) }
      else { const c = D.cands.find(x => x.id === data.id); if (c && data.acao === 'estado') c.estado = data.estado; if (c && data.acao === 'anotacao') c.anotacao = String(data.texto || '').slice(0, 1000); if (c && data.acao === 'remover') D.cands.splice(D.cands.indexOf(c), 1) }
      return { candidaturas: D.cands }
    }
    case '/api/rede/career-ops': return { candidaturas: D.cands || [], novas: 0, atualizadas: 0 }
    case '/api/rede/preparar': {
      const c = (D.cands || []).find(x => x.id === data.id); if (!c) throw new Error('candidatura não encontrada')
      c.prep = { resumo: '(exemplo) Aqui entra um parágrafo do seu perfil adaptado a esta vaga, escrito só com o que está na sua Estratégia.', carta: ['(exemplo) Um ponto do seu perfil que conversa com o requisito principal', '(exemplo) Um projeto seu que mostra o que a vaga pede', '(exemplo) Por que esta empresa'], perguntas: ['Como o time de design trabalha com produto?', 'O que seria um bom primeiro trimestre nesta vaga?', 'Como vocês medem o resultado do trabalho de design?'], falta: ['(exemplo) Um caso com números no seu perfil'], quando: new Date().toISOString() }
      return { candidaturas: D.cands }
    }
    case '/api/rede/convites': {
      D.convites = D.convites || []
      if (data.acao === 'add') { if (!String(data.quem || '').trim()) throw new Error('Diga para quem você mandou (o nome ou o cargo).'); D.convites.unshift({ id: 'c' + Date.now().toString(36), quem: data.quem.trim(), sugestao: data.sugestao || '', nota: data.nota ?? null, quando: new Date().toISOString(), estado: 'enviado' }) }
      else { const c = D.convites.find(x => x.id === data.id); if (c && data.acao === 'estado') c.estado = data.estado; if (c && data.acao === 'remover') D.convites.splice(D.convites.indexOf(c), 1) }
      return { convites: D.convites }
    }
    case '/api/rede': D.convites = D.convites || [{ id: 'c1', quem: 'Ana (head de design)', sugestao: 'Líderes de produto em startups', nota: 8, quando: new Date(Date.now() - 25 * 864e5).toISOString(), estado: 'enviado' }, { id: 'c2', quem: 'Bruno (recrutador de design)', sugestao: 'Recrutadores de design', nota: 9, quando: new Date(Date.now() - 4 * 864e5).toISOString(), estado: 'aceito' }, { id: 'c3', quem: 'Carla (product designer)', sugestao: 'Designers sêniores da sua área', nota: 6, quando: new Date(Date.now() - 2 * 864e5).toISOString(), estado: 'enviado' }]; D.cands = D.cands || [{ id: 'v1', vaga: 'Designer de produto pleno', empresa: 'Empresa de exemplo', link: '', nota: 8, quando: new Date(Date.now() - 12 * 864e5).toISOString(), estado: 'enviada' }, { id: 'v2', vaga: 'Product designer sênior', empresa: 'Outra empresa', link: '', nota: 7, quando: new Date(Date.now() - 6 * 864e5).toISOString(), estado: 'entrevista' }]; return { candidaturas: D.cands, convites: D.convites, carreira: { kits: [{ id: 'k1', empresa: 'Empresa de exemplo', vaga: 'Exemplo: Product designer pleno', link: 'https://example.com/vaga', prazo: null, vencido: false, carta: 'Olá, time!', texto: 'Antes de aplicar\n\n- Confirme se é remota.\n\nCarta\n\nOlá, time!' }], vagas: [{ link: 'https://example.com/nova', empresa: 'Outra empresa', vaga: 'Exemplo: UX designer' }] }, rede: D.rede, estado: D.redeEstado, perfil: { area: D.perfil.area, objetivo: D.perfil.objetivo, temas: D.perfil.temas }, agente: 'Claude' }
    case '/api/rede/buscar': {
      D.redeEstado = { estado: 'rodando', tipo: data.tipo }
      setTimeout(() => {
        const q = encodeURIComponent
        Object.assign(D.rede, {
          conexoes: [['Líderes de produto em startups', 'decidem quem contratar e avaliam portfólio', 'head of product startup', 'Oi! Acompanho o seu trabalho em produto e queria trocar ideias sobre design em times pequenos.'], ['Recrutadores de design', 'abrem as vagas antes de elas ficarem públicas', 'recrutador design', 'Oi! Sou designer de produto e gostaria de ficar no seu radar para vagas da área.'], ['Designers sêniores da sua área', 'trocam referências e indicam oportunidades', 'senior product designer', 'Oi! Gosto muito dos seus estudos de caso e queria acompanhar o seu trabalho.']].map(([perfil, por_que, busca, convite]) => ({ perfil, por_que, busca, convite, url: 'https://www.linkedin.com/search/results/people/?keywords=' + q(busca) })),
          seguir: [{ nome: '#uxdesign', tipo: 'hashtag', por_que: 'onde a área conversa' }, { nome: 'Comunidades de design de produto', tipo: 'comunidade', por_que: 'eventos e vagas' }],
          vagas: data.tipo === 'conexoes' ? D.rede.vagas : [{ titulo: 'Exemplo: Designer de produto pleno', empresa: 'Empresa de exemplo', local: data.local || 'Remoto', modalidade: data.modalidade || 'Remoto', link: 'https://example.com/vaga', por_que: 'Demonstração: na versão real, só aparecem vagas que a IA achou e cujo link existe.', publicada: 'há 3 dias', conferido: true, nivel: data.senioridade || 'Pleno', contrato: 'CLT', salario: 'R$ 8.000 a R$ 11.000', requisitos: ['3 anos na área', 'Portfólio com casos reais', 'Boa comunicação escrita'], diferenciais: ['Plano de saúde', 'Horário flexível'], combina: 'Você já tem os temas e a experiência que a vaga pede.', falta: 'A vaga pede inglês avançado; o seu perfil não fala disso.', candidatura: 'Pelo formulário do site, com portfólio em PDF.', fonte: 'site da empresa' }, { titulo: 'Exemplo: Especialista sênior', empresa: 'Outra empresa', local: 'Híbrido · Rio de Janeiro', modalidade: 'Híbrido', link: 'https://example.com/vaga-2', por_que: 'Combina com o seu objetivo de crescer para cargos sêniores.', publicada: 'há 1 semana', conferido: false, nivel: 'Sênior', contrato: 'PJ', requisitos: ['5 anos na área'], diferenciais: [], combina: '', falta: '', candidatura: '', fonte: 'Gupy' }],
          maisVagas: 'https://www.linkedin.com/jobs/search/?keywords=' + q(D.perfil.area || 'design'), quando: new Date().toISOString(), prefs: { local: data.local, modalidade: data.modalidade, senioridade: data.senioridade },
        })
        D.redeEstado = { estado: 'pronto', tipo: data.tipo }
      }, 2600)
      return { estado: 'rodando' }
    }
    case '/api/perfil/analisar': {
      D.analise = { id: 'principal', estado: 'rodando', agente: 'claude' }
      setTimeout(() => {
        const resultado = { resumo: 'Exemplo de análise: designer de produto que traduz problemas complexos em telas simples, com foco em acessibilidade.', area: 'Design de produto e UX', publico: 'Líderes de produto, recrutadores e outros designers', objetivo: 'Ser referência na área', tom: 'Direto, Simpático', temas: ['acessibilidade', 'processo de design', 'bastidores de projeto'], pilares: [{ tema: 'Processo de design', por_que: 'mostra como você pensa', ideias: ['Do rascunho à tela final em 4 passos', 'O que eu corto primeiro num redesenho'] }, { tema: 'Acessibilidade na prática', por_que: 'diferencial raro e útil', ideias: ['3 testes de contraste que levam 1 minuto'] }, { tema: 'Bastidores', por_que: 'aproxima o público', ideias: ['Minha mesa e minhas ferramentas'] }], cores: { principal: '#7c5cff', secundaria: '#2ee6a6', fundo: '#14102a', texto: '#f4f1ff' }, estilo_visual: 'ilustração limpa, fundo escuro e acentos neon', observacoes: ['Demonstração: nada foi lido de verdade.'] }
        Object.assign(D.analise, { estado: 'pronto', resultado }); D.perfil.analise = { ...resultado, agente: 'claude', quando: new Date().toISOString() }
      }, 2600)
      return { estado: 'rodando' }
    }
    case '/api/post/excluir': D.fila = D.fila.filter(x => x.id !== id); delete D.posts[id]; return { ok: true }
    default: return { ok: true, msg: 'Demonstração: nada foi alterado de verdade.' }
  }
}
