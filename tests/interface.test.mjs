import { test } from 'node:test';
import assert from 'node:assert/strict';
import { launch, pause } from './helpers.mjs';
import { interfaceFor } from './dom-simulation.mjs';
async function enter(ui){
 await ui.click('#path-guided');
 ui.select('#participant-code').value='TESTE_SINTETICO';
 await ui.click('#start-btn');assert.equal(ui.select('#screen-start').classList.contains('active'),true);
 ui.select('#consent').checked=true;await ui.click('#start-btn');
 assert(ui.select('#screen-pre').classList.contains('active'));
 ui.select('#pre-interpretation').value='Acho que ele não confia no meu trabalho.';
 await ui.click('#pre-btn');assert(ui.select('#screen-chat').classList.contains('active'));
}
async function send(ui,text){ui.select('#chat-input').value=text;await ui.submit();}
async function postRound(ui){
 await ui.click('#end-round-btn');assert(ui.select('#screen-post').classList.contains('active'));
 assert(ui.evaluate("$$('.post-scale').every(x => x.value === '4')"));
 ui.evaluate("$$('.post-scale')[0].value = '7'");
 ui.select('#post-interpretation').value='Talvez ele esteja apenas tentando ajudar.';
 await ui.click('#post-btn');
}
for(const mock of [true,false])test(`Interface em DOM simulado: fluxo completo com ${mock?'MOCK':'API Gemini simulada'}`,async()=>{
 const app=await launch(mock);
 try{
  const ui=await interfaceFor(app);await enter(ui);
  assert.equal(ui.select('#chat-input').attrs.maxlength,'2500');
  assert(ui.select('#chat-mode').textContent.includes(mock?'MOCK':'LLM'));
  assert(ui.select('#end-round-btn').disabled);
  for(let round=1;round<=2;round++){
   assert.equal(ui.state().round,round);assert.equal(ui.state().counts[round],0);
   for(let i=1;i<=4;i++){
    const message=i===1?'Acho que ele não confia no meu trabalho.':`Mensagem ${i} da rodada ${round}.`;
    await send(ui,message);
    assert.equal(ui.state().counts[round],i);
    assert.equal(ui.select('#chat-input').value,'');
    assert.equal(ui.select('#chat-log').children.length,i*2);
    assert.equal(ui.select('#end-round-btn').disabled,i<2);
    assert.equal(ui.select('#chat-input').disabled,i===4);
   }
   await ui.submit();assert.equal(ui.state().counts[round],4);
   await postRound(ui);
  }
  assert(ui.select('#screen-final').classList.contains('active'));
  assert.equal(ui.select('#review').textContent, '');
  ui.select('#preferred').value='A';
  ui.select('#reflective').value='B';
  ui.select('#repetition').value='B';
  ui.select('#new-concern').value='nenhum';
  ui.select('#final-comment').value='Comentário sintético do teste.';
  // The response to finish is lost once: repeating must complete without duplicating events.
  ui.loseNextFinish();await ui.click('#finish-btn');assert(ui.select('#screen-final').classList.contains('active'));
  await ui.click('#finish-btn');assert(ui.select('#screen-done').classList.contains('active'));
  const events=app.logs();
  const order=events.find(x=>x.type==='session_start').order;
  const comparison=events.find(x=>x.eventName==='final_comparison');
  assert.equal(comparison.data.repetition,'B');
  assert.equal(comparison.data.newConcern,'nenhum');
  assert.equal(comparison.experimentVersion,'v10');
  assert.equal(ui.select('#stage-done').attrs['aria-current'],'step');
  assert(ui.select('.reading-grid').textContent.includes('Acho que ele não confia no meu trabalho.'));
  assert(ui.select('.reading-grid').textContent.includes('Talvez ele esteja apenas tentando ajudar.'));
  const profileLabels=ui.evaluate("$$('.profile-label').map(entry=>entry.textContent).join(',')");
  assert.equal(profileLabels,order.map(style=>style==='validante'?'Validante':'Questionador').join(','));
  ui.evaluate("$$('.turn-controls button')[3].onclick()");
  assert(ui.select('.reply-grid').textContent.includes('Mensagem 4 da rodada 1.'));
  assert(ui.select('.reply-grid').textContent.includes('Mensagem 4 da rodada 2.'));
  ui.evaluate("$$('.segment button').find(x=>x.textContent==='Retrato ilustrado').onclick()");
  assert(ui.select('.reply-grid').classList.contains('with-portraits'));
  ui.evaluate("$$('.mark-options button')[3].onclick()");
  assert(ui.select('.mark-list').textContent.includes('Supôs algo'));
  ui.evaluate("$$('.turn-controls button')[0].onclick()");
  assert(ui.select('.mark-list').textContent.includes('A · troca 4'));
  assert.equal(events.filter(x=>x.type==='chat_user').length,8);
  assert.equal(events.filter(x=>x.type==='chat_assistant').length,8);
  assert.equal(events.filter(x=>x.eventName==='post_round').length,2);
  assert.equal(events.filter(x=>x.eventName==='final_comparison').length,1);
  assert.equal(events.filter(x=>x.type==='session_finish').length,1);
  assert.equal(app.calls().length,mock?0:8);
  if (!mock) {
   const calls=app.calls();
   const priorities={validante:'acompanhar a experiência',questionador:'examinar o raciocínio'};
   for (const [round,index] of [[0,0],[1,4]]) {
    const instructions=calls[index].systemInstruction.parts[0].text;
    assert(instructions.includes(priorities[order[round]]));
    assert(instructions.includes('a que acontecimento cada detalhe se refere'));
   }
  }
  await ui.click('#download-session');
  const [{filename,blob}] = ui.downloads;
  const transcript = await blob.text();
  assert.equal(filename, 'companion-lab-conversas.txt');
  assert.equal(blob.type, 'text/plain;charset=utf-8');
  const mode = ui.select('#chat-mode').textContent;
  assert(transcript.includes(mode));
  assert(transcript.includes(ui.state().scenario.text));
  const sections = transcript.split(/\r\nCompanheiro [AB] · /).slice(1);
  assert.equal(sections.length, 2);
  assert(!transcript.includes('TESTE_SINTETICO'));
  assert(!transcript.includes('Comentário sintético do teste.'));
  for (const [index, section] of sections.entries()) {
   const round = index + 1;
   const letter = ['A','B'][index];
   const style = order[index] === 'validante' ? 'Validante' : 'Questionador';
   const turns = ui.state().histories[round];
   assert(section.startsWith(style+'\r\n'));
   for (let offset = 0; offset < turns.length; offset += 2) {
    assert(section.includes([
     'Troca ' + (offset / 2 + 1),
     'Você: ' + turns[offset].content,
     'Companheiro ' + letter + ': ' + turns[offset + 1].content
    ].join('\r\n')));
   }
  }
  const finishedSession = ui.state().sessionId;
  ui.allowConfirmation(false);
  await ui.click('#new-session');
  assert.match(ui.confirmations.at(-1), /baixe o arquivo/);
  assert(ui.select('#screen-done').classList.contains('active'));
  assert(ui.select('.mark-list').textContent.includes('A · troca 4'));
  ui.allowConfirmation(true);
  await ui.click('#new-session');
  assert(ui.select('#screen-start').classList.contains('active'));
  assert(ui.select('#setup-heading').focused);
  assert.equal(ui.select('#participant-code').value, '');
  assert.equal(ui.select('#review').textContent, '');
  assert.equal(ui.select('#consent').checked, false);
  assert.equal(ui.select('#preferred').value, '');
  assert.equal(ui.state().counts[1], 0);
  assert.equal(ui.state().counts[2], 0);
  assert.equal(ui.state().histories[1].length, 0);
  assert.equal(ui.state().histories[2].length, 0);
  await enter(ui);
  assert.notEqual(ui.state().sessionId, finishedSession);
  assert.equal(ui.select('#chat-log').textContent, '');
  assert.equal(app.logs().filter(event=>event.type==='session_finish').length, 1);
 }finally{await app.close();}
});

