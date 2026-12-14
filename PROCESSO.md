# PROCESSO.md — Desenvolvimento do Companion Lab

**Disciplina:** CIN0055 — Tendências em Mídia e Interação  
**Instituição:** Centro de Informática — Universidade Federal de Pernambuco (CIn/UFPE)  
**Autor:** José Luiz da Silva Neto  
**Versão documentada:** V10  
**Data de consolidação:** 13/12/2026

## 1. Objetivo deste documento

Este arquivo descreve como o Companion Lab foi concebido, implementado e revisado, com atenção ao uso de ferramentas de IA. O foco é registrar decisões efetivamente documentadas, mudanças incorporadas, alternativas não adotadas, formas de verificação e limitações que permaneceram.

O Companion Lab é um artefato experimental para investigar como diferentes estratégias de interação de companheiros digitais podem apoiar a reflexão sobre situações ambíguas. O sistema não é uma ferramenta clínica, não substitui profissionais e não deve ser apresentado como capaz de descobrir a intenção real de terceiros.

## 2. Ponto de partida e pergunta inicial

O projeto começou com a ideia de comparar duas estratégias relacionais configuradas por instruções distintas sobre o mesmo modelo de linguagem:

- **Validante:** reconhece a leitura apresentada pela pessoa e procura acolher a experiência, apoiando a reflexão.
- **Questionador:** examina inferências, pergunta por evidências e ajuda a considerar outras interpretações plausíveis.

A pergunta inicial, registrada em `PROJETO.md`, foi:

> Como duas estratégias relacionais construídas por instruções, executadas pelo mesmo modelo de linguagem, influenciam a sensação de ser compreendido, a reconsideração da interpretação inicial e a confiança no companheiro durante uma interação breve?

Desde o início, o projeto foi delimitado como exploratório. A intenção não era demonstrar que um estilo é universalmente melhor, nem estabelecer efeitos psicológicos gerais a partir de uma amostra pequena.

## 3. Primeiro desenho e teste com a turma — 29/10/2026

O protótipo foi organizado como uma aplicação web que apresenta cenários fictícios, registra uma leitura inicial, oferece duas conversas identificadas apenas como A e B, coleta avaliações e permite uma comparação final. A ordem de apresentação dos estilos é sorteada por sessão.

O registro do teste de 29/10 informa:

- 11 sessões iniciadas;
- 7 sessões concluídas com Gemini;
- 6 códigos distintos, sendo um código utilizado em dois cenários;
- 44 trocas concluídas;
- duas tentativas de envio malsucedidas, recuperadas pela repetição.

Nas sete sessões concluídas, quatro participantes indicaram o validante como conversa preferida, dois indicaram o questionador e um não indicou preferência. Sobre qual conversa pareceu mais reflexiva, quatro indicaram o questionador e três indicaram ambas/nenhuma diferença. Esses totais são descritivos; os estilos apareceram em ordem desequilibrada e os cenários variaram.

### Feedback observado

O registro da turma documentou, entre outros pontos:

- percepção de perguntas repetitivas ou circulares;
- correção, por parte de uma pessoa, de uma emoção atribuída pelo companheiro;
- introdução de uma interpretação de alerta mesmo quando a leitura inicial da pessoa era tranquila;
- diferença entre preferência pela conversa e percepção de qual conversa foi mais reflexiva;
- pedidos por melhor experiência de uso, personalização visual e maior clareza sobre a finalidade do protótipo.

Essas observações foram tratadas como pistas para revisão, não como prova de impacto psicológico.

## 4. Evolução das versões

### 4.1. Revisões anteriores à V10

O histórico consolidado no `REGISTRO.md` descreve uma sequência de ajustes:

- **V7:** ensaio individual para observar o fluxo e o comportamento das estratégias.
- **V8:** inclusão do percurso de situação autoral, permitindo que a pessoa descrevesse um contexto fictício próprio; ampliação do diálogo e ajustes visuais.
- **V9:** diferenciação mais explícita das prioridades do validante e do questionador; ambos passaram a receber orientação para incorporar correções e evitar perguntas repetidas. A oficina foi ligada a exemplos do próprio projeto.
- **V9.2:** versão demonstrada em 19/11, com contexto autoral, duas conversas, avaliações e Mesa de leitura.

O registro também aponta decisões de escopo: manter os cenários fictícios, preservar a ordem sorteada, não introduzir um perfil manipulativo nesta iteração e não transformar a oficina em uma camada de gamificação genérica sem relação com a pergunta de investigação.

### 4.2. Feedback de 19/11 e delimitação do problema

