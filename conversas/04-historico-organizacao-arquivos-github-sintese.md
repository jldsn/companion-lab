# Histórico de organização da entrega no GitHub — síntese das conversas

**Projeto:** Companion Lab · CIN0055 — Tendências em Mídia e Interação · CIn/UFPE  
**Conversas de referência:** série “Organizar arquivos do GitHub” (chats 0, 1, 2 e 3, conforme títulos usados pelo autor).  
**Natureza deste arquivo:** síntese reconstruída a partir do histórico disponível nesta conta, dos resumos das conversas anteriores e dos arquivos de entrega. Não é uma exportação literal das conversas.

## 1. Requisitos da entrega

Nas conversas, o autor recuperou e organizou as instruções do professor para que a entrega final fosse feita **no mesmo repositório do experimento**, preservando o código e o histórico de commits. Os materiais solicitados foram organizados em grupos:

1. código-fonte e versão final do experimento, com histórico de commits;
2. `REGISTRO.md` — o documento solicitado era o registro, não apenas um README;
3. `PROCESSO.md`, descrevendo passo a passo o uso de IA, o que foi aceito ou rejeitado e como as mudanças foram verificadas;
4. pasta `conversas/`, com links ou exportações de conversas relevantes com IA;
5. `RELATORIO-COMPLETO.md`, com o relatório produzido com IA e as correções do autor;
6. `HANDOFF.md`, com contexto suficiente para outra IA continuar o trabalho;
7. pasta `apresentacao/`, com os materiais das apresentações/demonstrações requeridas;
8. pasta `divulgacao/`, com texto público, uma capa e pelo menos dez imagens ilustrativas.

O prazo informado nas conversas foi 13/12/2026 às 23h59. A orientação central foi não criar outro repositório nem substituir a aplicação final por um pacote apenas documental.

## 2. Preparação do pacote complementar

Foi montado o arquivo `companion-lab-entrega-final.zip` com documentos e materiais complementares para integrar ao repositório já existente. O ZIP não substitui o código-fonte nem o histórico do Git.

O pacote preparou, entre outros:

- documentação `PROCESSO.md`, `REGISTRO.md`, `RELATORIO-COMPLETO.md` e `HANDOFF.md`;
- seleção curada da conversa principal de desenvolvimento;
- transcrição do ensaio A/B com Gemini V10;
- PDF da apresentação final de 10/12;
- roteiro da demonstração de 03/12 e uma apresentação histórica de 29/10;
- texto público, prompt de geração visual e modelo de legendas/textos alternativos.

Na primeira versão do pacote, a divulgação visual ainda não estava incluída. O autor posteriormente informou que gerou as imagens no Gemini e organizou uma pasta com imagens e legendas. A conferência física desses arquivos deve ser feita no próprio repositório; esta síntese não afirma ter validado cada imagem.

## 3. Organização pelo navegador do GitHub

O autor escolheu fazer os envios pelo navegador, sem terminal. O procedimento foi dividido para evitar sobrescrever o código existente:

- primeiro, foram enviados `PROCESSO.md`, `RELATORIO-COMPLETO.md` e `HANDOFF.md` para a raiz;
- depois, foram enviados `REGISTRO.md` atualizado e pastas de conversas, apresentação e divulgação;
- a orientação foi manter os arquivos originais do aplicativo, como `README.md`, `PROJETO.md`, `ROTEIRO_TESTE.md`, `DEMONSTRACAO-03-12.md`, código e pastas técnicas, sem substituição indiscriminada.

O repositório de referência é `https://github.com/jldsn/companion-lab`, na branch `main`.

## 4. Decisões e correções identificadas durante a auditoria

As conversas de organização também produziram ajustes na lista de pendências:

- `REGISTRO.md` já existia na raiz e deveria ser atualizado, não duplicado com outro nome;
- o PDF final de 10/12 já havia sido enviado pelo autor em conversa anterior e foi incorporado ao pacote;
- `DEMONSTRACAO-03-12.md` é um roteiro textual; o PPTX identificado como material de 29/10 não deve ser apresentado como slides de 03/12;
- a divergência entre 6, 4 e 3 mensagens foi contextualizada: seis era uma inconsistência antiga no documento; quatro descreve o fluxo geral; três mensagens fixas pertencem à comparação V10;
- o teste independente do `HANDOFF.md` em uma conversa nova foi considerado dispensável pelo autor. Portanto, o documento pode ser mantido, mas não se deve afirmar que o teste foi executado;
- os arquivos auxiliares `README-ENTREGA.md` e `PENDENCIAS-E-PASSOS.md` e READMEs internos desatualizados não devem ser copiados automaticamente para o repositório final.

## 5. Conversas com IA: o que foi preservado

A auditoria observou que a pasta `conversas/` tinha inicialmente apenas o arquivo `ensaio-gemini-v10.md`. O autor informou que também havia usado outro ChatGPT em uma etapa anterior e forneceu uma exportação; essa fonte agora foi curada em `01-conversa-gpt-meio-semestre-curada.md`. A conversa principal do ChatGPT usado na etapa posterior está em `02-conversa-principal-curada.md`.

As conversas “Organizar arquivos do GitHub” são documentadas aqui como síntese, porque não foi fornecida uma exportação integral separada dessas conversas. Este arquivo não deve ser apresentado como transcrição literal.

A conversa Gemini do início da cadeira, mencionada pelo autor, ainda não foi recebida como exportação independente. O conteúdo do Gemini citado dentro da conversa de ChatGPT de 28/10 é uma citação indireta, insuficiente para representar toda essa conversa inicial.

## 6. Cuidados de publicação

Antes de qualquer commit final, a orientação foi conferir que não fossem publicados:

- `.env`, chaves de API ou tokens;
- arquivos locais em `data/`, JSONL de sessões e CSVs com texto livre de participantes;
- conversas brutas com conteúdo pessoal não necessário à avaliação;
- cópias antigas ou READMEs que contradigam a versão final.

O histórico de organização registra as decisões e o processo administrativo. A confirmação de que o último commit contém todos os arquivos exige uma conferência do estado atual do repositório após o upload.