test('Interface em DOM simulado: falha preserva texto, contador e histórico; nova tentativa funciona',async()=>{
 const app=await launch();
 try{
  const ui=await interfaceFor(app);await enter(ui);
  for(const [message,count] of [['TESTE_429',1],['TESTE_TIMEOUT',2],['TESTE_TRUNCADA',3]]){
   await send(ui,message);
   assert.equal(ui.select('#chat-input').value,message);
   assert.equal(ui.state().counts[1],count-1);
   assert.equal(ui.select('#chat-log').children.length,(count-1)*2);
   assert.equal(ui.select('#chat-form button').disabled,false);
   assert.equal(ui.select('#chat-form button').textContent,'Tentar novamente');
   assert(ui.select('#chat-status').classList.contains('error'));
   const requestId=ui.state().pending.requestId;
   await ui.submit();assert.equal(ui.state().counts[1],count);assert.equal(ui.state().pending,null);
   const records=app.logs().filter(x=>x.requestId===requestId);
   assert.equal(records.filter(x=>x.type==='chat_user').length,1);
   assert.equal(records.filter(x=>x.type==='chat_assistant').length,1);
  }
  ui.select('#chat-input').value='TESTE_LENTA';const first=ui.submit();
  assert(ui.state().busy);assert(ui.select('#chat-input').disabled);assert(ui.select('#end-round-btn').disabled);
  ui.select('#end-round-btn').onclick();assert.equal(ui.state().round,1);assert(ui.select('#screen-chat').classList.contains('active'));
  await ui.submit();await first;
  assert.equal(ui.state().counts[1],4);
  assert.equal(app.calls().filter(x=>x.contents.at(-1).parts[0].text==='TESTE_LENTA').length,1);
  await postRound(ui);assert.equal(ui.state().round,2);assert.equal(ui.select('#chat-input').disabled,false);
 }finally{await app.close();}
});

