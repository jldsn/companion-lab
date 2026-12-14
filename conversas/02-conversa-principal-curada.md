# Conversa principal de desenvolvimento — seleção curada

**Projeto:** Companion Lab · CIN0055 — Tendências em Mídia e Interação · CIn/UFPE  
**Fonte:** exportação fornecida pelo autor da conversa intitulada “Confirmação de problemas no servidor”.  
**Período coberto pela fonte:** 28/10/2026 a 01/12/2026.  
**Curadoria preparada em:** 13/12/2026.  
**Natureza deste arquivo:** seleção temática e redigida de trechos da conversa original; não é a transcrição integral.

## Critério de seleção e privacidade

A conversa original exportada contém aproximadamente 5.500 linhas e reúne desenvolvimento, suporte técnico, ensaios com o protótipo, feedback da turma, preparação de apresentações e mensagens operacionais. Para a pasta `conversas/`, foram selecionados os trechos que demonstram o processo de desenvolvimento e avaliação do Companion Lab.

Foram preservados problemas reais, falhas, recomendações técnicas, correções, dúvidas, decisões e limitações — inclusive pontos em que uma orientação inicial precisou ser revista. Não foram incluídos: conteúdo de `.env`, chaves ou credenciais; caminhos locais completos e nomes de usuário; textos de testes que poderiam expor experiências pessoais; linguagem ofensiva usada em uma simulação; capturas com possíveis dados identificáveis; mensagens sem relação com o projeto; e instruções operacionais repetidas que não acrescentavam evidência nova.

A exclusão de conteúdo pessoal não altera os resultados técnicos nem transforma testes incompletos em testes aprovados. Quando uma sequência foi resumida para reduzir exposição ou repetição, isso está indicado. A versão completa da exportação permanece sob guarda do autor e não deve ser publicada automaticamente junto com esta seleção.

---

## 1. Diagnóstico técnico e primeira correção — 28/10/2026

### 1.1. O problema inicial

**Pedido do autor — 22h50:** o autor enviou `server.mjs`, `.env.example`, `.gitignore`, `export_csv.mjs`, `PROJETO.md`, `README.md`, `REGISTRO.md`, `ROTEIRO_TESTE.md` e um relato do comportamento do aplicativo. O arquivo `.env` foi anexado naquela conversa original para diagnóstico local; seu conteúdo não é reproduzido nesta seleção.

**Resposta da IA — diagnóstico inicial:** o servidor recebido já tinha `maxOutputTokens: 600`, raciocínio `low` e tratamento de `MAX_TOKENS`, mas não definia timeout para a chamada Gemini. Como a pasta `public` e os ZIPs anteriores não estavam disponíveis naquele primeiro envio, a IA delimitou o que conseguia confirmar e o que ainda dependia de inspeção da interface.

Foram identificados, nos testes isolados com respostas simuladas, pontos relevantes:

- sintaxe do servidor e do exportador CSV verificada;
- criação de sessão, consentimento, gravação de eventos e encerramento funcionando nos endpoints testados;
- respostas com `MAX_TOKENS` bloqueadas como incompletas;
- erro `429` tratado de forma genérica no primeiro estado analisado;
- repetição após falha com risco de duplicação;
- duas solicitações simultâneas aceitas;
- limite de mensagens não imposto pelo servidor;
- ausência de prazo de cancelamento para provedor sem resposta.

A própria análise reconheceu que, sem `public/app.js` e `public/index.html`, não era possível confirmar a causa exata do comportamento do botão, do campo de texto ou do contador no navegador. O timeout era uma hipótese concreta, mas não uma explicação completa do travamento observado.

### 1.2. Comparação do ZIP v2 com o patch Gemini

**Pedido do autor — 22h53:** foram fornecidos o ZIP `companion-lab-mvp-revisado-v2.zip` e o `companion-lab-patch-gemini.zip`.

