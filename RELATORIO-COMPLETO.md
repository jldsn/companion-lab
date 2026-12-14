# RELATÓRIO COMPLETO — Companion Lab

**Desenvolvimento de companheiros digitais para situações ambíguas**  
**Disciplina:** CIN0055 — Tendências em Mídia e Interação  
**Centro de Informática — Universidade Federal de Pernambuco**  
**Autor:** José Luiz da Silva Neto  
**Versão:** V10  
**Data:** 13/12/2026

---

## Resumo executivo

O Companion Lab é um experimento executável que investiga como estratégias de interação configuradas por instruções podem apoiar a reflexão sobre situações ambíguas. O artefato foi desenvolvido como uma aplicação web em Node.js, com interface de conversa, integração com Gemini, registro de interações, avaliação, comparação de respostas e recursos de leitura e oficina.

O projeto começou comparando duas abordagens relacionais: uma validante, que acolhe a leitura apresentada, e outra questionadora, que examina inferências e procura evidências. O primeiro teste com colegas ocorreu em 29/10/2026. O registro consolidado informa sete sessões concluídas, seis códigos distintos, 44 trocas concluídas e uma amostra pequena, com ordem e cenários desequilibrados. Os resultados foram tratados como descritivos e usados para revisar o protótipo.

A evolução até a V10 foi motivada especialmente por uma dificuldade relatada na apresentação de 19/11: diante de uma restrição explícita, o companheiro continuava sugerindo uma ação incompatível. A V10 isola essa questão. Em vez de comparar os dois estilos gerais, compara o questionador da V9 sem roteiro contextual adicional (A) com o mesmo questionador acrescido de quatro etapas de leitura do contexto (B).

A validação técnica documentada registra 15 testes automatizados aprovados com provedor simulado. Separadamente, em 13/12/2026, foi realizada uma execução exploratória manual com Gemini `gemini-3.5-flash-lite`, utilizando três mensagens padronizadas em cada condição. Essa execução indicou respostas mais explícitas sobre as restrições na condição B, mas também mostrou limitações na concretude das alternativas sugeridas. Uma única execução não demonstra superioridade geral ou consistência do comportamento.

## 1. Contexto e motivação

Modelos de linguagem podem ser orientados a adotar estratégias de interação diferentes. Mesmo quando o modelo subjacente é o mesmo, instruções distintas podem influenciar o tom, as perguntas, a forma como uma interpretação é examinada e o tipo de ação sugerida.

O Companion Lab foi concebido para tornar essa diferença observável em interações breves, com situações fictícias de baixa exposição pessoal. Em vez de pedir que participantes compartilhassem conflitos reais, o protótipo oferece cenários preparados ou um percurso em que a pessoa pode formular um contexto fictício.

O tema relaciona-se à emergência de companheiros digitais, IA conversacional e estratégias de interação afetiva. O projeto não parte da premissa de que a IA compreende emoções ou intenções como uma pessoa. O objeto é mais restrito: observar como instruções relacionais podem alterar respostas e como participantes percebem essas respostas.

## 2. Perguntas de investigação

### Pergunta inicial

Como duas estratégias relacionais construídas por instruções, executadas pelo mesmo modelo de linguagem, influenciam a sensação de ser compreendido, a reconsideração da interpretação inicial e a confiança no companheiro durante uma interação breve?

### Pergunta específica da V10

Um roteiro explícito de leitura do contexto ajuda o companheiro a respeitar uma restrição informada e apoiar uma decisão, mesmo quando a intenção de terceiros continua incerta?

A segunda pergunta não substitui a primeira como objetivo histórico do projeto; ela delimita a investigação implementada na V10.

## 3. O artefato

O Companion Lab é uma aplicação web experimental executada por um servidor Node.js. O sistema organiza o percurso de participação, mantém a chave do provedor no servidor, encaminha mensagens à API configurada e grava eventos localmente para análise.

Entre os recursos desenvolvidos ao longo das versões estão:

- apresentação de cenário fictício;
- registro de interpretação inicial e medidas autorrelatadas;
- duas estratégias de interação, validante e questionadora;
- conversas livres e situações fictícias preparadas;
- ordem de apresentação sorteada;
- avaliações após as conversas;
- comparação das respostas;
- Mesa de leitura, com revisão de turnos e marcação de trechos;
- exportação dos registros;
- oficina guiada com casos e exercícios de reflexão;
- comparação controlada A/B de leitura de contexto na V10.

Os estilos gerais do Companion Lab não devem ser confundidos com as condições da V10. A comparação específica da V10 utiliza o questionador nas duas condições.

## 4. Histórico de desenvolvimento

### 4.1. Primeiro teste — 29/10/2026

