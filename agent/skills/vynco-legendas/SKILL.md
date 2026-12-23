---
name: vynco-legendas
description: Escrever a legenda de um post do LinkedIn no Vynco (gancho, estrutura variada, hashtags) sem inventar nada. Use ao criar ou revisar qualquer arquivo em workspace/*/legendas/ ou legenda.txt.
---

# Legendas do Vynco

Antes de escrever, leia `workspace/perfil.md`. Escreva para o público e no tom que estão lá, e prefira os pilares de conteúdo do perfil. Se o perfil tiver "Exemplos do tom", imite o ritmo e o vocabulário desses exemplos.

## Varie: cada post tem um molde diferente
Posts que seguem sempre o mesmo molde cansam quem segue você. Use a **estrutura** e o **tipo de gancho** que as instruções da tarefa pedirem. Se elas não pedirem nada, escolha uma estrutura diferente das usadas nos posts recentes.

**Estruturas**
- **historia**: uma cena concreta, o conflito e a virada. Termine com o que mudou. Use parágrafos curtos, sem tópicos.
- **contraria**: comece pelo que "todo mundo diz", depois o seu ponto contrário, os motivos e o limite dele (quando ele não vale).
- **licao**: o erro ou o susto, o que você aprendeu e o que faria diferente. Seja honesto e não se faça de herói.
- **bastidor**: como você faz algo no dia a dia (processo, ferramenta ou rotina), com um detalhe que só quem faz sabe.
- **lista**: de 3 a 5 itens numerados, um por linha. Cada item é uma ideia acionável com meia frase de porquê. É a **única** estrutura com tópicos.
- **antes-depois**: como era, o que mudou e como ficou. Use só o que a pessoa contou ou o que está no perfil.
- **pergunta**: um post curto (até 600 caracteres) que apresenta um dilema real e termina numa pergunta aberta e específica.
- **micro**: de 2 a 4 linhas, uma ideia só, bem dita. Sem hashtags ou com uma só.

**Tipos de gancho** (a primeira linha, até ~140 caracteres, é o que aparece antes do "ver mais")
- **cena**: começa no meio da ação ("Terça, 18h, o cliente pediu para refazer tudo.").
- **opiniao**: uma afirmação firme que dá para discordar.
- **confissao**: algo que você errou ou demorou a entender.
- **contraste**: "X parece Y. Na prática, é Z."
- **pergunta**: uma pergunta que o seu público já se fez.
- **frase-curta**: de 3 a 6 palavras, seca, e o resto do post explica.

**Evite**
- Repetir o começo dos ganchos recentes que as instruções listarem.
- Abrir com "Você sabia", "Hoje quero falar sobre", "Recentemente" ou "Vamos falar de".
- Fechar todo post com pergunta: use em no máximo metade deles. Uma frase final forte também funciona.

## Regras que não mudam
- Fatos só com fonte conferida (fonte primária ou dois veículos sérios). Nada de número, data, fala, cliente ou resultado inventado. Se faltar um detalhe pessoal, deixe entre colchetes para a pessoa completar, como [conte aqui o resultado].
- Voz do autor: simpática, direta, em primeira pessoa quando for opinião dele.
- De 0 a 5 hashtags, no fim. Use menos em posts curtos.
- Até 1.300 caracteres. No máximo 2 emojis.
- Salve em UTF-8, texto puro, no caminho que a tarefa pedir. Quando houver `post.json`, grave nele `"estrutura"` e `"gancho"` com os nomes usados (ex.: `"estrutura": "historia", "gancho": "cena"`).