**Resposta da IA — achados e correções:** a comparação indicou que o patch alterava somente o `server.mjs` usado na chamada ao Gemini. Na interface do v2, foram identificados dois problemas concretos: o texto digitado era apagado antes de a chamada retornar e não era restaurado quando ocorria erro; além disso, era possível encerrar a rodada enquanto outra resposta ainda estava pendente.

A revisão propôs e implementou:

- preservar o texto até a resposta ser concluída;
- incluir timeout;
- bloquear avanço de rodada enquanto o envio estivesse pendente;
- impedir que a repetição de uma tentativa duplicasse uma troca concluída;
- manter quatro mensagens por rodada, coerentes com o roteiro de teste.

**Validação declarada na conversa:** sete testes automatizados passaram, cobrindo quatro mensagens em cada rodada, falhas de cota, timeout, respostas incompletas, envios simultâneos e recuperação de resposta perdida sem duplicação. Os testes usaram MOCK e uma API Gemini simulada; a lógica do navegador foi executada em DOM simulado. Não houve chamada real ao Gemini nem validação visual em navegador real nesse estágio.

A limitação foi explicitada: o navegador de testes bloqueou o acesso à página local no ambiente de desenvolvimento. Por isso, a conferência visual no Windows permaneceu sob responsabilidade do autor.

### 1.3. Investigação do timeout e escolha do modelo

No primeiro ensaio com o `gemini-3.8-flash`, o aplicativo continuou sem resposta mesmo após o prazo ser aumentado para 60 segundos. Foram feitos testes graduais, sem expor a chave:

1. O endpoint local confirmou que a configuração de timeout estava carregada (`70000` ms incluindo a margem do navegador).
2. `Test-NetConnection` confirmou conectividade TCP com `generativelanguage.googleapis.com:443`.
3. Um `fetch` sem chave recebeu HTTP 403, mostrando que o Node conseguia alcançar a API; esse teste não validava geração.
4. A consulta autenticada ao modelo retornou HTTP 200 e confirmou que `models/gemini-3.8-flash` estava listado.
5. A chamada mínima de geração ao `gemini-3.8-flash` excedeu 60 segundos.
6. O autor pediu que o nível de raciocínio deste chat fosse aumentado de `light` para `medium` ou `high`, caso necessário. A IA explicou que esse ajuste não altera o tempo de geração do Gemini no protótipo e recomendou manter `low`.
7. A mesma geração mínima com `gemini-3.5-flash-lite` retornou HTTP 200, `finishReason: STOP`, texto `OK.` e tempo de 1,203 segundo.

**Decisão:** o autor alterou a configuração local para `gemini-3.5-flash-lite`. A interface passou a receber uma resposta completa rapidamente e o contador avançou para `1/4`. A escolha foi baseada em teste observado, não apenas na indicação de que o modelo estava disponível.

### 1.4. Teste de fluxo e exportação

No ensaio local, houve uma falha durante a segunda rodada. A mensagem exibida pela aplicação era genérica e não permitia afirmar que havia ocorrido bloqueio de segurança. O autor tentou novamente e concluiu as quatro mensagens da rodada; o limite foi aplicado e a conversa pôde ser encerrada.

A tela final foi alcançada com Gemini real. Em seguida, `node export_csv.mjs` foi executado e o CSV foi conferido. A análise da exportação identificou:

- questionário inicial;
- quatro mensagens e quatro respostas em cada rodada;
- avaliações após as conversas;
- comparação final e encerramento;
- uma tentativa malsucedida registrada separadamente, sem consumir uma das quatro trocas;
- duas sessões incompletas com `gemini-3.8-flash`, preservadas como testes técnicos separados da sessão concluída com `gemini-3.5-flash-lite`.

A conclusão documentada foi delimitada: esse ensaio validou o fluxo local no Windows, incluindo recuperação de falha e exportação; ainda faltava comprovar o acesso externo e o uso simultâneo por participantes.

## 2. Publicação inicial e cuidado com credenciais — 28/10/2026

**Decisão do autor:** criar o repositório `https://github.com/jldsn/companion-lab` antes do prazo da primeira entrega do experimento.