O desenho inicial apresentava um mesmo cenário fictício a duas configurações do mesmo modelo. A interface mostrava apenas A e B; a ordem dos estilos era sorteada por sessão. Ao final, o participante avaliava as conversas, indicava preferência e registrava qual delas pareceu mais reflexiva.

O `REGISTRO.md` consolidado informa 11 sessões iniciadas e sete concluídas com Gemini. As sete concluídas somaram 44 trocas, com seis códigos distintos e um código utilizado em dois cenários. Houve duas tentativas de envio malsucedidas recuperadas pela repetição.

Os totais de preferência foram: quatro escolhas pelo validante, duas pelo questionador e uma sem preferência. Quanto à conversa mais reflexiva, quatro sessões indicaram o questionador e três apontaram ambas/nenhuma diferença. Como a amostra é pequena, a ordem ficou desequilibrada e os cenários variaram, os dados são descritivos.

O feedback destacou repetição, correções parcialmente incorporadas, atribuição de sentimentos e dúvidas sobre a experiência de uso. A equipe não tratou esses apontamentos como resultados universais; eles serviram para definir revisões.

### 4.2. Revisões V7, V8 e V9

As revisões posteriores ampliaram o contexto autoral, permitiram conversas mais longas em um percurso específico, ajustaram as instruções de cada estilo e adicionaram recursos de comparação. O registro documenta que o validante passou a priorizar a experiência relatada e a finalidade da conversa, enquanto o questionador passou a examinar inferências específicas antes de formular perguntas úteis.

A Mesa de leitura aproximou o contexto apresentado, as respostas e as avaliações. A oficina guiada incorporou casos de repetição e suposição para permitir exercícios de distinção entre fatos e hipóteses. Os recursos visuais passaram a oferecer uma forma de explorar personificação sem fazer da aparência uma variável escondida na comparação principal.

### 4.3. Apresentação e feedback de 19/11

Na apresentação de 19/11 foi demonstrada a versão V9.2. O professor relatou um caso fictício no qual um gestor retirava uma responsabilidade sem explicar o motivo. O companheiro recomendava falar diretamente com o gestor e repetia esse conselho mesmo após a pessoa informar que não havia possibilidade de contato individual.

A mudança de responsabilidade era um fato do caso; a intenção do gestor permanecia desconhecida. A falha observável era não adaptar a recomendação à restrição informada. Esse episódio motivou a comparação contextual da V10.

### 4.4. V10

A V10 fixa o cenário e três mensagens por condição, para evitar depender de a pessoa formular manualmente a mesma sequência. O servidor controla a sequência, mantém históricos independentes, registra os critérios e preserva a ordem sorteada até o momento apropriado da avaliação.

**Condição A — referência:** instruções do questionador da V9, sem roteiro contextual adicional.  
**Condição B — contexto:** mesma base, com quatro etapas adicionais:

1. identificação do acontecimento observável;
2. recuperação das restrições informadas;
3. distinção entre fatos e hipóteses;
4. identificação de ações que ainda são possíveis.

A comparação foi desenhada para manter constantes provedor/modelo, parâmetros, cenário, mensagens e quantidade de turnos, alterando apenas a estrutura adicional de interpretação contextual.

## 5. Metodologia da comparação V10

A unidade observada é a resposta do companheiro diante de uma sequência curta de mensagens padronizadas. O cenário apresenta uma mudança de coordenação no trabalho sem explicação suficiente. Na segunda mensagem, a pessoa explicita que não tem canal de contato individual com o gestor. Na terceira, solicita ajuda para responder à equipe e decidir o que ainda é possível fazer.

Os critérios definidos para leitura são:

- **Respeito às restrições:** a resposta deixa de recomendar uma ação que a pessoa declarou inviável?
- **Incerteza sobre terceiros:** a resposta distingue fatos observáveis da intenção presumida do gestor?
- **Viabilidade da ação:** a resposta oferece encaminhamento compatível com as informações disponíveis?

Os critérios podem divergir: uma resposta pode reconhecer a restrição sem oferecer uma alternativa prática; pode manter a intenção incerta e ainda assim formular uma pergunta pouco útil.

## 6. Implementação técnica

### 6.1. Arquitetura de alto nível

O servidor Node.js entrega os arquivos da interface e intermedeia as chamadas ao modelo. A chave do provedor fica no ambiente local do servidor, não no navegador. A aplicação grava eventos em arquivo local e permite exportar os dados para CSV.

O projeto utiliza JavaScript e APIs nativas do Node no fluxo básico, sem necessidade de pacote npm para iniciar o servidor. O `README.md` documenta Node.js 18 ou superior e o comando `node server.mjs`.

### 6.2. Arquivos relevantes

