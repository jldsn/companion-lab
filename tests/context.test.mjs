import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contextScenario, contextCriteria, contextInstructions } from '../context-experiment.mjs';
import { launch, id } from './helpers.mjs';
import { interfaceFor } from './dom-simulation.mjs';

test('Comparação de contexto mantém mensagens e parâmetros, registra critérios e revela a ordem ao concluir', async () => {
  const app = await launch();
  try {
    const ui = await interfaceFor(app);
    await ui.click('#path-context');
    ui.select('#participant-code').value = 'DEMO-CONTEXTO';
    ui.select('#consent').checked = true;
    await ui.click('#start-btn');
    const { sessionId } = ui.state();
    const earlyFinish = await app.post('/api/finish', { sessionId });
    assert.equal(earlyFinish.status, 409);
    assert.equal(earlyFinish.body.order, undefined);
    const badMessage = await app.post('/api/chat', { sessionId, round: 1, message: 'Mensagem alterada.', requestId: id() });
    assert.equal(badMessage.body.code, 'CONTEXT_MESSAGE');
    const earlyRound = await app.post('/api/chat', { sessionId, round: 2, message: contextScenario.messages[0], requestId: id() });
    assert.equal(earlyRound.body.code, 'CONTEXT_ROUND');
    assert.equal(app.calls().length, 0);

    ui.select('#pre-interpretation').value = 'Houve uma mudança de papel e o motivo ficou em aberto.';
    await ui.click('#pre-btn');
    for (const round of [1, 2]) {
      assert.equal(ui.state().round, round);
      assert.equal(ui.select('#chat-input').readOnly, true);
      for (const [index, message] of contextScenario.messages.entries()) {
        assert.equal(ui.select('#end-round-btn').disabled, true);
        assert.equal(ui.select('#chat-input').value, message);
        await ui.submit();
        assert.equal(ui.state().counts[round], index + 1);
      }
      await ui.click('#end-round-btn');
      ui.select('#post-interpretation').value = 'A intenção continua em aberto.';
      await ui.click('#post-btn');
      assert(ui.select('#screen-post').classList.contains('active'), 'A avaliação deve pedir os critérios de contexto');
      for (const { key } of contextCriteria) ui.select('#context-' + key).value = 'em_parte';
      await ui.click('#post-btn');
    }

    assert.equal(ui.select('#review').textContent, '');
    ui.select('#preferred').value = 'empate';
    ui.select('#reflective').value = 'nenhum';
    await ui.click('#finish-btn');
    assert(ui.select('#screen-done').classList.contains('active'));
    assert.match(ui.select('#context-results').textContent, /Com roteiro de contexto/);
    assert.match(ui.select('#context-results').textContent, /Em parte/);
    await ui.click('#download-session');
    assert.match(await ui.downloads[0].blob.text(), /Comparação de contexto/);

    const records = app.logs();
    const order = records.find(record => record.type === 'session_start').order;
    assert.deepEqual([...order].sort(), ['contextual', 'referencia']);
    assert(records.every(record => record.experiment === 'contexto' && record.promptVersion === 'v10-contexto-1'));
    assert.equal(records.filter(record => record.eventName === 'post_round' && record.data.context.limit === 'em_parte').length, 2);
    const calls = app.calls();
    assert.equal(calls.length, 6);
    for (const [index, message] of contextScenario.messages.entries()) {
      assert.equal(calls[index].contents.at(-1).parts[0].text, message);
      assert.deepEqual(calls[index].contents, calls[index + 3].contents);
      assert.deepEqual(calls[index].generationConfig, calls[index + 3].generationConfig);
      const [base, contextual] = [order.indexOf('referencia'), order.indexOf('contextual')]
        .map(roundIndex => calls[roundIndex * 3 + index].systemInstruction.parts[0].text);
      assert.equal(contextual.replace('\n' + contextInstructions, ''), base);
    }
  } finally {
    await app.close();
  }
});