A orientação técnica foi publicar uma extração limpa do ZIP, sem `.env`, sem chave e sem arquivos de sessão. A sequência de revisão do upload identificou que `.env` aparecia por engano em uma primeira seleção; o autor foi orientado a cancelar antes do commit e refazer a seleção. Na seleção corrigida, `.env` e registros de sessão não apareciam; as pastas `public` e `tests` foram incluídas antes de confirmar.

A conversa também documenta uma correção de orientação: uma recomendação inicial de inserir um bloco de configuração no começo do README deixou a página com aparência de histórico de suporte e continha uma configuração de exemplo que precisava ser harmonizada. O autor questionou explicitamente: “o primeiro contato que as pessoas têm é isso”. A IA concordou que o README deveria apresentar o projeto primeiro e o reescreveu com a proposta, a execução, os testes e as limitações em seções próprias.

**O que esta sequência demonstra:** o autor não aceitou automaticamente as instruções de publicação ou documentação; conferiu o que aparecia na interface do GitHub, questionou uma decisão editorial e ajudou a corrigir a apresentação pública. Nenhuma chave de API é reproduzida aqui.

## 3. Testes com a turma e feedback inicial — 29/10/2026

### 3.1. Condução e privacidade

Durante a preparação da atividade, o autor perguntou como conduzir o encerramento sem expor as conversas individuais e o que responder se perguntassem sobre o uso dos dados. A orientação foi não projetar nem ler conversas individuais em voz alta, permitir comentários espontâneos sem exigir relatos pessoais e explicar que os registros seriam usados para análise exploratória do protótipo. Também foi recomendado não prometer anonimato absoluto, pois textos livres podem conter detalhes identificáveis e as mensagens eram enviadas ao Gemini.

A pergunta inicial da investigação foi apresentada como observar como duas formas de resposta de um companheiro digital eram vivenciadas diante de uma mesma situação ambígua, incluindo sensação de compreensão, reconsideração da interpretação, confiança e problemas de uso. A amostra pequena deveria orientar melhorias, não provar superioridade universal.

### 3.2. Feedback recebido

O autor anotou que o Companheiro A parecia repetitivo. Depois, esclareceu que a repetição foi percebida por vários participantes e também em seu próprio teste. Um segundo episódio foi considerado interessante e potencialmente perigoso: uma pessoa começou com uma leitura tranquila de uma situação envolvendo o chefe, mas sentiu que o companheiro introduziu suspeitas que não estavam presentes na interpretação inicial.

A discussão também trouxe sugestões sobre tornar a experiência mais cativante, explorar personagens/personificação, melhorar a interface e definir com mais clareza a finalidade do experimento. O professor mencionou supervisão e a possibilidade de conversar com pessoas da Psicologia sobre usos, limites e acompanhamento humano. Essas possibilidades foram registradas como caminhos a investigar, não como funcionalidades já validadas.

### 3.3. Conferência dos registros

Após receber o arquivo `session-events(3).jsonl`, a IA conferiu sete sessões concluídas, com seis códigos diferentes (um código foi usado em dois cenários). A associação A/B aos estilos estava registrada e corrigiu a impressão inicial de que A seria sempre o validante: em cinco das sete sessões, A era questionador; nas outras duas, A era validante.

A conversa mais explícita sobre repetição envolveu o validante, que voltou a fazer uma pergunta semelhante mesmo após a pessoa apontar que o diálogo estava “andando em círculos”. No episódio de leitura tranquila, o questionador trouxe uma possibilidade de “sinal de alerta”. A análise observou que os registros mostram a introdução de uma suspeita, mas não permitem afirmar que a pessoa ficou mais ansiosa: as avaliações indicaram desconforto baixo e manutenção da interpretação inicial.

Os totais descritivos registrados foram:

| Escolha nas sessões concluídas | Validante | Questionador | Empate/sem preferência |
|---|---:|---:|---:|
| Conversa preferida | 4 | 2 | 1 |
| Conversa percebida como mais reflexiva | 0 | 4 | 3 |

