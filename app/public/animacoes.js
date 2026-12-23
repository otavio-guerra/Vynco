'use strict'
// Vynco · GIFs animados desenhados por código com a identidade do perfil (cores e fonte), sem IA e sem créditos.
// Cada modelo é um desenhar(ctx, w, h, t, dados, tema), com t de 0 a 1 ao longo do GIF:
// entra até ~0,72, fica parado até ~0,9 e some para o fundo, para o GIF voltar ao começo sem pulo.
// O GIF.deCena (gif.js) chama o desenhar quadro a quadro; a prévia no Estúdio usa o mesmo desenho.
;(() => {
  const lim = v => Math.max(0, Math.min(1, v))
  const seg = (t, a, b) => lim((t - a) / (b - a))
  const sai = t => 1 - Math.pow(1 - t, 3)                       // ease-out cúbico
  const vai = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  const mola = t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1
  const HEX = /^#[0-9a-f]{6}$/i
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  const misturar = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')
  const alfa = (h, a) => `rgba(${rgb(h).join(',')},${a})`
  const FONTE = "'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif"

  // tema: as cores do perfil (Ajustes → Perfil → Identidade); o que faltar vem da paleta do Vynco
  function tema(marca) {
    const c = (marca && marca.cores) || {}, f = (marca && marca.fontes) || {}, ok = k => HEX.test(c[k] || '') ? c[k] : null
    const fundo = ok('fundo') || '#0f0a1e', texto = ok('texto') || '#f6f2ff'
    return { fundo, texto, principal: ok('principal') || '#9246f9', acento: ok('acento') || ok('secundaria') || '#26eda0', suave: misturar(texto, fundo, 0.4), linha: misturar(texto, fundo, 0.82),
      fonte: f.titulo ? `'${String(f.titulo).replace(/['\\]/g, '')}', ${FONTE}` : FONTE }
  }

  // fundo com brilho da cor principal, grade de pontos e assinatura; `a` apaga tudo no fim do ciclo
  function fundo(ctx, w, h, T, d) {
    ctx.fillStyle = T.fundo; ctx.fillRect(0, 0, w, h)
    const g = ctx.createRadialGradient(w * 0.85, h * 0.1, 0, w * 0.85, h * 0.1, Math.max(w, h) * 0.9)
    g.addColorStop(0, alfa(T.principal, 0.28)); g.addColorStop(1, alfa(T.principal, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
    const p = Math.round(Math.min(w, h) / 22); ctx.fillStyle = alfa(T.texto, 0.05)
    for (let y = p / 2; y < h; y += p) for (let x = p / 2; x < w; x += p) ctx.fillRect(x, y, 2, 2)
    const u = Math.min(w, h) / 1000
    if (d.assinatura) { ctx.font = `600 ${26 * u}px ${T.fonte}`; ctx.fillStyle = T.suave; ctx.textBaseline = 'alphabetic'; ctx.fillText(String(d.assinatura).slice(0, 40), 70 * u, h - 60 * u) }
    ctx.fillStyle = T.acento; ctx.fillRect(w - 70 * u - 60 * u, h - 70 * u, 60 * u, 8 * u)
  }
  const apagar = (ctx, w, h, T, t) => { const k = seg(t, 0.9, 1); if (k > 0) { ctx.globalAlpha = sai(k); ctx.fillStyle = T.fundo; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 } }

  // quebra o texto em linhas que cabem em `max` px
  function linhas(ctx, txt, max) {
    const out = []; let l = ''
    for (const p of String(txt).split(/\s+/).filter(Boolean)) { const n = l ? l + ' ' + p : p; if (ctx.measureText(n).width > max && l) { out.push(l); l = p } else l = n }
    if (l) out.push(l); return out
  }
  const ajustar = (ctx, txt, max, maxLinhas, peso, ini, T) => { let s = ini; do { ctx.font = `${peso} ${s}px ${T.fonte}`; if (linhas(ctx, txt, max).length <= maxLinhas) break; s *= 0.92 } while (s > 18); return s }

  const MODELOS = {
    frase: {
      nome: 'Frase em movimento', dica: 'As palavras entram uma a uma, com destaque na palavra-chave',
      campos: [['texto', 'Frase', 'Design bom não pede manual de instruções', 90], ['destaque', 'Palavra em destaque', 'manual', 30], ['assinatura', 'Assinatura (opcional)', '', 40]],
      desenhar(ctx, w, h, t, d, T) {
        fundo(ctx, w, h, T, d); const u = Math.min(w, h) / 1000, m = 90 * u, max = w - m * 2
        const s = ajustar(ctx, d.texto || ' ', max, 5, 700, 92 * u, T), ls = linhas(ctx, d.texto || ' ', max), alt = s * 1.18
        const palavras = ls.flatMap((l, i) => { let x = m; return l.split(' ').map(p => { const r = { p, x, y: h / 2 - (ls.length * alt) / 2 + i * alt + s * 0.85 }; x += ctx.measureText(p + ' ').width; return r }) })
        const n = palavras.length, alvo = String(d.destaque || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
        ctx.textBaseline = 'alphabetic'
        palavras.forEach((q, i) => {
          const k = sai(seg(t, 0.05 + (i / n) * 0.45, 0.05 + (i / n) * 0.45 + 0.14)); if (!k) return
          const dest = alvo && q.p.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === alvo
          ctx.globalAlpha = k; ctx.fillStyle = dest ? T.acento : T.texto; ctx.fillText(q.p, q.x, q.y + (1 - k) * 40 * u)
          if (dest) { const r = vai(seg(t, 0.55, 0.7)); ctx.fillRect(q.x, q.y + 14 * u, ctx.measureText(q.p).width * r, 8 * u) }
          ctx.globalAlpha = 1
        })
        ctx.fillStyle = T.principal; ctx.fillRect(m, h / 2 - (ls.length * alt) / 2 - 50 * u, 90 * u * sai(seg(t, 0, 0.2)), 10 * u)
        apagar(ctx, w, h, T, t)
      }
    },
    numero: {
      nome: 'Número que conta', dica: 'Um número seu sobe do zero até o valor, com um anel de progresso',
      campos: [['numero', 'Número (use só um dado seu, real)', '120', 12], ['sufixo', 'Depois do número', '%', 6], ['legenda', 'O que o número significa', 'mais respostas depois da mudança no formulário', 80], ['assinatura', 'Assinatura (opcional)', '', 40]],
      desenhar(ctx, w, h, t, d, T) {
        fundo(ctx, w, h, T, d); const u = Math.min(w, h) / 1000
        const alvo = parseFloat(String(d.numero || '0').replace(/\./g, '').replace(',', '.')) || 0, casas = /[,.]\d+$/.test(String(d.numero || '')) && !/\.\d{3}$/.test(String(d.numero)) ? 1 : 0
        const k = sai(seg(t, 0.08, 0.62)), v = alvo * k
        const txt = v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + (d.sufixo || '')
        const cx = w / 2, cy = h * 0.42, r = Math.min(w, h) * 0.3
        ctx.lineCap = 'round'; ctx.lineWidth = 16 * u; ctx.strokeStyle = T.linha; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
        ctx.strokeStyle = T.principal; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke()
        const p = 1 + 0.06 * Math.sin(Math.PI * seg(t, 0.6, 0.72))   // pulsa quando chega no valor
        ctx.save(); ctx.translate(cx, cy); ctx.scale(p, p); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        const s = ajustar(ctx, txt.replace(/\s/g, ''), r * 1.6, 1, 800, 190 * u, T); ctx.font = `800 ${s}px ${T.fonte}`; ctx.fillStyle = T.texto; ctx.fillText(txt, 0, 0); ctx.restore()
        const kl = sai(seg(t, 0.45, 0.65)); ctx.globalAlpha = kl; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
        const sl = ajustar(ctx, d.legenda || '', w - 180 * u, 2, 600, 44 * u, T); ctx.fillStyle = T.suave
        linhas(ctx, d.legenda || '', w - 180 * u).forEach((l, i) => ctx.fillText(l, cx, cy + r + 110 * u + i * sl * 1.25 + (1 - kl) * 20 * u))
        ctx.globalAlpha = 1; ctx.textAlign = 'left'
        apagar(ctx, w, h, T, t)
      }
    },
    lista: {
      nome: 'Checklist', dica: 'Os itens entram e são marcados um por um',
      campos: [['titulo', 'Título', 'Antes de publicar, eu confiro', 60], ['itens', 'Itens (um por linha, até 5)', 'O gancho cabe antes do "ver mais"\nUma ideia por parágrafo\nNenhum dado sem fonte', 260, true], ['assinatura', 'Assinatura (opcional)', '', 40]],
      desenhar(ctx, w, h, t, d, T) {
        fundo(ctx, w, h, T, d); const u = Math.min(w, h) / 1000, m = 90 * u
        const itens = String(d.itens || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 5), n = Math.max(1, itens.length)
        const st = ajustar(ctx, d.titulo || '', w - m * 2, 2, 800, 64 * u, T), lt = linhas(ctx, d.titulo || '', w - m * 2)
        const passo = Math.min(150 * u, (h - 330 * u - lt.length * st * 1.2) / n), y0 = h / 2 - (lt.length * st * 1.2 + n * passo) / 2
        ctx.textBaseline = 'alphabetic'; const kt = sai(seg(t, 0, 0.15)); ctx.globalAlpha = kt; ctx.fillStyle = T.texto
        lt.forEach((l, i) => ctx.fillText(l, m, y0 + st + i * st * 1.2 - (1 - kt) * 20 * u)); ctx.globalAlpha = 1
        const si = Math.min(46 * u, passo * 0.38), b = si * 1.3
        itens.forEach((it, i) => {
          const a = 0.12 + (i / n) * 0.5, ke = sai(seg(t, a, a + 0.1)), kc = seg(t, a + 0.08, a + 0.16); if (!ke) return
          const y = y0 + lt.length * st * 1.2 + 50 * u + i * passo, x = m - (1 - ke) * 40 * u
          ctx.globalAlpha = ke; ctx.lineWidth = 5 * u; ctx.strokeStyle = kc ? T.acento : T.suave; ctx.fillStyle = alfa(T.acento, 0.15 * kc)
          ctx.beginPath(); ctx.roundRect(x, y, b, b, 10 * u); ctx.fill(); ctx.stroke()
          if (kc) { const c = vai(kc); ctx.strokeStyle = T.acento; ctx.lineWidth = 7 * u; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath()
            const p1 = [x + b * 0.22, y + b * 0.52], p2 = [x + b * 0.42, y + b * 0.72], p3 = [x + b * 0.8, y + b * 0.3]
            ctx.moveTo(...p1); if (c < 0.4) ctx.lineTo(p1[0] + (p2[0] - p1[0]) * c / 0.4, p1[1] + (p2[1] - p1[1]) * c / 0.4); else { ctx.lineTo(...p2); const q = (c - 0.4) / 0.6; ctx.lineTo(p2[0] + (p3[0] - p2[0]) * q, p2[1] + (p3[1] - p2[1]) * q) }
            ctx.stroke() }
          ctx.font = `600 ${si}px ${T.fonte}`; ctx.fillStyle = T.texto; let tx = it; while (ctx.measureText(tx).width > w - m * 2 - b - 30 * u && tx.length > 4) tx = tx.slice(0, -2) + '…'
          ctx.fillText(tx, x + b + 30 * u, y + b * 0.75); ctx.globalAlpha = 1
        })
        apagar(ctx, w, h, T, t)
      }
    },
    barras: {
      nome: 'Barras que crescem', dica: 'Compare até 5 valores seus (ex.: horas por etapa)',
      campos: [['titulo', 'Título', 'Onde foi o meu tempo no projeto', 60], ['itens', 'Barras: nome e valor, um por linha', 'Pesquisa: 12\nTelas: 20\nAjustes: 8', 200, true], ['assinatura', 'Assinatura (opcional)', '', 40]],
      desenhar(ctx, w, h, t, d, T) {
        fundo(ctx, w, h, T, d); const u = Math.min(w, h) / 1000, m = 90 * u
        const itens = String(d.itens || '').split('\n').map(l => { const k = l.lastIndexOf(':'); return k > 0 ? { n: l.slice(0, k).trim(), v: parseFloat(l.slice(k + 1).replace(',', '.')) || 0, txt: l.slice(k + 1).trim() } : null }).filter(Boolean).slice(0, 5)
        const max = Math.max(1, ...itens.map(i => i.v)), n = Math.max(1, itens.length)
        const st = ajustar(ctx, d.titulo || '', w - m * 2, 2, 800, 60 * u, T), lt = linhas(ctx, d.titulo || '', w - m * 2)
        ctx.textBaseline = 'alphabetic'; const kt = sai(seg(t, 0, 0.15)); ctx.globalAlpha = kt; ctx.fillStyle = T.texto
        const yT = h * 0.2; lt.forEach((l, i) => ctx.fillText(l, m, yT + i * st * 1.2)); ctx.globalAlpha = 1
        const topo = yT + lt.length * st * 1.2 + 60 * u, passo = (h - topo - 150 * u) / n, alt = Math.min(64 * u, passo * 0.42), larg = w - m * 2
        itens.forEach((it, i) => {
          const a = 0.12 + (i / n) * 0.3, k = mola(seg(t, a, a + 0.3)), y = topo + i * passo
          ctx.font = `600 ${alt * 0.6}px ${T.fonte}`; ctx.fillStyle = T.suave; ctx.globalAlpha = sai(seg(t, a - 0.05, a + 0.05)); ctx.fillText(it.n, m, y + alt * 0.55)
          ctx.fillStyle = T.linha; ctx.beginPath(); ctx.roundRect(m, y + alt * 0.85, larg, alt, alt / 2); ctx.fill()
          const bw = Math.min(larg, Math.max(alt, larg * (it.v / max) * k))   // o balanço da mola não passa do trilho; ctx.fillStyle = i === itens.findIndex(x => x.v === max) ? T.acento : T.principal
          ctx.beginPath(); ctx.roundRect(m, y + alt * 0.85, bw, alt, alt / 2); ctx.fill()
          ctx.font = `800 ${alt * 0.6}px ${T.fonte}`; ctx.fillStyle = T.texto; ctx.textAlign = 'right'; ctx.globalAlpha = seg(t, a + 0.2, a + 0.3); ctx.fillText(it.txt, m + larg, y + alt * 0.55); ctx.textAlign = 'left'; ctx.globalAlpha = 1
        })
        apagar(ctx, w, h, T, t)
      }
    },
    cortina: {
      nome: 'Antes e depois', dica: 'Uma cortina passa e revela como ficou',
      campos: [['antes', 'Antes', 'Eu escrevia posts longos, cheios de tópicos', 90], ['depois', 'Depois', 'Uma ideia por post, contada como história', 90], ['assinatura', 'Assinatura (opcional)', '', 40]],
      desenhar(ctx, w, h, t, d, T) {
        const u = Math.min(w, h) / 1000, m = 90 * u, k = vai(seg(t, 0.32, 0.62)), corte = w * k
        const lado = (rot, txt, cor, cf) => {
          ctx.fillStyle = cf; ctx.fillRect(0, 0, w, h)
          ctx.textBaseline = 'alphabetic'; ctx.font = `800 ${30 * u}px ${T.fonte}`; ctx.fillStyle = cor; ctx.fillText(rot.toUpperCase(), m, h * 0.3)
          const s = ajustar(ctx, txt || '', w - m * 2, 4, 700, 74 * u, T); ctx.fillStyle = T.texto; linhas(ctx, txt || '', w - m * 2).forEach((l, i) => ctx.fillText(l, m, h * 0.3 + 90 * u + i * s * 1.2))
        }
        fundo(ctx, w, h, T, d); ctx.globalAlpha = sai(seg(t, 0, 0.15)); lado('Antes', d.antes, T.suave, 'rgba(0,0,0,0)'); ctx.globalAlpha = 1
        if (corte > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, corte, h); ctx.clip(); lado('Depois', d.depois, T.acento, misturar(T.fundo, T.principal, 0.22)); ctx.restore()
          ctx.fillStyle = T.acento; ctx.fillRect(corte - 6 * u, 0, 12 * u, h) }
        if (d.assinatura) { ctx.font = `600 ${26 * u}px ${T.fonte}`; ctx.fillStyle = T.suave; ctx.fillText(String(d.assinatura).slice(0, 40), m, h - 60 * u) }
        apagar(ctx, w, h, T, t)
      }
    },
  }

  // dados de exemplo de um modelo (o 3º item de cada campo)
  const exemplo = id => Object.fromEntries(MODELOS[id].campos.map(c => [c[0], c[2]]))
  window.ANIM = { MODELOS, tema, exemplo }
})()