test('Interface em DOM simulado: resposta perdida ou timeout do cliente não duplica troca',async()=>{
 const app=await launch();
 try{
  const ui=await interfaceFor(app);await enter(ui);
  ui.loseNextChat();await send(ui,'Texto com resposta perdida.');
  assert.equal(ui.state().counts[1],0);assert.equal(ui.select('#chat-input').value,'Texto com resposta perdida.');
  assert(ui.select('#chat-input').disabled);assert(ui.state().pending.uncertain);
  const calls=app.calls().length;await ui.submit();assert.equal(app.calls().length,calls);assert.equal(ui.state().counts[1],1);
  ui.evaluate('state.chatTimeoutMs=25');await send(ui,'TESTE_LENTA');
  assert.equal(ui.state().counts[1],1);assert(ui.state().pending.uncertain);assert(ui.select('#chat-input').disabled);
  await pause(130);ui.evaluate('state.chatTimeoutMs=10250');
  await ui.submit();assert.equal(ui.state().counts[1],2);
  assert.equal(app.calls().filter(x=>x.contents.at(-1).parts[0].text==='TESTE_LENTA').length,1);
  assert.equal(app.logs().filter(x=>x.type==='chat_user').length,2);
  assert.equal(ui.select('#chat-log').children.length,4);
 }finally{await app.close();}
});

test('Percurso livre mantém o cenário próprio, permite oito trocas e usa retratos por letra',async()=>{
 const app=await launch();
 try{
  const ui=await interfaceFor(app);
  await ui.click('#path-free');
  assert.equal(ui.select('#free-fields').hidden, false);
  ui.select('#participant-code').value='TESTE_LIVRE';
  ui.select('#consent').checked=true;
  await ui.click('#start-btn');
  assert(ui.select('#screen-start').classList.contains('active'));
  const scenario='Uma colega leu meu convite e respondeu apenas com uma reação.';
  ui.select('#scenario-custom').value=scenario;
  await ui.click('#start-btn');
  assert.equal(ui.state().maxMessages,8);
  assert.equal(ui.select('#scenario-pre').textContent,scenario);
  await ui.click('#pre-btn');
  assert(ui.select('#screen-chat').classList.contains('active'));
  assert.match(ui.select('#chat-avatar').children[0].src,/companion-a/);
  for(let i=1;i<=8;i++) await send(ui,'Detalhe fictício '+i+'.');
  assert.equal(ui.state().counts[1],8);
  assert(ui.select('#chat-input').disabled);
  await postRound(ui);
  assert.match(ui.select('#chat-avatar').children[0].src,/companion-b/);
  await send(ui,'Começo por outro ponto.');
  const calls=app.calls();
  assert.equal(calls.length,9);
  for (const call of [calls[0],calls[7],calls[8]]) {
   assert(call.contents[0].parts.some(part=>part.text.includes(scenario)));
   assert(!call.systemInstruction.parts[0].text.includes(scenario));
  }
  assert.equal(calls[7].contents.length,15);
  assert.equal(calls[8].contents.length,1);
  const start=app.logs().find(event=>event.type==='session_start');
  assert.equal(start.scenarioId,'livre');
  assert.equal(start.data.scenarioText,scenario);
  ui.allowConfirmation(false);
  await ui.click('#home-btn');
  assert(ui.select('#screen-chat').classList.contains('active'));
  assert.equal(ui.state().counts[2], 1);
  ui.allowConfirmation(true);
  await ui.click('#home-btn');
  assert(ui.select('#screen-start').classList.contains('active'));
  assert(ui.select('#welcome-title').focused);
  assert.equal(ui.select('#free-fields').hidden, true);
  assert.equal(ui.select('#scenario-custom').value, '');
  assert.equal(ui.select('#scenario-chat').textContent, '');
  assert.equal(ui.state().maxMessages, 4);
  assert.equal(app.logs().filter(event=>event.type==='session_finish').length, 0);
 }finally{await app.close();}
});
