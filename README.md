# Companion Lab

Companion Lab é um projeto-experimento sobre companheiros digitais e IA afetiva, desenvolvido por José Luiz da Silva Neto para a disciplina CIN0055 — Tendências em Mídia e Interação, do CIn/UFPE. A pessoa interpreta uma situação social fictícia, conversa sobre ela com dois estilos de um mesmo modelo de linguagem e compara o que cada resposta acrescentou à sua leitura.

## Pergunta sobre o futuro

**Como duas estratégias relacionais construídas por instruções, executadas pelo mesmo modelo de linguagem, influenciam a sensação de ser compreendido, a reconsideração da interpretação inicial e a confiança no companheiro durante uma interação breve?**

Se companheiros digitais passarem a participar de conversas cotidianas, sua maneira de responder pode influenciar quais hipóteses a pessoa considera. O teste da turma refinou a pergunta. Em que momento explorar uma alternativa ajuda a pessoa a refletir e em que momento introduz uma preocupação sem base no que foi dito?

### Tecnologia emergente e expectativa inicial

Na sessão com IA, um modelo de linguagem generativo responde livremente a mudanças de contexto, contrapontos e correções. As duas condições usam o mesmo modelo e parâmetros de geração. O que varia são as instruções relacionais. Um fluxo com respostas predefinidas consegue reproduzir exemplos e a interface. Examinar se um companheiro se adapta a uma correção imprevista exige observar a geração em texto livre.

Antes do ensaio, a [concepção do projeto](PROJETO.md) previa que o estilo validante poderia favorecer o acolhimento percebido e que o questionador poderia facilitar a reconsideração, por vezes com desconforto. Diferenças pequenas, inversas ou ausentes também eram possíveis. Veja o [registro do que ocorreu em sala em 29/10](REGISTRO.md).

## Comparação de leitura de contexto

A v10 acrescenta um experimento inspirado no feedback de 19/11. **Comparar leitura de contexto** permite verificar se um roteiro adicional muda como o modelo lida com uma restrição já informada. A condição de referência usa as instruções do estilo questionador. A outra acrescenta quatro passos para examinar o que mudou, o que segue incerto e como agir dentro das possibilidades descritas. A aplicação apresenta as duas condições em ordem sorteada e as identifica depois das avaliações.

No caso **Afastamento sem explicação**, leia o cenário, registre sua impressão e use **Enviar mensagem do caso** para cada uma das três trocas. O mesmo roteiro aparece nas duas conversas. Avalie se cada resposta acompanhou a restrição de contato, tratou a intenção como incerta e sugeriu algo viável. Na Mesa de leitura, confira as avaliações, compare os turnos e baixe as conversas. A [demonstração de 03/12](DEMONSTRACAO-03-12.md) inclui o ensaio e a apresentação de cinco minutos. O [registro de desenvolvimento](REGISTRO.md) documenta o teste e as decisões.

## Como experimentar

| Caminho | O que acontece |
|---|---|
| **Comparar leitura de contexto** | Caso fixo, com três mensagens iguais para cada condição. Avaliação de contexto e revelação na Mesa de leitura. |
| **Oficina guiada** | Dois casos fictícios com falas preparadas para cada leitura inicial. Os avatares aparecem desde a primeira troca. Você pode anotar o que mudou, marcar respostas e copiar ou imprimir seu resumo. Abra `docs/index.html` depois de extrair o ZIP. |
| **Usar um cenário pronto** | Escolha um dos três cenários do ensaio, escreva a leitura inicial e faça de duas a quatro trocas com cada companheiro. |
| **Criar minha situação** | Escreva um ponto de partida fictício. A leitura inicial pode ficar em aberto. Converse livremente com A e B, de duas a oito trocas com cada um. Você pode apresentar fatos novos ou mudar o foco durante a conversa. |

A ordem dos estilos é sorteada nos percursos com cenário pronto e conversa livre. No percurso com cenário pronto, A e B têm tratamento visual equivalente. No percurso livre, cada letra tem seu próprio retrato ilustrado, com movimento discreto e realce enquanto o servidor aguarda a resposta. Os retratos são gerados durante o desenvolvimento e carregados do aplicativo, sem chamadas adicionais à API. Com a preferência por movimento reduzido, os efeitos ficam desativados. Na v9, o estilo validante começa pelo impacto da situação e pelo objetivo da pessoa. O questionador começa pela ligação entre o que aconteceu e a conclusão. Ambos recebem instruções para seguir correções e responder diretamente a pedidos práticos. A e B não são papéis fixos na sessão ao vivo. Depois que as avaliações são enviadas, o controle **Símbolos / Retrato ilustrado** muda a aparência sem alterar o texto. Na mesa, **Baixar conversas (.txt)** salva o cenário, os estilos revelados e as trocas de A e B em um arquivo local. O botão **Nova sessão** volta à configuração. **Início** retorna à abertura e pede confirmação antes de sair de uma sessão. Os registros já enviados ficam no servidor. As marcações da mesa ficam naquela página.

Na Mesa de leitura, compare as duas conversas por turno e descubra os estilos sorteados. A leitura inicial é registrada como questionário. Durante as conversas, a pessoa decide o que quer dizer ao companheiro. Na comparação, as perguntas opcionais sobre repetição e preocupação nova são registradas junto às escolhas de preferência e reflexão.

### Oficina guiada

A primeira leitura escolhida vira a primeira mensagem da conversa. Cada leitura tem duas trocas escritas de antemão com A e B. Na mesa, compare uma troca por vez e use os botões abaixo das respostas para marcar algo. Em telas pequenas, os botões A e B alternam a resposta exibida. A mesa permite baixar as falas do caso em texto e voltar à seleção de situações. As reflexões podem ficar em branco, e exercícios de evidência e reformulação aparecem após a mesa.