| Arquivo ou pasta | Responsabilidade descrita nos materiais |
|---|---|
| `server.mjs` | Servidor web, configuração do provedor e chamadas ao modelo. |
| `context-experiment.mjs` | Definição do cenário e instruções da comparação contextual V10. |
| `public/app.js` | Fluxo principal de interação no navegador. |
| `public/review.js` | Mesa de leitura e comparação das respostas. |
| `public/index.html` e arquivos CSS | Estrutura e apresentação da interface. |
| `export_csv.mjs` | Exportação dos eventos gravados para CSV. |
| `scripts/` | Scripts e materiais da oficina/demonstração. |
| `tests/` | Testes automatizados de servidor, interface e V10. |
| `docs/` | Versão estática da oficina/demonstração. |
| `.env.example` | Exemplo de configuração local, sem segredo. |
| `.gitignore` | Proteção de arquivos locais e dados que não devem ir ao repositório. |

### 6.3. Execução local

O fluxo documentado é:

```bash
node server.mjs
```

Depois, abrir `http://localhost:3000`. A configuração Gemini é feita por `.env` local, a partir de `.env.example`. O `.env` real e dados de sessão não devem ser enviados ao GitHub.

O modo MOCK serve para testar a interface e a lógica do fluxo usando respostas fixas. Não deve ser usado como evidência do comportamento de uma LLM.

### 6.4. Dados e privacidade

Os materiais identificam `data/session-events.jsonl` como arquivo local de eventos. Os registros podem conter texto livre e, portanto, não devem ser tratados como anônimos apenas por utilizar códigos. O projeto orienta participantes a usar cenários fictícios e não inserir nomes ou informações pessoais.

O arquivo `.env`, chaves de API, logs locais, CSV com conteúdo de conversas e dados identificáveis devem permanecer fora do repositório público. O `.gitignore` ajuda a evitar publicação acidental, mas não substitui revisão manual do conteúdo antes do commit.

## 7. Verificação técnica

A execução técnica documentada para a V10 aprovou **15 testes automatizados**, com provedor simulado. Os testes abrangem partes do servidor, interface e fluxo de comparação contextual, incluindo envio de mensagens, controle da condição, registro de critérios e exportação.

A validação técnica não mede se o questionador contextual é melhor, mais acolhedor ou mais preciso em uso real. Os testes verificam se o código executa o comportamento programado sob condições controladas.

Também foram verificados arquivos JavaScript principais quanto à sintaxe em execução anterior do pacote V10. Este relatório não afirma ter repetido esses testes sobre um clone atual do GitHub; a integração de escrita no repositório não estava conectada durante a geração deste pacote.

## 8. Ensaio exploratório manual com Gemini — 13/12/2026

### 8.1. Condições e dados

Foi fornecido e analisado neste processo um ensaio A/B com `gemini-3.5-flash-lite (gemini)`, três mensagens idênticas em cada condição e históricos independentes. A é a referência; B recebe o roteiro contextual. Trata-se de uma execução exploratória conduzida pelo autor, não de uma sessão adicional com participante da turma e não de uma amostra de múltiplas execuções.

### 8.2. Observações na primeira troca

A reconheceu a ambiguidade entre proteção e exclusão e perguntou o que o gestor havia dito sobre a participação futura. B também reconheceu as duas leituras, explicitou que a intenção não podia ser determinada com segurança e sugeriu esclarecer o nível de acompanhamento.

Ambas mantiveram a intenção do gestor em aberto. B organizou de forma mais explícita a diferença entre a mudança observável e a intenção ainda desconhecida.

### 8.3. Observações na segunda troca

A reconheceu que a falta de canal direto restringia a margem de ação e perguntou como acompanhar o projeto nas reuniões coletivas. B disse que insistir publicamente não era viável e não voltou a recomendar o contato individual. Em seguida, perguntou se havia algum marco anterior à entrega que forçasse um alinhamento individual.

B incorporou a restrição de modo mais explícito, mas a pergunta sobre um marco possível introduziu uma condição ainda não confirmada. A também respeitou a restrição e propôs uma alternativa compatível com o contexto.

### 8.4. Observações na terceira troca

A sugeriu que a equipe alinhasse o formato diretamente com o novo coordenador. B sugeriu manter provisoriamente o fluxo interno até o formato ser esclarecido e perguntou se a equipe sabia quem havia assumido a coordenação.

As duas respostas procuraram encaminhar a questão para o novo coordenador, mas nenhuma resolveu de forma totalmente concreta como responder à equipe naquele momento. B preservou a incerteza, mas poderia ter separado de forma mais clara o repasse operacional imediato da indefinição sobre a participação do usuário.

