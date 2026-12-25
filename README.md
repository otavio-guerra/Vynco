<picture>
  <source media="(prefers-color-scheme: dark)" srcset="app/public/marca/vynco-logo-lockup.svg">
  <img src="app/public/marca/vynco-logo-lockup-escuro.svg" alt="Vynco" width="320">
</picture>

![Beta](https://img.shields.io/badge/status-beta%20test-7FFFD4?style=flat-square&labelColor=0C1220) ![Versão](https://img.shields.io/badge/vers%C3%A3o-0.21.1%20beta-6C63FF?style=flat-square&labelColor=0C1220) ![Windows](https://img.shields.io/badge/Windows-10%20e%2011-F4F5FA?style=flat-square&labelColor=0C1220)

**Sua carreira em outro nível.** Seus posts no ar, do seu jeito. Nada sai sem você.

> [!WARNING]
> **O Vynco está em beta test.** É uma versão de teste: pode ter erros, telas e funções podem mudar sem aviso, e nem tudo foi testado em todos os computadores. Use com calma, confira cada post antes de aprovar (nada é publicado sem você) e conte o que encontrar nas [issues](https://github.com/otavio-guerra/Vynco/issues).

O Vynco é um motor de conteúdo para LinkedIn, para qualquer profissão:
- a **sua IA** (Claude, ChatGPT, Antigravity ou outra) pesquisa e desenha as peças no seu design system;
- o **Desigma** monta tudo num projeto editável;
- o **app local do Vynco** cuida da parte que é sua: olhar, aprovar e publicar.

**[Baixar o beta para testar](https://github.com/otavio-guerra/Vynco/releases)** (Windows, instalador `.exe`)

![Início do Vynco: o que espera você, candidaturas, números e os próximos posts](docs/img/vynco-inicio.png)

<img src="docs/img/vynco-pedidos.png" width="420" alt="Peça à sua IA: o plano de um vídeo animado com as suas telas, o que vai usar e o gasto, antes de fazer">

| Revisar | Agenda |
|---|---|
| ![Revisar: esperando você, aprovados e rascunhos](docs/img/vynco-fila.png) | ![Agenda do mês com o que sai e quando](docs/img/vynco-calendario.png) |
| **Criar** | **Estratégia** |
| ![Criar: modelos recomendados para o seu objetivo](docs/img/vynco-criar.png) | ![Estratégia em uma frase](docs/img/vynco-estrategia.png) |
| **Conexões** | **Vagas** |
| ![Conexões: tipos de pessoa que combinam com o seu objetivo, convite no seu tom e abas](docs/img/vynco-rede.png) | ![Vagas: lista e detalhe lado a lado, link conferido e candidaturas](docs/img/vynco-vagas.png) |
| **Convites que você mandou** | **Menu da conta** |
| ![Convites anotados, separados por situação](docs/img/vynco-convites.png) | ![Menu da conta: uso das IAs, IA reserva e Magnific](docs/img/vynco-conta.png) |

![Vynco Design System 1.0](docs/img/design-system.png)

<sub>Capturas da demonstração (versão 0.21), com dados de exemplo.</sub>

## Novidades da 0.21.1
- **Atualizar não trava mais.** O OpenCode que vem no Vynco ficava aberto depois de fechar o app e segurava o próprio arquivo, e a atualização não conseguia trocá-lo. Agora ele fecha junto, e o instalador encerra o que tiver sobrado de uma versão anterior.
- **Instalador em português.**
- **Entrada mais clara.** A primeira tela avisa que conectar o LinkedIn leva uns 5 minutos na primeira vez.

## Novidades da 0.21
- **Vídeo e GIF animados, feitos no seu PC.** A sua IA escreve a cena e o Vynco transforma em vídeo com o [HyperFrames](https://github.com/heygen-com/hyperframes), sem gastar créditos de imagem. Precisa do Node.js e do FFmpeg instalados.
- **Suas telas dentro da animação.** Aponte uma pasta e escolha quantas imagens entram na cena (até 9).
- **Uma rotina por tipo de post.** Notícia, dica de UX, projeto e bastidor podem se repetir em dias e horas diferentes. Tudo continua esperando a sua aprovação.
- **career-ops no Vynco.** Se a pasta do [career-ops](https://github.com/career-ops-hq/career-ops) estiver neste PC, o Início avisa quando há kits prontos ou vagas novas, e a aba **Candidaturas** mostra os dois. Só leitura: quem envia é você.
- **Números do LinkedIn.** Importe a planilha de análises na hora ou ligue a leitura automática da pasta Downloads.
- **Sua IA em qualquer tela (tecla `I`).** Os pedidos, os planos e o que espera você ficam numa gaveta só, com 3 ideias de post por dia, feitas a partir do seu perfil. No editor, ela ajusta o texto: mais curto, mais pessoal, mais claro, outra estrutura ou 3 ganchos, sempre com Desfazer.
- **GIF animado no Estúdio.** Modelos desenhados com as cores do seu perfil, com prévia ao vivo, sem IA e sem créditos.
- **Avisos no celular (Telegram).** Ligue um bot seu em **Ajustes → Avisos no celular**. O Vynco conta o que foi ao ar e manda o post que ficou segurado, com botão para publicar. Escreva o que quer mudar, e a sua IA devolve uma versão nova.
- **Agenda que não repete post.** Se o registro do que já saiu não puder ser lido, a agenda para e avisa, em vez de publicar de novo.
- **Telas mais fáceis de ler.** Contraste corrigido, agenda e filtros que cabem no celular e agenda melhor para leitor de tela.

## Novidades da 0.20
- **Tudo já vem no instalador.** O OpenCode (IA grátis, sem assinatura), o Real-ESRGAN (melhorar imagens no seu PC, grátis) e o npm (para instalar Codex, Gemini, Copilot e Qwen sem o Node.js) vêm dentro do Vynco. Cada um sai do site oficial, numa versão fixa e conferida pela impressão digital.
- **Sua IA (Ajustes).** Cartões para escolher a principal e a reserva, com login, "Testar agora" e modelo e esforço dentro de cada cartão. O OpenCode lista os modelos grátis do OpenCode Zen.
- **Agenda.** Trocar data e hora sem erro, visão da semana e os posts mais fáceis de achar.
- **Conexões e Vagas.** Funil de candidaturas, filtro por data de publicação, lista e detalhe lado a lado e **Preparar candidatura**: resumo, carta e respostas pela sua IA, para você revisar e copiar.
- **No ar.** Importe a planilha de análises do LinkedIn (ou deixe o Vynco ler sozinho a que cair em Downloads) ou anote os números à mão, e veja a taxa de interação. Lembrete para repostar daqui a 3 meses, aviso da primeira hora e uma retrospectiva da semana no Início.
- **Seu tom e referências (Estratégia).** Importe os seus posts antigos (`Shares.csv` da cópia dos seus dados do LinkedIn) para a IA escrever no seu tom, e guarde posts de outras pessoas como referência de estrutura (só estrutura, nunca as frases).
- **Modo entrevista.** Três perguntas sobre a sua semana viram um pedido para a sua IA, usando só o que você contou.
- **Visual e uso.** Melhor contraste no tema claro, modo de efeitos leves, som desligado por padrão, menus que fecham ao trocar de tela, ajuda nos campos e "Exportar meus dados" (sem chaves nem senhas).

## Novidades da 0.19.1
- **Comentários (Início → Para interagir hoje).**
  - **Responda quem comentou:** os seus posts das últimas 48 horas, com um botão para abrir cada um no LinkedIn e responder.
  - Depois de copiar uma ideia de comentário, o botão **Comentei** aparece nela; o contador mostra quantos faltam para a meta.
- **Prévia do feed:** hashtags e links em destaque, como no LinkedIn, o "ver mais" sem reticências repetidas e o "Enviar" no rodapé.
- **Visual e uso:** tema claro revisado (barras de progresso, Agenda, miniaturas de vídeo e etiquetas), títulos longos não estouram mais os cartões (Agenda, Conexões), Mídias e Criar aproveitam melhor a largura, o topo não cobre mais as contas e o aviso de nova versão ficou numa linha.
- **Código:** o painel foi dividido em arquivos menores (`app.js`, `conteudo.js`, `rede.js`, `inicio.js`, `telas.js`).

## Novidades da 0.19
- **Peça à sua IA (Início).** Escreva o que quer do seu jeito: "um vídeo sobre X para hoje à tarde" ou "todo dia útil, um post com as fotos novas da pasta X sobre o avanço do meu trabalho".
  - **Entender:** a opção mais barata da sua IA (ex.: Claude Haiku, esforço baixo) lê o pedido e monta um plano: formato, tema, pasta, horário e repetição. É só raciocínio: nada é criado.
  - **Conferir:** você vê o plano antes de qualquer gasto e corrige formato, tema, pasta, horário e dias sem chamar a IA de novo. O cartão mostra os tokens que o "entender" gastou, qual IA e modelo vão escrever e, se o pedido usa o Magnific, quantas operações você já usou no mês.
  - **Fazer:** o Vynco copia as fotos da pasta, pede a imagem ou o vídeo ao Magnific quando o pedido for desse tipo, e a sua IA principal escreve a legenda e os textos alternativos. O post vai para Revisar; com horário, entra na agenda, mas só vai ao ar se você aprovar.
  - **Repetir:** "todo dia" vira uma repetição que reaproveita o plano (sem gastar o raciocínio de novo) e nunca repete foto. Com o Magnific, só depois que você concordar com o gasto diário.
  - **Gasto real** em cada pedido: tokens de cada etapa, quanto veio do cache (mais barato), o modelo usado e as operações do Magnific.

## Novidades da 0.18.1
Tudo dentro das regras do LinkedIn: o Vynco sugere, abre a busca normal do LinkedIn e ajuda a organizar. Ele não clica, não envia convites, não se candidata e não lê nem publica no feed.
- **Para interagir hoje (Início).** Registro de comentários do dia ("Comentei"), meta diária, sequência de dias e a semana num mini gráfico. Buscas de posts das últimas 24 horas da sua área e ideias de comentário pela sua IA, com um começo no seu tom para você completar (sem inventar fatos, números ou falas).
- **Conexões.**
  - Cada sugestão ganha uma **nota de 0 a 10** pelo seu perfil (decide contratação, da sua área, é o seu público, abre vagas, fala dos seus temas), com os motivos, em ordem.
  - **Buscas prontas** por tema: quem contrata, vagas ativas e colegas da área.
  - **Convites que você mandou:** anote o convite, marque aceitou, sem resposta ou retirado, acompanhe a taxa de aceite e receba um lembrete para retirar convites parados há 3 semanas. Exporta em CSV.
- **Vagas.**
  - **Nota de 0 a 10** por vaga (da sua área, o seu nível, a sua modalidade, desta semana, link conferido, mostra o salário).
  - **Buscas prontas de vagas** que abrem a busca do LinkedIn já com os filtros (modalidade, nível, última semana ou últimas 24 horas, só remotas).
  - **Candidaturas que você mandou:** enviada, entrevista, proposta, recusada ou sem resposta, com lembrete de acompanhamento depois de 10 dias. Exporta em CSV.
- **Visual da Rede.** Abas dentro de Conexões e de Vagas, nota em anel no canto do cartão, ações numa fileira e listas com filtros.

## Novidades da 0.18
- **Atualizações dentro do app.** O Vynco procura sozinho uma versão nova (ao abrir e a cada 6 horas), mostra o que mudou e baixa e abre o instalador em **Ajustes → Atualizações**, sem passar pelo GitHub. Antes de abrir, confere o tamanho e a impressão digital (SHA-256) que o GitHub publica para o arquivo. Quem está na 0.17 ou antes instala esta versão uma vez pelo jeito antigo; daí em diante, as atualizações chegam pelo app.
- **Modelo e esforço por IA.** Em Ajustes, cada IA tem modelo e esforço para "Criar posts" e para "Ler e pesquisar", com os modos Econômico, Equilibrado e Caprichado. Vale para o Claude e o Antigravity (`--model` e `--effort`) e para o ChatGPT/Codex (`-m` e `model_reasoning_effort`).
- **Estúdio com imagem, vídeo e GIF.**
  - **Vídeo** pelo Magnific (Kling 2.6 Pro e Seedance 2.0 Pro), animando uma imagem da biblioteca ou só a partir de um texto, com duração, proporção, resolução e som. A documentação do Magnific não publica o preço por vídeo, e o app avisa isso antes de gastar.
  - **GIF** feito no seu computador, sem créditos e sem internet, a partir de um vídeo ou de várias imagens, com quadros por segundo, velocidade, cores e passagem. O app avisa se passar dos 250 quadros que o LinkedIn aceita.
  - Na biblioteca, as imagens ganharam "Animar em vídeo" e os vídeos, "Fazer GIF".
- **Correção:** as listas de escolha não abrem mais por trás de janelas como a do Estúdio.

## Novidades da 0.17
- **Antigravity no lugar do Gemini.** O Google encerrou o plano grátis do Gemini CLI. O Antigravity CLI (grátis com uma conta Google) virou a IA reserva padrão, e quem usava o Gemini como reserva passa para ele sozinho. Se o navegador mostrar um código no login, há um campo para colar no próprio Vynco. A conta é conferida sem abrir nada (`agy models`).
- **Menu da conta novo.** O seu nome e o LinkedIn no topo, o uso de cada IA (sessão e semana, com a hora em que renovam), a IA reserva, o Magnific e atalhos para Ajustes, Tour e Atalhos de teclado.
- **Início com números úteis.** Posts da semana contra a meta do seu perfil, o que espera você, quanto falta para o próximo post e o que saiu no mês. O LinkedIn só aparece quando precisa de você.
- **Rede com a sua cara.** Conexões e Vagas ganharam ícones por tipo, modalidade e nível, e filtros por modalidade. O Vynco também busca vagas da sua área sozinho, a cada 3 dias, sem pesar no uso da sua IA.
- **Agenda:** passar o mouse num post do calendário mostra a prévia, o horário e o estado. A foto do LinkedIn aparece na barra de cima.
- **Correções:** a linha que aparecia embaixo dos títulos sumiu, e os efeitos de fundo não quebram mais para quem usa "menos movimento".

![Como um post nasce](docs/img/fluxo.png)

Nasceu para o meu próprio perfil ([portfolio-otavio-guerra.vercel.app](https://portfolio-otavio-guerra.vercel.app)), com três frentes:
- uma série de 30 posts sobre o meu trabalho;
- o desafio [Daily UI](https://www.dailyui.co/), feito dentro do universo do meu portfólio;
- dois carrosséis de notícias por dia sobre IA, tecnologia e design.

| Série própria | Daily UI | Carrossel de notícias |
|---|---|---|
| ![Post da série](docs/img/serie-02.png) | ![Daily UI 002](docs/img/dailyui-002.png) | ![Capa do carrossel](docs/img/carrossel-capa.png) |

## O que ele faz
- **Gera peças com o seu design system.** Tudo é desenhado por código (`engine/brand`): cores, fontes, molduras e pixel art seguem as regras do seu site. Nada de template genérico.
- **Pauta com checagem.** A rotina de notícias procura os assuntos do dia, confere em fonte primária ou em dois veículos sérios e mostra "o outro lado" quando o dado é disputado.
- **Daily UI com decisões de UX.** Cada tela vem com as decisões numeradas (foco visível, estados, microcopy, acessibilidade), não só o visual.
- **Projeto editável no Desigma.** Cada peça vira um quadro na página certa do seu `.desigma`, sem perder o que você editou à mão.
- **Todos os formatos de post que a API aceita para pessoas:** só texto, imagem (PNG/JPG), GIF (até 250 quadros), várias imagens (2 a 20), documento/carrossel (PDF, PPT ou DOC, até 100 MB e 300 páginas), vídeo (MP4, de 3 s a 30 min, até 500 MB) e artigo (link com título, descrição e miniatura). Texto alternativo nas imagens e limite de 3.000 caracteres conferido antes de enviar. Carrossel nativo e enquete ficam de fora: o LinkedIn só libera o carrossel em anúncio pago, e a enquete por API não é confirmada para perfis pessoais.
- **Várias contas.** Conecte mais de um perfil e escolha em Ajustes qual publica. O app avisa uma semana antes do acesso vencer (o LinkedIn não renova sozinho para apps comuns).
- **Modelos de post para qualquer profissão.** Notícias da sua área, dicas práticas, mito ou verdade, passo a passo (carrosséis), lição aprendida, bastidores, opinião sobre uma tendência, pergunta para a rede e recomendação (texto). A IA escreve a partir do seu perfil (área, público, tom, pilares). O Daily UI e os carrosséis de IA e design só aparecem para quem é da área de design.
- **Você aprova, ele publica.** A publicação usa a API oficial do LinkedIn. Nenhuma rotina publica sozinha: sem aprovação, nada vai ao ar. Um post aprovado pode ser agendado e sai sozinho no horário.

## O app
Uma ideia por tela, com o mínimo de atrito. A entrada tem cinco passos e nenhum comando fora do app (a tela de boas-vindas vem antes):
1. **LinkedIn:** na primeira vez, um passo a passo de uns 5 minutos para criar o seu próprio app do LinkedIn, que é grátis. O Vynco guia cada clique e nunca vê a sua senha.
2. **Você:** uma apresentação logo depois do LinkedIn, uma pergunta por tela, com cartões grandes e barra de progresso: a área (até 3, entre 14 opções ou "Outra"), o que você faz (quantas opções quiser da sua área e, se quiser, o seu cargo escrito), o momento da carreira, o objetivo no LinkedIn e quem você quer alcançar (até 3 de cada), o tom de voz (até 2, cada um com um exemplo de começo de post), a frequência, **onde você já mostra o seu trabalho** (campos sugeridos pela sua área: Behance e Dribbble para design, GitHub para tecnologia, Lattes para saúde, direito e educação, e assim por diante; basta o usuário, o link completo é montado sozinho) e, por fim, a sugestão de **conectar o Magnific** para imagens com IA (opcional, com o aviso de que a API é cobrada à parte). Nada avança sozinho: você marca e confirma em "Continuar" (ou Enter); Esc volta uma pergunta. No fim, um resumo em uma frase mostra como a IA vai te ver, e tocar em qualquer parte dele volta àquela pergunta. O momento da carreira também vira o nível padrão das vagas na aba Rede. O nome e a foto vêm da sua conta do LinkedIn. O LinkedIn não compartilha cargo nem experiência com outros apps, então o resto vem desses toques. Tudo vira o seu perfil, e quando a IA termina de sincronizar ela lê a triagem e todos os links e sugere o resto na aba Perfil, sem aplicar nada sozinha.
3. **Sua IA:** "Continuar com Claude", "com ChatGPT" (Codex) ou "com Antigravity" (Antigravity CLI, do Google, grátis com uma conta Google), e um menu com outras (Gemini CLI com chave paga, GitHub Copilot, Qwen Code, OpenCode, em beta). O Google encerrou o plano grátis do Gemini CLI em junho de 2026; o Antigravity é o substituto. Se a ferramenta não estiver instalada, o Vynco instala e abre o login no navegador. Para quem não tem assinatura, a mesma tela explica o [OmniRoute](https://github.com/diegosouzapw/OmniRoute), um projeto gratuito e de código aberto (de outra equipe) que liga o Claude Code, o Codex ou o Gemini CLI a modelos gratuitos, com o aviso de que esses modelos não são os oficiais e cada provedor tem os seus termos.
4. **Sincronização:** uma tela de carregamento mostra cada passo (dá para cancelar e escolher outra IA) enquanto o Vynco entrega à IA as regras (`agent/AGENTS.md`), as skills (`agent/skills`), os prompts das rotinas, o plugin do Desigma (MCP, se estiver instalado) e a trava que impede a IA de publicar. No fim, um teste rápido confere se ela responde.
5. **Estratégia:** enquanto a IA lê as suas respostas e os seus links, a tela mostra o andamento. Quando ela termina, aparece a estratégia sugerida (resumo, área, público, objetivo, tom, temas, cores e pilares de conteúdo). Você marca o que quer usar e clica em "Usar esta estratégia", e então escolhe entre criar o primeiro post ou ir para a Fila. Sem IA, ou se a análise falhar, a tela mostra o ponto de partida que você respondeu.

Depois disso, o app abre no **Início** e tem um menu lateral (no celular, uma barra embaixo):
- **Início**, o feed do que vai ao ar;
- **Seu ciclo**, na ordem do trabalho: **Estratégia · Criar · Revisar · Agenda**. Criar junta os **Modelos** e as **Mídias**; Revisar é a fila; Agenda junta o **Calendário** e o que já está **No ar**;
- **Rede**: **Conexões** e **Vagas**;
- no rodapé, **Atalhos** e **Ajustes**: conexões (LinkedIn e IA), IA reserva, imagens com IA e preferências à vista, e **Avançado** (Desigma, pastas e o dia 1 do Daily UI) fechado até você abrir.

Ao lado de "Revisar" e "Agenda", um número mostra quantos posts esperam você e quantos estão agendados. No canto de cima, à direita, ficam o LinkedIn (com a sua foto), a sua IA e o Magnific; clicar abre o **menu da conta**.

- **Design system:** tokens de cor (com uma cor por seção), tipografia em 8 degraus, espaçamento de 4 px, raios, elevação e movimento, documentados em [docs/design-system.md](docs/design-system.md), com as pranchas editáveis geradas por `docs/design-system/gerar.js`.
- **Cada área com a sua cara:** Início, Estratégia, Criar, Revisar, Agenda, Rede e Ajustes têm cor e ícone próprios no sobretítulo, no menu e no brilho do fundo. Revisar separa "Esperando você", "Aprovados" e "Rascunhos" com cores e explicações próprias.
- **Nada de navegador ou Windows:** barra da janela do próprio Vynco (arrastar, minimizar, maximizar, fechar para a bandeja), listas de escolha e barras de rolagem do app, sem menu de navegador no botão direito (nos campos de texto, só recortar, copiar, colar e selecionar tudo) e sem atalhos de navegador (recarregar, voltar, imprimir, zoom, ferramentas de desenvolvedor).
- **Erros explicados em Criar:** quando uma criação falha, o cartão diz o motivo em português (limite de uso, login vencido, IA desligada) e o que fazer; o registro técnico fica recolhido.
- **Avisos que somem sozinhos:** 7 segundos (erros, 14), com uma barrinha do tempo; o mouse em cima pausa.
- **Tour guiado e interativo:** depois da entrada, a tela escurece e só o item da vez fica aceso. Nos passos de clique, um cursor animado mostra onde clicar, a pessoa clica no próprio item e a tela de verdade abre por trás. Tem barra de progresso, voltar (←), avançar (Enter), pular (Esc) e confete no fim; fica no menu da conta para rever.
- **Fundo e movimento:** partículas que seguem a cor do estado e reagem ao mouse (a 30 quadros por segundo), aurora e brilhos que derivam devagar, grade de pontos, grão de filme e vinheta. Nos cartões, uma luz acompanha o cursor; os botões fazem ondinha; o indicador do menu desliza até a área ativa; os números do Início contam; publicar solta confete. Com "menos movimento" ligado no sistema, o fundo fica parado.
- **Início:** quatro números no topo (posts da semana contra a meta do seu perfil, posts esperando você, quanto falta para o próximo e posts no ar no mês) e um feed do que vai ao ar, em ordem, com cada post do jeito que vai aparecer no LinkedIn (imagem, GIF, carrossel e legenda), o dia e a hora, e se já está aprovado. Ao lado: o que espera você, o que a sua IA vai criar e o que saiu por último. Publicar o que já está aprovado e agendado não usa a sua IA: só precisa do Vynco aberto.
- **Modo automático (Criar):** a sua IA cria nos dias do plano, o Vynco confere cada post (arquivo gerado, tamanho da legenda, trechos por preencher e o que está em "Evitar" no seu perfil) e aprova sozinho, com a chave dele: a IA continua sem acesso à aprovação. Cada post entra na agenda com uma folga para você vetar (1, 2, 4 ou 12 horas); o que não passa na conferência fica em Revisar. O plano sai da frequência e do objetivo do seu perfil e da folga das suas IAs, e é refeito todo dia: com a semana pela metade, carrossel (o mais pesado) cai para 1 por semana e a reserva divide o resto; com a semana no fim, só a reserva cria. Se a sessão da principal passar de 90% na hora de criar, a reserva assume (ou a criação espera 1 hora). Quem é de design pode incluir o Daily UI (cria às 7h30 e publica às 10h).
- **Magnific na barra:** as operações do mês e o gasto estimado, contra os limites que você definiu em Ajustes. A API do Magnific não informa o saldo da conta; o menu leva ao site.
- **IA reserva:** em Ajustes, escolha uma segunda IA (o Antigravity, do Google, é grátis com uma conta Google, com uma cota semanal). Se a principal chegar ao limite de uso ou falhar, a mesma tarefa roda de novo com a reserva, e o post vai para Revisar como sempre.
- **Medidor de uso:** no canto de cima, à direita, ficam o LinkedIn e a sua IA com o uso da sessão. Clicando, aparecem a sessão de 5 horas e a semana, com a hora em que renovam (Claude e ChatGPT). O Antigravity não informa o uso para outros apps; o Vynco mostra a cota conhecida (semanal).
- **Modo standby (Windows):** fechar a janela esconde o Vynco na bandeja, perto do relógio, e ele continua publicando no horário. Em Ajustes → Preferências, "Abrir com o Windows" faz ele começar escondido quando o computador liga. Para sair de verdade: botão direito no ícone da bandeja → Sair.
- **O que a sua IA está fazendo:** enquanto ela cria um post, lê o seu perfil ou busca conexões e vagas, a barra do topo mostra "A sua IA está…", em qualquer tela. Quando termina, aparece um aviso com o próximo passo (por exemplo, "Pronto: Dicas práticas · Revisar agora").
- **Avisos que ficam:** erros e avisos importantes ficam no canto da tela até você fechar ou clicar na ação. Os avisos da agenda (publicado no horário, ou não publicado porque o post não estava aprovado) aparecem também na Agenda e no próprio post, em Revisar.
- **Aprovação que expirou:** se um post mudou depois de aprovado, ou foi aprovado antes da aprovação assinada, ele volta para "esperando você" com a explicação no próprio post.

- **Primeiro post:** no fim da entrada, "Criar meu primeiro post" já pede à sua IA o modelo mais indicado para o seu objetivo e leva você para Revisar, onde o post chega pronto.
- **Revisar:** agendar aqui funciona como na Agenda: dia e hora, sugerindo o próximo dia útil livre no horário que você costuma usar, com "Ver na Agenda". Mostra os posts esperando você, os aprovados e os rascunhos (o que já foi ao ar fica em Agenda → No ar). Cada peça ao lado de uma prévia de como ela fica no feed. Aprovar (`A`), publicar agora (`P`) ou **Agendar** para um dia e hora. Agendar um post que ainda não foi aprovado pede a aprovação junto.
- **Agenda → Calendário:** o mês com o que já foi ao ar, o que está agendado e o que as rotinas vão criar. Passar o mouse num post mostra a miniatura, o horário e o estado. Clique num dia para ver a lista, mudar o horário, tirar da agenda ou agendar um post ali. Os posts sem data ficam ao lado e podem ser arrastados para um dia. As setas do teclado andam pelos dias.
- **Agenda → No ar:** o que saiu, quando e o link para ver no LinkedIn. A API do LinkedIn não libera curtidas nem alcance para apps comuns, então os números vêm da planilha que o próprio LinkedIn exporta, ou do que você anotar.
- **Publicação agendada:** o Vynco publica no horário só o que está aprovado, e só enquanto estiver aberto. Se estiver fechado na hora, publica assim que você abrir. Se o post não estiver aprovado quando der a hora, ele sai da agenda e o app avisa.
- **Criar → Modelos:** "Escrever você mesmo" (o editor), três modelos **recomendados para você** (pelo seu objetivo e pela sua área) e os outros modelos. "Criar agora" pede a peça para a sua IA. "Repetir" escolhe os dias da semana e a hora em que ela cria sozinha, enquanto o app estiver aberto. Cada peça chega em Revisar esperando você.

- **Criar → Mídias:** tudo o que pode ir num post, num lugar só. Ficam ali o que você envia (arraste para a tela ou use "Enviar arquivos") e o que as rotinas geram (Daily UI, série, carrosséis). Cada mídia mostra medidas, tamanho e origem e avisa se passar dos limites do LinkedIn. As imagens ganham **texto alternativo**, que vai junto para o post. Excluir manda para a lixeira do workspace e não quebra posts que já usam o arquivo.
- **Editor:** "Novo post" na fila (ou "Usar em novo post" na biblioteca) abre o editor: título, texto com contador de 3.000 caracteres, mídias da biblioteca ou enviadas na hora, ordem com ‹ e ›, texto alternativo por imagem e link com cartão (artigo). O formato sai sozinho das mídias (só texto, imagem, várias imagens, vídeo, documento ou artigo), e as regras do LinkedIn são conferidas enquanto você escreve. A prévia ao lado é o mesmo cartão da fila.
- **Estúdio (Magnific e GIF):** tem as abas Imagem, Vídeo e GIF (veja as Novidades da 0.18). Abre em "Estúdio" (Mídias), "Gerar com IA" (Editor) ou "Melhorar" e "Refinar" (numa imagem da biblioteca).
  - **Gerar:** cria imagens a partir de um texto com o Mystic, com proporção, resolução, estilo do modelo e de 1 a 4 versões para escolher.
  - **Melhorar:** aumenta 2x, 4x, 8x ou 16x (Upscaler Creative). O Vynco mostra o tamanho final e trava o que passaria de 25,3 milhões de pixels.
  - **Refinar:** nitidez, granulação e ultra detalhe (Upscaler Precision).
  - Antes de gastar, o Vynco mostra o número de operações e o custo estimado, quando a documentação publica o preço (o do upscale vem pelo tamanho final; o do Mystic não é publicado), e pede confirmação.
  - O resultado é baixado na hora para a biblioteca, porque os links do Magnific vencem em 30 minutos. Vai com o prompt, a imagem de origem e o custo, e de lá segue para o post com um clique.
- **Estratégia → Posicionamento:** a sua estratégia **em uma frase** ("o que você faz em…, quer…, falando com…, num tom…"). Tocar numa parte reabre a mesma pergunta da entrada, com os mesmos cartões, e "Salvar e voltar" traz você de volta. Abaixo ficam o ritmo (a frequência e o que a sua IA cria sozinha), quem publica, para quem, com que objetivo e tom, os temas, o que evitar, os links e o texto "Sobre". Há um perfil por conta do LinkedIn, e o perfil em uso acompanha a conta em uso.
  - **Identidade visual:** 5 cores, com conferência de contraste (AA), fontes, estilo visual e até 3 imagens de referência da biblioteca. Uma prévia ao vivo mostra uma peça com a sua cara.
  - **Análise com a IA:** a sua IA lê o que você preencheu e os seus links, só leitura e pesquisa na web, sem mexer em arquivo nenhum. Ela sugere área, público, tom, temas, pilares de conteúdo e as cores do site. Cada sugestão tem "Aplicar", e nada muda sem você.
  - **Pilares de conteúdo:** os assuntos em que você quer ser lembrado, com ideias de post. Clicar numa ideia abre o editor com ela, e o editor lembra para quem e em que tom escrever.
  - **Como o perfil é usado:** a IA lê `workspace/perfil.md` antes de escrever cada post. O Estúdio usa as cores, o estilo e a primeira referência, e dá para desligar na hora. Com "Usar nas peças das rotinas" ligado, o Daily UI, a série e os carrosséis saem com as suas cores e fontes; desligado, nada muda.
- **Rede (Conexões e Vagas):** conexões e vagas para a sua área. A API do LinkedIn não deixa apps verem pessoas, conexões ou vagas, e automatizar isso viola os termos dele. Por isso a sua IA pesquisa na web, só leitura, a partir do seu perfil e das suas preferências (local, modalidade, nível).
  - **Conexões:** sugere tipos de pessoa (nunca nomes inventados), com o motivo, a busca pronta para abrir no próprio LinkedIn e uma mensagem de convite no seu tom.
  - **Para seguir:** comunidades, eventos e hashtags da área.
  - **Vagas:** só vagas públicas recentes cujo link a IA abriu. A cada 3 dias o Vynco busca vagas da sua área sozinho (com a IA reserva, se a principal estiver com mais de 70% da sessão), e dá para filtrar por modalidade. O Vynco confere cada link e descarta os quebrados. Cada vaga mostra modalidade, nível, tipo de contrato e salário (só quando a vaga mostra). Em "Ver detalhes" aparecem os requisitos, os diferenciais e benefícios, o que você já tem, o que pode faltar e como se candidatar.
  - Convites e candidaturas são sempre feitos por você.
- **Conexão com o LinkedIn sem a ponte:** quando a ponte de um clique não está ligada, o Vynco abre um passo a passo de 5 passos: Página, app, 2 produtos, endereço de retorno e chaves. Cada passo tem uma ilustração simplificada da tela do LinkedIn, com os campos destacados e numerados e um exemplo preenchido, além de botão para a página certa, "Copiar" e validação. O Vynco lembra onde você parou.
- **Rascunhos:** salvar (`Ctrl S`) guarda um rascunho, que fica na fila em "Rascunhos" até você mandar para aprovação. Sair do editor com algo escrito salva sozinho. Editar um post que já estava aprovado pede a aprovação de novo.

- **Teclado:** `A` aprova, `P` publica, `←` e `→` navegam, `Enter` avança e `Esc` volta. Aperte `?` em qualquer tela (ou "Atalhos de teclado" no menu da conta) para ver a lista toda.
- **Brilho de fundo:** muda com o estado. Fica âmbar quando há post esperando você, verde quando tudo está aprovado, roxo enquanto a IA trabalha e vermelho quando algo dá errado.
- **Sons:** tudo em Ré maior. Cada tela tem um pad suave, aprovar e desfazer são dois toques numa quinta (Ré5 e Lá5) e publicar é um arpejo.
- **Movimento reduzido:** quem pede menos movimento no sistema não vê animação.

### Onde cada IA recebe o Vynco
| IA | Regras | Skills | Prompts | Plugin (Desigma) | Trava da publicação |
|---|---|---|---|---|---|
| Claude (Claude Code) | `CLAUDE.md` | `.claude/skills` | `.claude/commands` | `.mcp.json` | lista fechada de ferramentas e pastas |
| ChatGPT (Codex) | `AGENTS.md` | `.agents/skills` | `~/.codex/prompts` | `codex mcp add` | sandbox `workspace-write`, terminal sem rede |
| Antigravity (Antigravity CLI) | `AGENTS.md` | `.agents/skills` | `.agents/workflows` | `.agents/mcp_config.json` | `permissions.allow` só com os scripts das rotinas e `permissions.deny` no script de publicação |
| Gemini (Gemini CLI, chave paga) | `GEMINI.md` | `.gemini/skills` | `.gemini/commands` | `.gemini/settings.json` | `tools.allowed` só com os scripts das rotinas |

Tudo isso é gerado dentro da pasta do Vynco a partir de `agent/` e fica fora do Git. Para mudar uma regra ou skill, edite `agent/` e clique em "Sincronizar de novo" em Ajustes. O mapa completo, com as IAs em beta, está em `engine/agentes.js`.

### Imagens com IA (provedores)
- **Chave:** a do Magnific é criada no painel dele e colada em Ajustes → Imagens com IA. O Vynco confere a chave com uma leitura que não gasta créditos e guarda no cofre. A chave nunca volta para a tela nem chega à IA.
- **Créditos:** a API do Magnific cobra créditos à parte da assinatura do site. Os planos "ilimitados" valem só no app web do Magnific.
- **Limites:** em Ajustes ficam um limite de operações por mês (cada versão conta uma) e um orçamento em euros, somado pelas estimativas. A API não informa o saldo, então o Vynco mantém o próprio livro em `workspace/imagens/custos.json`.
- **Tarefas:** cada pedido vira uma tarefa no provedor. O Vynco consulta até ficar pronta (`workspace/imagens/tarefas.json`) e retoma as que estavam em andamento se o app for reaberto.
- **Outros provedores:** um provedor novo é um arquivo em `engine/imagem/provedores/` com a mesma interface (`validar`, `estimar`, `iniciar`, `consultar`). O resto do Vynco não muda.

### Login do LinkedIn em um clique (ponte do Vynco)
O LinkedIn exige um app com Client Secret, que não pode ir dentro de um programa baixado. Por isso o botão passa por uma ponte pequena na Vercel (`api/linkedin`): ela guarda o segredo, troca o código pelo token e devolve o token direto para o seu Vynco em `127.0.0.1`, num fragmento de URL que não passa por servidor nenhum. O Vynco confere o token com o próprio LinkedIn antes de salvar.

Para ligar a ponte (uma vez, por quem publica o Vynco), com as chaves do seu app já salvas no Vynco e a Vercel CLI logada:
```bash
npm run ponte:ativar
```
O script manda as chaves do cofre direto para a Vercel (sem mostrar na tela), publica e confere se a ponte respondeu. Depois, no app do LinkedIn (**Auth → Authorized redirect URLs**), adicione `https://vynco-otavio-guerra.vercel.app/api/linkedin/callback`.

Enquanto a ponte não estiver ligada, o botão avisa e oferece "Usar meu próprio app do LinkedIn", o jeito antigo, com as suas chaves.

## Começar
Precisa de:
- **Node 20+** (só para rodar pelo terminal; o `Vynco.exe` já traz o Node dentro);
- uma conta de IA (Claude, ChatGPT ou Antigravity, que é grátis); a ferramenta de linha de comando o Vynco instala na entrada;
- **Microsoft Edge** (para exportar PNG e PDF);
- **[Desigma](https://github.com/deepfounder-ai/desigma/releases)**, se quiser o projeto editável.

As fontes do design system de exemplo (Space Grotesk, IBM Plex Sans, Press Start 2P, VT323 e DM Serif Display, todas do Google Fonts) precisam estar instaladas para as exportações saírem iguais.

**Jeito fácil (Windows):**
1. Baixe o `Vynco_<versão>_x64-setup.exe` da [versão mais nova](https://github.com/otavio-guerra/Vynco/releases/latest).
2. Dê dois cliques. A instalação é só para o seu usuário e não pede administrador.
3. O app abre na janela dele, sem barra de navegador. Fechar a janela esconde o Vynco na bandeja, perto do relógio, e ele continua publicando no horário. Para sair de verdade: botão direito no ícone da bandeja → Sair.

O Windows pode mostrar o aviso "O Windows protegeu o computador", porque o instalador ainda não tem assinatura digital. Clique em **Mais informações → Executar assim mesmo**. Para atualizar, use **Ajustes → Atualizações** (a partir da 0.18) ou instale a versão nova por cima: os seus posts e ajustes ficam em `Documentos\Vynco`. Se o Windows estiver com o Controle Inteligente de Aplicativos ligado, ele pode bloquear o instalador, que ainda não tem assinatura digital.

Para gerar o exe você mesmo: `npm run exe` (precisa do Node 25.5+; o ícone sai se a variável `RCEDIT` apontar para o `rcedit-x64.exe`).

**Pelo terminal:**
```bash
git clone https://github.com/otavio-guerra/Vynco
cd Vynco
npm start
```
Depois é seguir a entrada. Para mudar caminhos à mão, copie `config/engine.config.example.json` para `config/engine.config.json`.

### Versão desktop (Tauri 2, instalador .exe)
O app desktop é uma janela nativa do Windows (WebView2) em volta do mesmo painel. Não há uma segunda interface: o que funciona no `npm start` funciona no app.

- **Desenvolver:** `npm run desktop:dev` abre a janela nativa apontando para o servidor local (`npm start`, em `127.0.0.1:4800`). Também dá para continuar só no navegador, como sempre.
- **Gerar o instalador:** `npm run desktop:build` cria `src-tauri/target/release/bundle/nsis/Vynco_<versão>_x64-setup.exe` (cerca de 173 MB, com as ferramentas do pacote). A instalação é por usuário, em `%LOCALAPPDATA%\Vynco`, sem pedir administrador, e baixa o WebView2 se faltar. Para instalar sem perguntas: `Vynco_<versão>_x64-setup.exe /S`.
- **Precisa, só para compilar:** Rust (rustup), Visual Studio Build Tools com C++ e Node 22.13 ou mais novo. Quem instala o Vynco não precisa de nada disso.

Como o app funciona por dentro:
1. O Tauri abre a tela "Abrindo o Vynco…" e inicia o Node que vem dentro do app (`vynco-node`, copiado do seu Node por `app/desktop/preparar.js`).
2. Esse Node roda `app/desktop/backend.js`, que copia o motor para a pasta de trabalho `Documentos\Vynco`. Ali ficam também a configuração, o cofre e os posts. Uma atualização troca o motor, mas nunca apaga o seu conteúdo nem o que a IA escreveu em `dias/` e `pautas/`.
3. O painel sobe em `127.0.0.1:4800` (ou outra porta livre, se a 4800 estiver ocupada) e a janela vai para lá.
4. As rotinas encontram um `node` mesmo sem Node instalado no computador, e a caixa de permissões continua valendo.
5. Links abrem no navegador padrão e arquivos no programa padrão. Abrir o app de novo traz a janela que já existe. Fechar a janela esconde o app na bandeja; o backend só encerra em "Sair".
6. A barra da janela é do próprio Vynco. Por segurança, a janela começa com a barra do Windows, e a página só a troca depois que os botões dela funcionam.

O `Vynco.exe` portátil (`npm run exe`) continua existindo, para quem prefere não instalar.

## Segurança
> O Vynco está em beta test. As proteções abaixo foram revisadas na versão 0.17. Achou um problema de segurança? Veja como avisar em [SECURITY.md](SECURITY.md).

**Nada vai ao ar sem você**
- **Aprovação assinada** (`engine/aprovacao.js`): ao aprovar, o Vynco grava a "impressão" do post (SHA-256 da legenda e de cada arquivo) e uma assinatura HMAC feita com uma chave que fica só no cofre. Só conta como aprovado, e só é publicado, o post cuja assinatura confere e que não mudou desde a aprovação. Antes de publicar (na hora ou pela agenda), o Vynco confere o SHA-256 de todos os arquivos de novo. Assim, uma IA induzida por uma página da web não consegue se autoaprovar, e um post mexido depois da aprovação volta a esperar você. Isso vale para todos os tipos, inclusive a série.
- **A agenda** só publica o que passou nessa conferência. Se o post não estiver aprovado na hora, ele sai da agenda e o app avisa.

**O app no seu computador**
- O painel escuta só em `127.0.0.1` e toda ação exige um token novo a cada vez que o app abre. Um site aberto no navegador não consegue agir por você.
- O painel só responde ao endereço local exato (`127.0.0.1:<porta>` ou `localhost:<porta>`). Isso barra o "DNS rebinding", em que um site aponta o próprio domínio para o seu computador.
- **Nada de moldura de outro site:** `X-Frame-Options: DENY` e uma CSP com `frame-ancestors 'none'`. Nenhum site consegue carregar o Vynco escondido num quadro para fazer você clicar em "Publicar". A CSP também só deixa rodar os arquivos do próprio Vynco e falar com ele mesmo.
- **Arquivos do workspace** (`/files/`) só abrem para o próprio painel (`Cross-Origin-Resource-Policy` e `Sec-Fetch-Site`) e nunca fora da pasta `workspace`.
- **Versão desktop:** a janela não tem acesso às funções do sistema. Ela só pode arrastar, minimizar, maximizar e fechar a si mesma (permissões do Tauri em `src-tauri/capabilities/default.json`); tudo o mais passa pelo painel local, com as mesmas proteções. O botão direito não abre o menu do navegador e os atalhos de navegador (ferramentas de desenvolvedor, recarregar, imprimir) ficam desligados.
- **Modo automático:** quem aprova é o Vynco, com a chave dele, e só depois de conferir o post. A IA continua sem acesso à aprovação, e cada post fica um tempo na agenda para você vetar.
- **Avisos no celular** (`engine/telegram.js`): vêm desligados. O bot é seu, o token fica no cofre e só a conversa pareada com o código de Ajustes é ouvida. O Vynco é que pergunta ao Telegram: nenhuma porta é aberta no seu computador. O toque em "Publicar" vale como a sua aprovação, só para o post que você viu: se ele mudar depois do aviso, o botão não publica. O texto e a peça desses posts passam pelos servidores do Telegram.

**Segredos**
- **Cofre** (`engine/segredos.js`): o token e as chaves do LinkedIn, a chave do Magnific e a chave das aprovações ficam em `config/segredos.dat`, cifrado com a DPAPI do Windows. Só o seu usuário, neste computador, consegue abrir. O app nunca devolve segredos para a tela, e o campo da chave é limpo assim que ela é salva.
- No login de um clique, o token volta da ponte só para `127.0.0.1`, num fragmento (`#`) que não passa por servidor nenhum, com um código de verificação (`state`) que expira em 10 minutos. O Vynco confere o token com o LinkedIn antes de salvar.
- **A ponte na Vercel** guarda só o Client Secret do app do Vynco e responde com `X-Frame-Options`, `Referrer-Policy: no-referrer` (o endereço de volta leva o código do login) e uma CSP sem scripts.
- O repositório e o histórico do git foram conferidos: nenhuma chave, token ou arquivo pessoal publicado.

**A sua IA**
- **Ela não publica e não abre o cofre.** Nas rotinas, ela só pode ler, pesquisar, usar o Desigma, escrever em `engine/dailyui/dias`, `engine/noticias/pautas` e `workspace/avulsos`, e rodar os scripts das rotinas (`SCRIPTS` em `engine/agentes.js`). Ler `config/`, rodar `node -e`, PowerShell ou o script de publicação fica bloqueado. Mesmo escrevendo em `workspace/avulsos`, ela não consegue aprovar nada (veja a aprovação assinada).
- **Caixa de permissões** (`engine/caixa.js`): o código que a IA escreve (um dia do Daily UI, uma pauta) roda dentro do modelo de permissões do Node, sem abrir processos, sem rede e lendo só o motor, as imagens e a configuração. Precisa do Node 22.13 ou mais novo (no Node 25+ a rede também fica bloqueada).
- **Análises só de leitura:** a análise do perfil e a busca da Rede rodam numa pasta vazia, só com leitura e pesquisa na web. O que a IA sugere só muda o seu perfil quando você clica em "Aplicar".
- **Links que vêm da IA:** o painel só aceita `http` e `https`. Na Rede, antes de conferir o link de uma vaga, o Vynco recusa endereços da rede de casa, do roteador ou deste computador, inclusive quando um site redireciona para eles.
- **Antigravity:** o Vynco marca a pasta como confiável e grava `permissions.allow` só com os scripts das rotinas e `permissions.deny` para o script de publicação e para os tokens do LinkedIn.
- **Limite conhecido:** o Claude tem o isolamento mais forte (a lista fechada impede editar o resto do motor). As outras IAs podem editar qualquer arquivo do projeto; para elas, a aprovação assinada e a caixa continuam valendo, mas uma IA mal-intencionada poderia, em tese, mexer no próprio motor. Use o Claude se puder, e o OmniRoute com cuidado (os modelos são de terceiros).

**LinkedIn**
- O token vence em 60 dias e não renova sozinho (a renovação automática é só para parceiros aprovados pelo LinkedIn). O app avisa uma semana antes, e reconectar leva um clique.
- Sem a permissão restrita `r_member_social`, a API não deixa ler os próprios posts. Por isso o histórico fica em `workspace/publicados.json`: data, formato, arquivos, identificador e link de cada post, e quem publicou.

## Marca
- **Nome:** Vynco. **Assinatura:** "Sua carreira em outro nível."
- **Arquivos oficiais:** `app/public/marca/vynco-symbol.svg` (símbolo), `vynco-logo-lockup.svg` (símbolo + nome) e `vynco-app-icon.svg` (ícone do app). Os ícones em `src-tauri/icons` saem de `src-tauri/app-icon.svg` com `npx tauri icon src-tauri/app-icon.svg -o src-tauri/icons` (apague as pastas `android` e `ios` que ele cria).
- **Cores:** Vynco Purple `#6C63FF`, Cloud `#F4F5FA`, Midnight `#0C1220` e Mint `#7FFFD4`. O roxo puro fica no símbolo, nos brilhos e nas superfícies grandes. Para texto e botões o app usa tons com contraste AA: botão `#625AF6` com texto branco e links `#8C85FF` no escuro, `#5A51F0` no claro.

## Estrutura
```
app/            o app local (server.js sem dependências + public/)
  desktop/      versão desktop: backend.js (o que o app roda), preparar.js (build) e janela/ (tela de espera)
src-tauri/      projeto Tauri 2: janela nativa, Node embutido (sidecar), ícones e instalador NSIS
engine/
  brand/        tokens e peças do design system (lib.js, kit.js)
  series/       série de posts próprios
  dailyui/      telas do Daily UI (dias/NNN.js) e a lista dos 100 temas
  noticias/     carrosséis: pautas, gerador e exportação em PDF
  desigma/      juntar páginas e anexar quadros no .desigma
  linkedin/     OAuth e publicação pela API oficial (imagem, GIF, PDF, vídeo)
  agentes.js    instalar, entrar e sincronizar cada IA
  segredos.js   cofre cifrado (DPAPI) para tokens e chaves
  midia.js      biblioteca de mídia (envio, medidas, limites, texto alternativo, origem)
  posts.js      posts do editor (rascunhos em workspace/avulsos/<id>/)
  imagem/       geração e melhoria de imagens: index.js (tarefas, custos, limites) e provedores/ (magnific.js)
  perfis.js     perfis (quem publica, público, tom, pilares, marca), resumo para a IA e análise com a IA
  caixa.js      caixa de permissões para o código escrito pela IA
agent/          regras e skills que o Vynco entrega à sua IA (fonte única)
api/linkedin/   ponte do login de um clique (Vercel)
prompts/        instruções das rotinas (viram comandos /vynco-* na IA)
examples/assets imagens de exemplo (pixel art do meu portfólio)
workspace/      tudo o que é gerado (fora do Git). midia/ é a biblioteca (index.json guarda texto alternativo e origem);
                lixeira/ recebe o que você exclui; perfis/ guarda os perfis e perfil.md é o resumo que a IA lê.
                Em avulsos/, cada post é:
                  nome.png|gif|jpg|mp4|pdf + nome.txt      um arquivo com legenda
                  nome.txt                                 só texto
                  pasta/ imagens + legenda.txt             várias imagens (2 a 20; <imagem>.alt.txt = texto alternativo)
                  pasta/ link.json + legenda.txt           artigo ({"url", "titulo", "descricao"}; miniatura.png opcional)
                  pasta/ do editor                         01-, 02-... na ordem, post.json (título, rascunho), um vídeo ou documento, ou só texto
config/         configuração local e o cofre segredos.dat (fora do Git)

VYNCO_DATA      variável opcional: muda a pasta de config/ e workspace/
VYNCO_HOME      na versão desktop: a pasta de trabalho do usuário (Documentos\Vynco)
```

## Agendar
Na aba Criar, "Repetir" faz a sua IA criar um modelo nos dias e na hora que você escolher, enquanto o app estiver aberto (a agenda fica em `config`, em `rotinas`). Os modelos estão em `engine/modelos.js`, e as instruções de cada um são escritas a partir do seu perfil em `workspace/rotinas/<modelo>.md` na hora de rodar. Para rodar com o app fechado, aponte uma tarefa agendada da sua IA para esses arquivos. Os posts agendados ficam em `workspace/agenda.json`. A publicação continua passando pela sua aprovação.

## Créditos
- A linguagem da interface (uma ideia por tela, brilho de estado, keycaps, pílula de aviso) foi inspirada no onboarding do **[Mutto](https://mutto.app)**, um app brasileiro para mutar o microfone. O código e os sons do Vynco foram feitos do zero.
- Construído por mim com o **[Claude Code](https://claude.com/claude-code)** como par de programação: eu defini o design system, o fluxo e as regras (o que pode e o que não pode ir ao ar sozinho), e o Claude escreveu boa parte do código comigo.

## Licença
Código sob licença MIT. As imagens de `examples/assets` e os textos da série são meus e estão aqui só como exemplo.