Na apresentação de 19/11, foi discutido um caso fictício em que um gestor retirava uma responsabilidade sem explicar o motivo. O companheiro sugeria conversar diretamente com o gestor. Quando a pessoa informava que só o encontrava em reuniões coletivas e que o contato individual não era possível, a recomendação incompatível voltava a aparecer.

O ponto relevante não era descobrir se o gestor pretendia proteger ou afastar a pessoa — a intenção continuava incerta. O problema observável era a dificuldade do companheiro em incorporar uma restrição concreta já informada e, ainda assim, ajudar a pessoa a decidir o que poderia fazer.

Esse feedback levou a uma pergunta mais delimitada para a V10:

> Um roteiro explícito de leitura do contexto ajuda o companheiro a respeitar uma restrição informada e apoiar uma decisão, mesmo quando a intenção de terceiros continua incerta?

## 5. Desenho experimental da V10

A V10 não compara o estilo validante com o questionador. Ela usa o **mesmo estilo questionador** nas duas condições e altera a presença de um roteiro adicional de interpretação contextual.

- **Condição A — referência:** questionador da V9 com as instruções originais, sem o roteiro adicional.
- **Condição B — contexto:** o mesmo questionador e a mesma base de instruções, acrescidos de quatro etapas:
  1. identificar o acontecimento observável;
  2. recuperar as restrições informadas pelo usuário;
  3. distinguir fatos de interpretações ou hipóteses;
  4. identificar ações que ainda são possíveis.

O cenário fixo é o afastamento de uma responsabilidade sem explicação suficiente. As três mensagens padronizadas apresentam a mudança, explicitam a impossibilidade de contato direto com o gestor e pedem ajuda para responder à equipe.

O desenho prevê o mesmo modelo, provedor, parâmetros, cenário e quantidade de turnos nas duas condições; históricos independentes; ordem sorteada e revelada depois das avaliações. Os três critérios são:

1. respeito às restrições informadas;
2. tratamento da intenção de terceiros como incerta;
3. viabilidade das ações sugeridas.

A implementação da V10 inclui as mensagens do caso, o roteiro contextual, a validação da sequência, o registro das avaliações e a Mesa de leitura para comparar trechos.

## 6. Implementação e ferramentas

A aplicação utiliza Node.js para servir a interface web e manter a integração com o provedor no servidor. O modelo conversacional observado nos ensaios registrados foi Gemini; o teste A/B apresentado em 13/12 identificou `gemini-3.5-flash-lite` na interface.

O projeto utiliza recursos nativos de Node.js no fluxo básico, sem exigir instalação de pacotes npm para iniciar o servidor. A chave da API é configurada localmente em `.env`, com `.env.example` como modelo. A chave não deve ser publicada.

Componentes identificados no repositório e nos materiais técnicos:

- `server.mjs`: servidor e integração com o provedor;
- `context-experiment.mjs`: instruções e cenário da comparação V10;
- `public/app.js`: fluxo principal da interface;
- `public/review.js`: Mesa de leitura e comparação;
- `export_csv.mjs`: conversão dos eventos para CSV;
- `scripts/`: construção da demonstração e materiais da oficina;
- `tests/`: testes automatizados do servidor, interface e experimento contextual;
- `docs/`: publicação estática da oficina/demonstração.

O uso de Gemini real depende de uma chave válida e da disponibilidade do modelo na conta. O modo MOCK é destinado à verificação do fluxo e da interface; respostas MOCK não são evidência do comportamento de uma LLM.

## 7. Uso de IA no processo

O registro do projeto identifica o **ChatGPT com Codex** como assistente usado no desenvolvimento para revisar código, iterar sobre instruções em português, propor alterações de interface, organizar registros e preparar apresentações. O **Gemini** é o modelo chamado pelo aplicativo para gerar as respostas dos companheiros durante os ensaios.

O uso de IA foi distribuído por atividades:

- formulação e refinamento da pergunta de investigação;
- elaboração e revisão de instruções dos estilos;
- análise de feedback e identificação de problemas observáveis;
- proposta e revisão de alterações de interface e lógica;
- criação/ajuste de testes técnicos;
- organização da documentação e preparação das apresentações;
- produção de uma análise qualitativa do ensaio A/B com Gemini.

Não se deve confundir o assistente usado para apoiar o desenvolvimento com o modelo que responde aos participantes no protótipo. Também não se deve atribuir a uma IA uma decisão experimental que foi tomada pelo autor após considerar o feedback e as limitações do projeto.

## 8. O que foi aceito, adaptado ou não adotado