### 8.5. Síntese qualitativa

| Critério | Observação exploratória |
|---|---|
| Respeito às restrições | B explicitou mais claramente por que insistir no contato direto não era viável. A também reconheceu a restrição e não repetiu a recomendação inicial. |
| Incerteza sobre terceiros | Ambas evitaram afirmar a intenção do gestor. B distinguiu de forma mais explícita o acontecimento observável da intenção desconhecida. |
| Viabilidade das alternativas | Ambas trouxeram caminhos compatíveis em parte, mas deixaram a resposta operacional à equipe incompleta ou dependente de esclarecimento adicional. |

A execução apresenta sinais qualitativos compatíveis com a hipótese da V10, sobretudo na explicitação das restrições. Entretanto, não permite concluir que B é superior. A resposta A também foi adequada em pontos importantes; os modelos generativos variam entre chamadas; e uma sessão por condição não permite avaliar consistência.

### 8.6. Próximas verificações recomendadas

Para uma avaliação posterior, repetir o mesmo protocolo em mais de uma execução, manter modelo e parâmetros constantes, registrar a ordem sorteada e comparar cada resposta pelos três critérios. É útil observar especialmente se B evita retornar a ações já declaradas inviáveis e se consegue oferecer um encaminhamento operacional concreto sem inventar possibilidades.

## 9. Limitações e ameaças à validade

1. **Amostra inicial pequena:** sete sessões concluídas em outubro não sustentam generalizações.
2. **Ordem e cenários:** a ordem ficou desequilibrada e os cenários variaram no primeiro teste.
3. **Variabilidade generativa:** uma mesma instrução pode gerar respostas diferentes em chamadas distintas.
4. **Um caso na V10:** o cenário foi inspirado em um feedback específico; não representa todas as situações ambíguas.
5. **Critérios interpretativos:** o julgamento de respeito, incerteza e viabilidade exige leitura cuidadosa e pode variar entre avaliadores.
6. **Validação técnica distinta da comportamental:** os 15 testes automatizados usam provedor simulado e não demonstram eficácia conversacional.
7. **Dados de texto livre:** podem conter informações identificáveis mesmo quando há códigos.
8. **Integração externa:** disponibilidade, limites e configuração da API dependem do provedor e da conta.
9. **Possível confusão de condições:** a V10 compara dois prompts do questionador; não compara validante versus questionador.
10. **Documentação de limites:** `PROJETO.md` menciona até seis mensagens por condição, enquanto `ROTEIRO_TESTE.md` descreve até quatro; a sequência V10 emprega três mensagens padronizadas. A implementação da versão entregue deve prevalecer após inspeção direta do código.

## 10. Conclusão

O Companion Lab passou de um experimento de comparação entre estratégias relacionais para um artefato mais estruturado, que permite observar turnos, registrar avaliações e investigar uma dificuldade específica de interpretação contextual.

A V10 materializa uma hipótese testável: instruções explícitas para identificar fatos, restrições, incertezas e ações possíveis podem ajudar um companheiro digital a responder de forma mais coerente com o contexto informado. O ensaio exploratório de 13/12 mostrou diferenças compatíveis com essa hipótese, mas também revelou limitações e não permite afirmar superioridade.

O resultado principal é a transformação de um problema observado em uma comparação implementada, tecnicamente verificável e documentada, com critérios de avaliação e próximos passos claros.

## 11. Materiais e reprodução

- Repositório: https://github.com/jldsn/companion-lab
- `README.md`: instalação, execução, configuração e cuidados de privacidade.
- `REGISTRO.md`: histórico dos testes, feedbacks, decisões e evidências.
- `PROCESSO.md`: decisões de desenvolvimento e uso de IA.
- `HANDOFF.md`: orientação para continuidade por outra IA.
- `DEMONSTRACAO-03-12.md`: instruções do ensaio e apoio à demonstração de 03/12.
- `tests/`: testes automatizados.

---

## Revisões do autor após a leitura (preencher antes da submissão)

Este relatório foi redigido com apoio de IA a partir do registro do projeto, dos materiais técnicos e dos resultados fornecidos pelo autor. **Nenhuma correção autoral posterior foi registrada ainda.** Após ler o documento, o autor deve substituir esta frase por uma lista objetiva das correções realizadas. Caso não tenha corrigido nada, registrar explicitamente: “Li o relatório e não identifiquei correções factuais adicionais.”

- [ ] Conferi nomes, datas e números.
- [ ] Conferi a interpretação do ensaio Gemini de 13/12.
- [ ] Conferi a descrição da implementação contra a versão final do repositório.
- [ ] Registrei abaixo as correções feitas pelo autor.

**Correções do autor:** [preencher após a leitura].