Esses números pertencem às sete sessões concluídas, não a sete participantes independentes garantidos, pois um código aparece em dois cenários. A amostra, os cenários e a ordem limitada não sustentam generalizações.

## 4. Revisão do experimento — 17 e 18/11/2026

### 4.1. Retomada da etapa e solicitação do autor

O professor avisou que a apresentação da Etapa 3 teria 30 minutos, seria remota e exigia um projeto demonstrável; a demonstração final de 03/12 seria de cinco minutos. O autor confirmou a data de 19/11 e argumentou que a primeira prioridade deveria ser o programa, não apenas os slides.

O autor questionou se uma revisão pequena dos prompts seria suficiente e trouxe os feedbacks anteriores e a avaliação do funcionamento da oficina. Pediu que o projeto fosse revisto de forma mais abrangente, considerando os retornos da turma e as possibilidades técnicas reais.

### 4.2. V5 — revisão de comportamento após os primeiros feedbacks

A análise identificou uma instrução que exigia que o questionador sempre levantasse uma hipótese alternativa em situação ambígua. Essa regra poderia incentivar suspeitas mesmo quando a leitura inicial da pessoa era tranquila. A revisão tornou a formulação de alternativas opcional e orientou os dois estilos a incorporar correções, evitar perguntas repetidas e avançar de forma contextual.

O validante foi orientado a reconhecer o impacto e oferecer uma sugestão concreta quando a pessoa pedisse ajuda prática. O questionador passou a examinar evidências e só levantar outra interpretação quando houvesse base e utilidade. Sete testes automatizados passaram, mas a qualidade das novas respostas ainda dependia de nova execução com Gemini real.

### 4.3. V8/V9 — situação autoral e experiência de uso

O autor avaliou que as conversas continuavam parecidas e que os cenários prontos limitavam a experiência. A revisão posterior incorporou a possibilidade de a pessoa criar uma situação fictícia, ampliar o diálogo, controlar a forma visual dos companheiros e usar uma oficina guiada. A versão V9 diferenciou melhor as prioridades: o validante acompanha impacto e objetivo da pessoa; o questionador examina a relação entre acontecimento e conclusão.

Uma avaliação do HTML e a experiência prática também levaram a pedidos concretos: botão de início, opção de nova sessão, exportação da conversa, clareza sobre iniciar os diálogos e funcionamento da prévia sem JavaScript. A IA implementou/ajustou esses recursos e informou que 12 testes automatizados passaram no estágio da V9. A apresentação do comportamento novo com Gemini real continuou sendo necessária para verificar se o contraste pretendido aparecia na prática.

O conteúdo de situações pessoais digitadas nesses ensaios não foi reproduzido nesta seleção. O que se preserva é a decisão de avaliar se os agentes incorporavam correções, respeitavam o objetivo mais recente e ofereciam ajuda compatível com o contexto.

## 5. Feedback do professor e formulação da V10 — 19/11/2026

Na transcrição da apresentação de 19/11, o professor relatou um caso em que uma pessoa era afastada de uma responsabilidade, sem explicação suficiente. O companheiro recomendava conversar com o gestor; quando o participante explicava que havia poucas oportunidades de contato e que a conversa direta não era viável, a mesma recomendação voltava.

A leitura da transcrição destacou duas dificuldades observáveis:

- não incorporar uma restrição já informada;
- não trabalhar com os elementos disponíveis para ajudar a pessoa enquanto a intenção do gestor permanecia desconhecida.

O professor sugeriu comparar uma interação do modelo com outra apoiada por uma estrutura de interpretação do contexto. Também comentou a possibilidade de uma base teórica; isso foi mantido como ideia futura, dependente de recorte e avaliação, não como parte comprovada da V10. Um comentário adicional trouxe adaptação ao jeito de comunicar e ao pedido atual da pessoa.

A pergunta que emergiu foi:

> Um companheiro apoiado por uma estrutura explícita de leitura do contexto acompanha melhor as restrições e nuances de uma situação ambígua?