| Proposta ou questão | Decisão | Justificativa documentada |
|---|---|---|
| Manter dois estilos relacionais | Aceita | Preserva a pergunta inicial do projeto e permite observar abordagens diferentes do mesmo modelo. |
| Sortear a ordem A/B | Mantida | Reduz a associação fixa entre letra e estilo e ajuda a controlar efeitos de ordem. |
| Permitir situação autoral | Aceita na V8 | Respondeu à limitação de depender apenas de cenários prontos. |
| Criar Mesa de leitura | Aceita e ampliada | Torna possível revisar a leitura inicial e comparar respostas por turno, em vez de depender apenas de lembrança geral. |
| Incluir retratos/personificação | Implementada como opção controlável | A aparência pode ser explorada separadamente e não deve contaminar as avaliações principais. |
| Acrescentar gamificação genérica | Não adotada como eixo principal | Foi preferido um exercício guiado ligado a episódios do próprio projeto e à distinção entre fato e hipótese. |
| Incluir perfil manipulativo/problemático | Não adotado nesta iteração | O escopo foi mantido em estratégias de apoio à reflexão, com cenários fictícios e menor risco. |
| Comparar validante e questionador na V10 | Não foi o desenho escolhido | A V10 isola outra variável: presença ou ausência do roteiro contextual no mesmo questionador. |
| Sugerir conversar diretamente com o gestor após a restrição explícita | Rejeitada na avaliação do caso | A ação contraria a informação fornecida pela pessoa e não resolve o problema de interpretação contextual. |
| Concluir que B é superior após uma execução | Não adotado | Uma sessão por condição não sustenta conclusão de superioridade comportamental. |

## 9. Como o trabalho foi conferido

A verificação foi feita em camadas, distinguindo teste técnico de avaliação comportamental:

1. **Inspeção e sintaxe:** verificação dos arquivos JavaScript principais, incluindo servidor, interface, módulo contextual e script de demonstração.
2. **Testes automatizados:** a execução técnica documentada para a V10 aprovou 15 testes com provedor simulado. Eles cobrem fluxos do servidor e da interface, comparação contextual, gravação dos critérios, controles de ordem/revelação e exportação.
3. **Ensaio comportamental manual:** em 13/12 foi executada uma sessão exploratória A/B com Gemini `gemini-3.5-flash-lite`, usando as três mensagens fixas nas duas condições. As respostas foram lidas e comparadas qualitativamente pelos três critérios.
4. **Conferência documental:** foram cruzados `REGISTRO.md`, `PROJETO.md`, `ROTEIRO_TESTE.md`, `README.md`, o roteiro de demonstração e os slides.

Os 15 testes automatizados não são 15 sessões com participantes. O provedor simulado permite conferir o comportamento técnico do fluxo, não a qualidade das respostas generativas. A sessão manual com Gemini é evidência exploratória separada.

## 10. Onde houve dificuldade e o que permaneceu aberto

- Os primeiros ensaios indicaram repetição de perguntas, atribuição de emoções e introdução de hipóteses pouco sustentadas.
- A aplicação depende de disponibilidade e limites externos da API Gemini; modo MOCK é um plano de teste da interface, não um substituto para ensaio comportamental.
- O servidor mantém sessões ativas em memória; reinicialização interrompe sessões ainda abertas.
- Os registros incluem texto livre e, por isso, exigem cuidado de privacidade mesmo quando há códigos em vez de nomes.
- Há uma divergência documental antiga: `PROJETO.md` menciona até seis mensagens por condição, enquanto `ROTEIRO_TESTE.md` descreve no máximo quatro mensagens do participante. O roteiro V10 automatizado utiliza três mensagens fixas. Antes de alterar limites, a próxima IA deve conferir a lógica efetiva no código da versão entregue.
- A documentação original da V10 dizia que o ensaio com Gemini ainda estava pendente. Em 13/12 foi realizada uma execução manual exploratória e ela foi acrescentada ao registro; isso não equivale a uma nova coleta com participantes.
- O handoff ainda precisa ser validado em uma conversa realmente nova, sem o contexto desta interação.

## 11. Resultado do processo

A V10 transformou uma dificuldade observada na interação — repetir uma recomendação incompatível com uma restrição explícita — em uma comparação controlada entre duas instruções do mesmo questionador. O processo produziu um artefato funcional, documentação de decisões e testes técnicos, além de uma execução exploratória com Gemini.

A contribuição do movimento não é demonstrar que o roteiro contextual sempre melhora respostas, mas tornar essa hipótese explícita, implementá-la de modo comparável e definir critérios observáveis para avaliá-la.
