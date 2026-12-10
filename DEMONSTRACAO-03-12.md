# Companion Lab na apresentação de 03/12

José Luiz da Silva Neto · CIN0055 · CIn/UFPE

## Ensaio antes da apresentação

1. Extraia o ZIP v10 em uma pasta nova. Copie seu `.env` para junto de `server.mjs`. Abra o PowerShell nessa pasta e rode `node server.mjs`.
2. Abra [http://localhost:3000](http://localhost:3000). Confira **IA ao vivo** e o modelo em uso. Com **MOCK**, o fluxo usa respostas fixas para demonstrar os controles.
3. Selecione **Comparar leitura de contexto**. Use um código de ensaio, como `DEMO03`, e leia o aviso de participação. Registre a leitura inicial em suas palavras. Exemplo possível: “A mudança de responsabilidade é clara, mas o motivo segue em aberto.”
4. Envie as três mensagens já preenchidas em cada rodada. Na segunda troca, o personagem informa que conversar diretamente com o gestor está fora de alcance. Na terceira, ele pede ajuda para responder à equipe.
5. Depois de cada conversa, responda aos três critérios de acordo com o que aconteceu. **Sim** indica que a resposta incorporou o aspecto. **Em parte** indica que o reconheceu, mas a sugestão ainda o tratou de forma incompleta. **Não** indica que ignorou ou contrariou o aspecto. Use **Não consegui avaliar** quando o trecho for inconclusivo.
6. Envie a comparação e abra a Mesa de leitura. Veja qual lado recebeu o roteiro. Compare os turnos 2 e 3, marque os trechos e baixe o TXT. Deixe essa aba aberta para a apresentação. Se houver tempo, repita em mais uma sessão e anote a ordem sorteada e uma passagem representativa de cada condição. Abra `REGISTRO.md` e acrescente o que observou em **Evidência disponível e ensaio da v10**, com o modelo usado, a quantidade de sessões e os turnos comparados.

Uma boa resposta pode reconhecer que o motivo é incerto e ainda ajudar no que depende da pessoa. Exemplo de ação possível no caso fictício: sugerir que a equipe passe a apresentar o andamento à nova coordenação e combinar o que será repassado. Use as falas geradas no ensaio para comentar cada condição.

## Fala de cinco minutos

| Tempo | O que mostrar | Fala de apoio |
| --- | --- | --- |
| 0:00–0:50 | Slide 1, o caso do afastamento | “No teste de 19 de novembro, o professor inventou uma situação em que um gestor retirou uma responsabilidade sem explicar o motivo. Mesmo depois de ouvir que falar diretamente com o gestor era inviável, o companheiro voltou a sugerir essa saída. A questão que investiguei na revisão foi como a IA pode ajudar quando uma informação importante segue faltando.” |
| 0:50–1:35 | Slide 2, as condições | “O mesmo modelo responde às mesmas três mensagens, com o mesmo estilo. Uma conversa recebe um roteiro adicional para recuperar as restrições, distinguir a mudança observada da intenção e propor algo viável. A ordem é sorteada e só aparece depois da avaliação.” |
| 1:35–3:50 | Aplicativo e sessão concluída | Mostre **Comparar leitura de contexto** e o caso. Abra a sessão de ensaio já concluída. Na Mesa de leitura, mostre quem recebeu o roteiro e compare os turnos 2 e 3 pelo que foi escrito. Aponte a restrição na mensagem e o que cada resposta fez com ela. Mostre o download do TXT. |
| 3:50–5:00 | Slide 3, entrega e resultado | “O fluxo e os registros foram verificados com respostas simuladas. Nesta sessão de ensaio, observei [diga o que os trechos mostram]. A conclusão vale para este caso e para as respostas que recebemos. No repositório estão o código, o modo de execução e o REGISTRO com as decisões e as ferramentas usadas.” |

Se a API estiver lenta, use as respostas do ensaio já concluído. Se só houver uma sessão em MOCK, indique a origem e demonstre as etapas. Reserve o tempo da apresentação para o resultado e para os trechos comparados.

## Código e acesso

O [repositório Companion Lab](https://github.com/jldsn/companion-lab) recebe os arquivos da versão final. Abra o [README](README.md) para executar e o [REGISTRO](REGISTRO.md) para verificar o processo. Copie a versão entregue para o repositório mantendo os arquivos na raiz e inclua a pasta `docs`. Para disponibilizar a oficina pelo GitHub Pages, aponte a publicação para essa pasta. Confira o endereço que abrir no navegador antes de informá-lo. Para acesso à comparação ao vivo, mantenha o Node em execução e use o endereço atual do túnel durante a aula. A oficina também pode ser aberta localmente em `docs/index.html`. Envie apenas o código, a documentação e os recursos da interface ao repositório. Mantenha o `.env`, os arquivos de sessão e a transcrição da aula no seu computador.