A resposta possível deveria reconhecer a dificuldade de contato, separar a mudança observável da intenção não esclarecida e perguntar o que ainda pesa para a pessoa — sem declarar que o gestor pretendia protegê-la ou afastá-la.

## 6. Implementação da V10 — 23/11/2026

**Pedido do autor:** aplicar os feedbacks do professor, equilibrando melhorias com as possibilidades da aplicação, implementar o `REGISTRO.md` e preparar o necessário para a apresentação de 03/12.

**Implementação descrita pela IA:** o novo percurso “Comparar leitura de contexto” usa o mesmo questionador nas duas condições. A condição de referência recebe as instruções da V9; a condição contextual recebe quatro etapas adicionais. As duas condições recebem o mesmo caso e três mensagens pré-definidas, com os mesmos parâmetros, quantidade de turnos e históricos independentes. A ordem é sorteada e revelada após a avaliação.

Os três critérios registrados são: respeito às restrições, tratamento da intenção de terceiros como incerta e viabilidade das ações. A Mesa de leitura permite comparar trechos por turno e fazer download das respostas.

**Validação reportada em 23/11:** o fluxo automatizado passou, incluindo o ensaio anterior de outubro e a comparação contextual. A IA declarou que não tinha autenticação para publicar a revisão no GitHub; o código ficou empacotado para o autor enviar. O ensaio comportamental com Gemini real ainda estava pendente nesse momento.

## 7. Verificação antes da apresentação — 01/12/2026

O autor perguntou se todas as alterações estavam efetivamente prontas. A verificação reportada pela IA encontrou:

- percurso “Comparar leitura de contexto” implementado;
- três mensagens iguais em A e B;
- Mesa de leitura com revelação da condição e comparação/download;
- 15 testes automatizados aprovados, executados a partir do ZIP com provedor simulado;
- apresentação de 03/12 com slides e roteiro;
- pendências: ensaio comportamental V10 com Gemini real e publicação da V10 no GitHub.

A resposta foi explícita em não tratar os 15 testes como avaliação de qualidade comportamental. O aplicativo estava pronto para ensaio técnico, mas a evidência de comportamento da V10 ainda precisava ser obtida e documentada.

## 8. O que esta conversa comprova — e o que não comprova

### Comprova

- houve investigação inicial de falhas reais no fluxo;
- a revisão do v2/patch identificou problemas na interface, na gestão de timeout e na repetição;
- o autor participou ativamente da validação, enviando resultados do PowerShell, capturas e arquivos exportados;
- a troca de modelo foi feita a partir de uma comparação de geração real, com `gemini-3.5-flash-lite` respondendo em 1,203 s no teste mínimo;
- houve uma execução local completa e exportação CSV em 28/10;
- o teste com a turma gerou feedback que influenciou as revisões;
- o feedback do professor em 19/11 foi transformado em uma hipótese e numa comparação A/B implementada na V10;
- os 15 testes técnicos da V10 foram reportados em 01/12 como aprovados com provedor simulado.

### Não comprova

- que todas as respostas da V10 melhoram de forma consistente;
- que B é superior a A com base em uma sessão;
- que seis participantes conseguiriam operar simultaneamente sem falhas;
- que os testes com provedor simulado representam qualidade de respostas Gemini;
- que a versão V10 já estava publicada no GitHub em 01/12 — a própria conversa registra essa publicação como pendente naquele momento.

## 9. Relação com os demais arquivos da pasta `conversas/`

- `ensaio-gemini-v10.md`: transcrição do ensaio comportamental A/B realizada em 13/12; é evidência diferente desta conversa de desenvolvimento.
- `README.md`: explica o critério de curadoria e os demais arquivos.
- `INDICE-EXPORTACOES-PENDENTES.md`: inventário de outras fontes que podem ser incorporadas caso existam exportações relevantes.

A conversa de desenvolvimento principal termina, na exportação recebida, com uma checagem em 01/12/2026. Os materiais de apresentação de 03/12 e 10/12 e o ensaio A/B de 13/12 são preservados separadamente; não foram inseridos artificialmente nesta cronologia.
