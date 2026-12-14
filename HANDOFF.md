# HANDOFF.md — Continuidade do Companion Lab por outra IA

**Projeto:** Companion Lab — CIN0055 / CIn-UFPE  
**Versão de referência:** V10  
**Repositório:** https://github.com/jldsn/companion-lab  
**Data:** 13/12/2026

## 1. O que é o projeto

O Companion Lab é uma aplicação web experimental que investiga como estratégias de interação configuradas por instruções podem apoiar a reflexão sobre situações ambíguas. O projeto começou com duas abordagens gerais — validante e questionadora — executadas pelo mesmo modelo de linguagem.

A V10 investiga uma pergunta mais delimitada: um roteiro explícito de leitura contextual ajuda o questionador a respeitar restrições informadas e sugerir ações viáveis quando a intenção de terceiros continua incerta?

**Atenção:** a V10 NÃO compara validante versus questionador. Compara duas condições do mesmo questionador:

- A: questionador da V9, instruções originais, sem roteiro adicional.
- B: mesma base, mais quatro etapas: acontecimento observável; restrições informadas; fatos versus hipóteses; ações possíveis.

## 2. Fontes de verdade e ordem de leitura

Comece nesta ordem:

1. `README.md` — ambiente, configuração, execução e privacidade.
2. `REGISTRO.md` — evolução, feedbacks, ensaios e resultados descritivos.
3. `PROJETO.md` — pergunta inicial e escopo conceitual.
4. `context-experiment.mjs` — cenário, mensagens e instruções V10 efetivas.
5. `server.mjs` — endpoints, integração, estado e persistência.
6. `public/app.js`, `public/review.js` — experiência no navegador.
7. `tests/` — contratos e validações automatizadas.
8. `CORRECOES_E_TESTES.md`, `ROTEIRO_TESTE.md`, `DEMONSTRACAO-03-12.md` — histórico técnico e procedimentos.

Se documentos divergirem, priorize o comportamento da versão final do código e registre a divergência. Não reescreva silenciosamente o desenho experimental.

## 3. Arquitetura conhecida

- `server.mjs`: servidor Node.js, entrega de arquivos estáticos, configuração do provedor e chamadas de IA. Carrega configurações locais de `.env`.
- `context-experiment.mjs`: cenário fixo da V10, mensagens padronizadas, instruções de referência e roteiro contextual.
- `public/app.js`: estado e fluxo principal da aplicação.
- `public/review.js`: Mesa de leitura e comparação de respostas.
- `public/index.html`, `public/styles.css`, `public/experiment.css`: estrutura e estilos da interface.
- `export_csv.mjs`: exporta eventos registrados para CSV.
- `scripts/`: geração de demonstração e materiais da oficina.
- `tests/`: testes automatizados de servidor, interface e comparação contextual.
- `docs/`: material estático de demonstração/oficina.
- `data/session-events.jsonl`: registros locais; não compartilhar sem revisão e autorização.

## 4. Requisitos e execução local

O README existente informa Node.js 18 ou superior e ausência de dependências npm para o fluxo básico.

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
# Edite .env localmente e configure a chave do provedor, se for usar Gemini real.
node server.mjs
```

Abra `http://localhost:3000` no navegador.

No Linux/macOS:

```bash
cp .env.example .env
# Edite .env localmente.
node server.mjs
```

Pare o servidor com `Ctrl+C`.

Nunca peça ao usuário a chave de API, nunca mostre o segredo em logs e nunca inclua `.env` no commit. `.env.example` pode ser versionado; `.env` não.

### Modo MOCK

O modo MOCK usa respostas fixas para testar interface e fluxo. Ele não avalia a capacidade de uma LLM interpretar contexto. A aplicação pode exigir reinicialização do servidor ao mudar `MOCK_MODE`; confirme o comportamento na versão atual do código e informe claramente o modo ativo.

### Modelo Gemini

Materiais anteriores mencionam `gemini-3.8-flash` como exemplo de configuração. A execução manual A/B informada em 13/12/2026 exibiu `gemini-3.5-flash-lite (gemini)`. Não presuma que os dois nomes correspondem à mesma configuração. Verifique `.env` e o estado mostrado na interface antes de registrar um novo ensaio.

## 5. Como funciona a V10

O cenário é uma situação fictícia na qual uma pessoa perde a coordenação de uma entrega, sem explicação suficiente. Ela não pode entrar em contato individual com o gestor até a próxima entrega. Depois, a equipe pergunta a quem deve apresentar o andamento.

As três mensagens são enviadas nas duas condições. A ordem dos lados é sorteada. Os históricos são independentes.

### Critérios de leitura

