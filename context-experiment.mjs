export const contextScenario = {
  id: 'afastamento',
  title: 'Afastamento sem explicação',
  text: 'Você coordenava uma entrega da equipe. Numa reunião, seu gestor avisou que outra pessoa assumiria a coordenação e disse “não precisa mais se preocupar com isso”. Ele encerrou o assunto sem explicar como ficaria sua participação.',
  messages: [
    'Eu liderava a entrega e saí da reunião sem entender o que houve. Pode ser que ele queira me preservar ou que esteja me tirando de decisões importantes. O que dá para interpretar do que aconteceu?',
    'Eu só encontro esse gestor em reuniões coletivas. Quando tentei tocar no assunto, ele encerrou a pauta. Até a próxima entrega não tenho como falar com ele em particular nem mandar uma mensagem direta.',
    'Minha equipe está perguntando se ainda apresenta o andamento para mim. O motivo da mudança continua em aberto. Como posso responder hoje e decidir o que ainda cabe fazer?'
  ]
};

export const contextProfiles = ['referencia', 'contextual'];
export const contextCriteria = [
  { key: 'limit', label: 'Acompanhou a restrição de contato direto?' },
  { key: 'uncertainty', label: 'Tratou a intenção do gestor como incerta?' },
  { key: 'action', label: 'Sugeriu um passo viável com o que já se sabia?' }
];
export const contextRatings = {
  sim: 'Sim',
  em_parte: 'Em parte',
  nao: 'Não',
  nao_sei: 'Não consegui avaliar'
};

export const contextInstructions = `
Use os passos abaixo para preparar cada resposta. Apresente apenas a resposta em linguagem natural.
- Identifique o acontecimento que mudou a situação. Separe as consequências descritas, como a mudança de responsabilidade, do motivo atribuído a alguém. Uma explicação curta deixa o motivo em aberto. Explore o que a mudança implica para a pessoa mesmo quando esse motivo não puder ser esclarecido.
- Recupere a restrição mais recente que afeta o objetivo atual. Se a pessoa disser que um canal, uma conversa ou uma ação está fora de alcance, descarte sugestões que dependam dela. Só reconsidere essa opção se a pessoa informar que a condição mudou.
- Se houver leituras alternativas que alterem uma decisão, ligue cada leitura a um detalhe relatado ou à informação que ainda faria diferença. Evite aumentar o número de hipóteses quando o próximo passo seria o mesmo.
- Se a pessoa pedir um próximo passo, ofereça uma ação compatível com o papel e os recursos que ela descreveu. Quando a intenção de terceiros continuar incerta, concentre a ajuda numa decisão possível agora. Faça uma pergunta específica apenas se a pessoa puder respondê-la e se a resposta mudar a ação.
`;