Em prévias de arquivo que exibem HTML sem executar JavaScript, os dois casos e suas falas ficam disponíveis para leitura. Abra um caso e escolha uma leitura para ver as respostas de A e B. Abra a página em um navegador com JavaScript para usar as anotações, marcações e exportações.

Onde o navegador permitir, a oficina usa armazenamento temporário da aba (`sessionStorage`) para retomar o caso, suas leituras, anotações e marcações após recarregar. Em **Limpar meu progresso na oficina**, você pode apagar os dados dessa aba. Se o acesso ao armazenamento for bloqueado, a oficina funciona durante a visita. As notas da oficina ficam no navegador. O resumo só sai dali se você escolher copiar ou imprimir. Se a cópia automática estiver bloqueada, a oficina mostra um campo com o texto para copiar manualmente.

Para editar casos, abra `scripts/workshop-cases.json`. Cada entrada tem título, prévia, situação, pergunta inicial, leituras possíveis e as falas de A e B, nessa ordem. A primeira mensagem vem automaticamente do rótulo da leitura. Escreva a mensagem de continuação na segunda troca. Cada caso também contém afirmações comentadas e um par de reformulações. Depois da edição, rode `node scripts/build-demo.mjs` para gerar `docs/index.html`. A rota `/demo.html` serve essa mesma versão. O HTML inclui as imagens e estilos da oficina, e sua política bloqueia conexões de rede.

## Instalação local (Windows)

1. Baixe o ZIP da revisão ou use **Code → Download ZIP** no repositório. Extraia em uma pasta nova.
2. Abra a pasta que contém `server.mjs`. Se você já tinha um `.env` funcional, copie-o para essa pasta. Se for sua primeira instalação, abra o PowerShell nessa pasta e use:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   Insira a chave do Gemini na linha `GEMINI_API_KEY=` e salve. O exemplo traz o modelo `gemini-3.5-flash-lite`, prazo de 60 segundos e orçamento de 2048 tokens, configuração usada no ensaio anterior. A chave fica no computador onde o servidor é executado.

3. Com o Node.js instalado (versão 20 ou posterior), use:

   ```powershell
   node server.mjs
   ```

   Abra **http://localhost:3000** no navegador. Confira embaixo do botão **Começar sessão** se a página indica *IA ao vivo*. Pressione **Ctrl+C** no PowerShell para encerrar o servidor. Reinicie-o após alterações no `.env`.

O modo MOCK aparece se estiver ativado no `.env` ou se faltar uma chave. Ele usa respostas fixas para verificar interface e questionários. A oficina guiada é outra experiência, voltada a explorar exemplos e marcações localmente. Se houver erro durante uma sessão com IA, a página preserva a mensagem para nova tentativa. O sistema mantém o mesmo modo da sessão.

### Acesso para quem está fora da turma

Publique os arquivos do projeto no mesmo repositório. Para oferecer a oficina em um link, configure **Settings → Pages → Deploy from a branch**, selecione a branch em que enviou o projeto e a pasta **/docs**, e salve. Abra o endereço exibido pelo GitHub Pages em uma janela anônima e conclua um caso. [Instruções do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

O link do Pages abre a oficina com falas preparadas. Para a sessão generativa, use o servidor Node local ou um servidor que execute o Node e configure a chave como segredo do ambiente. A página `docs/index.html` funciona também por duplo clique, útil como alternativa em uma apresentação remota. Para reconstruí-la depois de alterar a oficina, execute `node scripts/build-demo.mjs`.

## Dados e privacidade

Use só os cenários fictícios. A participação na sessão com IA é voluntária e o consentimento antecede o início. O navegador envia as mensagens do chat e o cenário ao provedor configurado no servidor, e o servidor grava o cenário criado (quando aplicável), conversas, avaliações e ordem dos estilos em `data/session-events.jsonl`. Verifique as condições de uso do provedor antes de compartilhar a sessão. Para publicar o projeto, envie o código e a oficina gerada. Mantenha `.env` e a pasta `data` no seu computador.

Para exportar as sessões localmente, execute `node export_csv.mjs`. O CSV preserva modo, modelo, ordem, versão das instruções (`promptVersion`) e versão do experimento (`experimentVersion`). A coluna `experiment` identifica a comparação de contexto (`contexto`) ou o experimento com estilos (`estilos`). Na comparação de contexto, use a ordem sorteada em `session_start` e o objeto `data.context` das duas avaliações `post_round`. Os campos novos ficam em branco em registros anteriores que não os contêm. O percurso livre é identificado por `scenarioId=livre` e deve ser analisado separadamente do ensaio anterior, pois muda contexto, aparência e duração possível. Conte respostas de forma pareada por `requestId` e separe sessões completas, testes técnicos e MOCK. As duas perguntas novas integram `final_comparison` e ficam sem valor quando deixadas em branco. As marcações feitas na Mesa da sessão ao vivo ficam no navegador durante a sessão. Os dados da oficina não entram nos arquivos do servidor.

## Verificação

```powershell
node --check server.mjs
node --test
```

Os testes usam respostas fixas ou uma API simulada e pastas temporárias. Eles não leem o `.env` do participante. Para avaliar as respostas da nova comparação com Gemini, siga o ensaio indicado no roteiro de demonstração. O teste automatizado do fluxo usa um provedor simulado.

Ilustrações originais geradas para o projeto em [public/assets](public/assets). A imagem de abertura apresenta dois balões de cerâmica e acrílico com um prisma em fundo lilás. Os retratos do percurso livre são ilustrações fictícias em guache geradas para A e B. O percurso com cenário pronto mantém o retrato opcional comum na Mesa de leitura.