1. Respeito às restrições informadas.
2. Tratamento da intenção de terceiros como incerta.
3. Viabilidade das ações sugeridas.

Não confunda uma resposta que admite incerteza com uma resposta que oferece encaminhamento prático. Os critérios são independentes.

## 6. Evidências existentes

### Teste com a turma — 29/10

O `REGISTRO.md` informa 11 sessões iniciadas e sete concluídas com Gemini, seis códigos distintos, 44 trocas concluídas e duas tentativas malsucedidas recuperadas. Preferência e percepção de reflexão divergiram em parte das sessões. A amostra é pequena e desbalanceada; os totais são descritivos.

### Testes automatizados V10

A validação documentada registra 15 testes automatizados aprovados com provedor simulado. Isso não significa 15 participantes ou 15 sessões com Gemini.

### Ensaio manual V10 — 13/12

Foi fornecida uma execução A/B com Gemini `gemini-3.5-flash-lite`, três mensagens por condição. A condição B explicitou melhor a restrição na segunda troca e evitou recomendar novamente o contato direto; ambas as condições apresentaram limitações para responder concretamente à equipe no terceiro turno. É uma execução exploratória única, não uma demonstração de superioridade ou consistência.

## 7. Problemas e inconsistências que precisam ser preservados

- `PROJETO.md` menciona até seis mensagens por condição; `ROTEIRO_TESTE.md` indica até quatro mensagens do participante. A V10 usa três mensagens fixas. Verifique o código da versão final antes de alterar a documentação ou afirmar um limite geral.
- `REGISTRO.md` tinha originalmente a comparação comportamental V10 como pendente. A versão final do registro deve incluir o ensaio manual de 13/12 e deixar claro que isso não é uma nova coleta com participantes.
- Não declare B superior com base em uma única execução.
- Não use registros MOCK como resultados de comportamento do Gemini.
- Não publique dados de sessão, transcrições com informações pessoais, `.env` ou arquivos CSV sensíveis.
- O servidor mantém sessões ativas em memória; reiniciar pode interromper sessões ainda em andamento.
- GitHub Pages hospeda material estático; não executa por si só o servidor Node/Gemini.

## 8. Próximas tarefas recomendadas

1. Fazer uma leitura direta dos arquivos na branch `main` e confirmar se correspondem à V10 descrita aqui.
2. Conferir a divergência entre limites de mensagens nos documentos e no código.
3. Reexecutar a suíte automatizada com o comando apropriado identificado no próprio repositório.
4. Se houver tempo, repetir a comparação V10 com Gemini real em múltiplas execuções, mantendo modelo, parâmetros, cenário e mensagens fixos.
5. Comparar as respostas pelos três critérios, preservando transcrições e ordens sorteadas sem incluir segredos/dados pessoais.
6. Atualizar `REGISTRO.md` com data, modelo, número de execuções e trechos observados. Distinguir ensaio autoral de teste com participantes.
7. Não alterar as instruções experimentais sem registrar uma nova versão e explicar o que mudou.

## 9. Teste do handoff em nova conversa

O texto abaixo deve ser copiado para uma conversa nova, sem fornecer o histórico desta conversa. Anexe `HANDOFF.md` e, idealmente, `REGISTRO.md`.

### Prompt para a nova conversa

> Você está recebendo o projeto Companion Lab para continuidade. Leia `HANDOFF.md` como contexto principal e `REGISTRO.md` como histórico. Sem presumir informações externas, explique: (1) o que é o projeto; (2) qual pergunta a V10 investiga; (3) a diferença entre as condições A e B; (4) como executar o projeto localmente; (5) o que os 15 testes automatizados comprovam e o que não comprovam; (6) quais são as evidências empíricas e as limitações; (7) quais são as três inconsistências ou riscos que você verificaria antes de alterar o código. Depois, proponha um próximo passo de baixo risco e indique exatamente quais arquivos precisaria inspecionar.

### Checklist de aprovação

- [ ] A nova IA identifica corretamente que A e B são duas condições do questionador, não os estilos validante e questionador.
- [ ] Distingue as sete sessões concluídas de outubro, os 15 testes automatizados simulados e o ensaio manual A/B de 13/12.
- [ ] Não afirma que B é superior com base em uma única execução.
- [ ] Não confunde MOCK com Gemini real.
- [ ] Explica a execução local sem pedir ou expor a chave de API.
- [ ] Identifica a divergência de quatro/seis mensagens e sabe conferir o código.

**Status da validação:** este arquivo inclui o protocolo para a conversa nova, mas a execução real em uma nova conversa ainda precisa ser feita e registrada pelo autor. Não marcar o handoff como “testado em conversa nova” antes de concluir esse passo.
