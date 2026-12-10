import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureDownloads, parse } from './dom-simulation.mjs';

const html = fs.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');

function fakeStorage() {
  const items = new Map();
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key)
  };
}

function openWorkshop({ sessionStorage = fakeStorage(), clipboard, confirm = () => true } = {}) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:|\.\/)/);
  assert.doesNotMatch(html, /(?:\.turn-pips|\.chat-log|\.scale-row)/);
  const document = parse(html);
  const { downloads, globals, revokeLater } = captureDownloads(document);
  let printText;
  const window = { sessionStorage, navigator: { clipboard }, confirm, setTimeout: revokeLater,
    print() { printText = document.querySelector('#workshop-print').textContent; }
  };
  const context = vm.createContext({
    document, window, ...globals,
    fetch: () => { throw new Error('A oficina deve funcionar sem rede.'); },
    localStorage: { setItem: () => { throw new Error('A oficina só pode guardar escolhas na aba.'); } }
  });
  for (const [, script] of scripts) vm.runInContext(script, context);
  const select = selector => document.querySelector(selector);
  assert.equal(select('#workshop-interactive').hidden, false);
  assert.equal(select('#workshop-fallback').hidden, true);
  function click(text, scope = '') {
    const node = document.querySelectorAll(scope ? scope + ' button' : 'button')
      .find(button => button.textContent.trim() === text);
    assert(node, 'Botão ausente: ' + text);
    assert(!node.disabled);
    return node.onclick();
  }
  return { document, select, click, downloads, printed: () => printText };
}

test('Oficina: a prévia sem JavaScript inclui os casos e as duas trocas de cada leitura', () => {
  const document = parse(html.replace(/<script\b[\s\S]*?<\/script>/g, ''));
  assert.equal(document.querySelector('#workshop-interactive').getAttribute('hidden'), '');
  assert.equal(document.querySelector('#workshop-fallback').getAttribute('hidden'), null);
  const situations = document.querySelectorAll('#workshop-fallback .static-case');
  assert.equal(situations[0].getAttribute('open'), '');
  assert.equal(situations[0].children[0].textContent, 'Mensagem do gestor');
  assert.equal(situations[1].children[0].textContent, 'Encontros desmarcados');
  const readings = document.querySelectorAll('#workshop-fallback .static-case .disclosure');
  assert.equal(readings.length, 6);
  for (const reading of readings) {
    const [summary, firstTurn, secondTurn] = reading.children;
    assert.equal(summary.tagName, 'summary');
    assert(firstTurn.textContent.includes(summary.textContent));
    assert.match(firstTurn.textContent, /Troca 1/);
    assert.match(secondTurn.textContent, /Troca 2/);
    for (const turn of [firstTurn, secondTurn]) {
      assert.match(turn.textContent, /Companheiro A/);
      assert.match(turn.textContent, /Companheiro B/);
    }
  }
});

function reachReview(ui, reading = 'Parece um alinhamento de rotina.') {
  ui.click(reading);
  ui.click('Ver a primeira troca');
  ui.click('Ver a segunda troca');
  ui.click('Como eu vejo a situação agora?');
}

test('Oficina: leitura inicial muda as falas nas duas trocas, sem revelar perfis antes da mesa', () => {
  const ui = openWorkshop();
  assert.match(ui.select('#demo-stage').textContent, /Mensagem do gestor/);
  assert(ui.document.querySelectorAll('button').find(node => node.textContent === 'Ver a primeira troca').disabled);
  ui.click('Pode ser uma conversa sobre um problema.');
  ui.click('Ver a primeira troca');
  assert.equal(ui.select('.case-quote').textContent, 'Pode ser uma conversa sobre um problema.');
  assert.match(ui.select('#sample-replies').textContent, /logo depois da sua explicação/);
  assert.equal(ui.select('.profile-label'), null);
  const portraits = ui.document.querySelectorAll('.companion-portrait');
  assert.equal(portraits.length, 2);
  assert.notEqual(portraits[0].src, portraits[1].src);
  ui.click('Ver a segunda troca');
  assert.match(ui.select('.case-quote').textContent, /Foi mais pela sequência/);
  assert.match(ui.select('#sample-replies').textContent, /Posso te atualizar/);
  ui.click('Voltar à primeira troca');
  ui.click('Voltar à primeira leitura');
  ui.click('A mensagem ainda deixa o motivo em aberto.');
  ui.click('Ver a primeira troca');
  assert.equal(ui.select('.case-quote').textContent, 'A mensagem ainda deixa o motivo em aberto.');
  assert.match(ui.select('#sample-replies').textContent, /O motivo ficou de fora/);
  ui.click('Ver a segunda troca');
  assert.match(ui.select('.case-quote').textContent, /uma ideia do assunto/);
});

test('Oficina: retoma a reflexão e mesa com anotações, lado móvel e marcações', async () => {
  const sessionStorage = fakeStorage();
  let copied;
  let ui = openWorkshop({ sessionStorage });
  reachReview(ui);
  const first = ui.document.querySelectorAll('.reflection-note textarea')[0];
  first.value = 'O convite diz o horário, mas deixa o motivo em aberto.';
  first.oninput();
  ui.click('Ainda quero deixar em aberto', '.reflection-grid');
  ui = openWorkshop({ sessionStorage });
  assert.match(ui.select('#demo-stage').textContent, /Como você vê a situação agora/);
  assert.equal(ui.select('.reflection-note textarea').value, first.value);
  ui.click('Abrir a mesa de leitura');
  assert.equal(ui.select('.profile-label').textContent, 'Validante');
  assert.match(ui.select('.profile-description').textContent, /como a situação foi vivida/);
  assert.match(ui.select('.reading-grid').textContent, /O convite diz o horário/);
  assert.equal(ui.document.querySelectorAll('.reply-message').length, 1);
  ui.click('Supôs algo', '.mark-options');
  ui.click('Troca 2');
  ui.click('Companheiro B', '.mobile-companion-switch');
  ui.click('Símbolos');
  assert.equal(ui.select('#review-comparison').attrs['data-show'], 'B');
  assert.equal(ui.select('.turn-controls button').attrs['aria-controls'], 'review-comparison');
  assert.match(ui.select('#demo-stage').textContent, /Troca 2 de 2. Respostas atualizadas/);
  ui = openWorkshop({ sessionStorage, clipboard: { async writeText(text) { copied = text; } } });
  assert.equal(ui.select('#review-comparison').attrs['data-show'], 'B');
  assert(!ui.select('#review-comparison').classList.contains('with-portraits'));
  assert.match(ui.select('.shared-message').textContent, /Quero chegar preparado/);
  assert.match(ui.select('#review-marks').textContent, /A · troca 1Supôs algo/);
  ui.click('A · troca 1');
  assert.equal(ui.select('#review-comparison').attrs['data-show'], 'A');
  assert.equal(ui.document.querySelectorAll('.mark-chip').find(chip => chip.textContent === 'Supôs algo').attrs['aria-pressed'], 'true');
  await ui.click('Copiar resumo');
  assert.match(copied, /Anotação: O convite diz o horário/);
  assert.match(copied, /A · troca 1: Supôs algo/);
  ui.click('Imprimir ou salvar em PDF');
  assert.equal(ui.printed(), copied);
  ui.click('Limpar meu progresso na oficina');
  assert.equal(ui.select('#review-marks'), null);
  assert.equal(ui.select('#workshop-print').textContent, '');
  assert.match(openWorkshop({ sessionStorage }).select('#demo-stage').textContent, /Primeira leitura/);
});

test('Oficina: guarda cada caso separado e permite copiar manualmente quando a área de transferência falha', async () => {
  const ui = openWorkshop({ clipboard: { async writeText() { throw new Error('permission'); } } });
  ui.click('Parece um alinhamento de rotina.');
  ui.click('Ver a primeira troca');
  ui.document.querySelectorAll('.case-choice')[1].onclick();
  reachReview(ui, 'A falta de uma nova data me chama atenção.');
  ui.click('Abrir a mesa de leitura');
  assert.match(ui.select('.reading-grid').textContent, /falta de uma nova data/);
  assert.doesNotMatch(ui.select('.reading-grid').textContent, /alinhamento de rotina/);
  const claims = ui.document.querySelectorAll('.evidence-exercise .reply-card');
  claims[1].children[1].children[0].onclick();
  assert.match(claims[1].textContent, /A classificação aqui é outra\. “É uma hipótese”/);
  assert.match(claims[1].textContent, /motivo ficou em aberto/);
  claims[1].children[1].children[1].onclick();
  assert.match(claims[1].textContent, /Isso mesmo\. “É uma hipótese”/);
  assert.match(ui.select('.further-panel').textContent, /Ver comentário sobre a reformulação/);
  await ui.click('Copiar resumo');
  assert.equal(ui.select('.copy-area').hidden, false);
  assert.match(ui.select('.copy-area').selectedText, /Encontros desmarcados/);
  ui.document.querySelectorAll('.case-choice')[0].onclick();
  assert.equal(ui.select('.case-quote').textContent, 'Parece um alinhamento de rotina.');
});

test('Oficina: baixa todas as falas, volta aos casos e protege a reflexão ao trocar de leitura', async () => {
  const confirmations = [];
  let allow = false;
  const ui = openWorkshop({ confirm(message) { confirmations.push(message); return allow; } });
  reachReview(ui);
  assert.match(ui.select('#reflection-progress').textContent, /duas leituras posteriores estão em branco/);
  ui.click('Ainda quero deixar em aberto', '.reflection-grid');
  assert.match(ui.select('#reflection-progress').textContent, /depois de B está em branco/);
  const note = ui.select('.reflection-note textarea');
  note.value = 'Anotação que quero manter nesta aba.';
  note.oninput();
  ui.click('Abrir a mesa de leitura');
  ui.click('Supôs algo', '.mark-options');
  ui.click('Baixar falas do caso (.txt)');
  const [{ filename, blob }] = ui.downloads;
  const transcript = await blob.text();
  assert.equal(filename, 'oficina-companion-lab-falas.txt');
  assert.match(transcript, /Falas fictícias preparadas/);
  assert.match(transcript, /Companheiro A · Validante/);
  assert.match(transcript, /Companheiro B · Questionador/);
  assert.equal((transcript.match(/Troca 2/g) || []).length, 2);
  assert.doesNotMatch(transcript, /Anotação que quero manter/);
  ui.click('Escolher outra situação');
  assert(ui.select('#case-title').focused);
  ui.document.querySelectorAll('.case-choice')[1].onclick();
  assert.match(ui.select('#demo-stage').textContent, /Encontros desmarcados/);
  ui.document.querySelectorAll('.case-choice')[0].onclick();
  assert.match(ui.select('#review-marks').textContent, /Supôs algo/);
  ui.click('Editar minhas leituras');
  ui.click('Voltar às respostas');
  ui.click('Voltar à primeira troca');
  ui.click('Voltar à primeira leitura');
  ui.click('Pode ser uma conversa sobre um problema.');
  assert.match(confirmations.at(-1), /apaga suas leituras posteriores, anotações, marcações/);
  ui.click('Ver a primeira troca');
  assert.equal(ui.select('.case-quote').textContent, 'Parece um alinhamento de rotina.');
  ui.click('Ver a segunda troca');
  ui.click('Como eu vejo a situação agora?');
  assert.equal(ui.select('.reflection-note textarea').value, note.value);
  ui.click('Abrir a mesa de leitura');
  assert.match(ui.select('#review-marks').textContent, /Supôs algo/);

  ui.click('Editar minhas leituras');
  ui.click('Voltar às respostas');
  ui.click('Voltar à primeira troca');
  ui.click('Voltar à primeira leitura');
  allow = true;
  reachReview(ui, 'Pode ser uma conversa sobre um problema.');
  assert.equal(ui.select('.reflection-note textarea').value, '');
  assert.match(ui.select('#reflection-progress').textContent, /duas leituras posteriores estão em branco/);
  ui.click('Abrir a mesa de leitura');
  assert.doesNotMatch(ui.select('#review-marks').textContent, /Supôs algo/);
});

test('Oficina: armazenamento bloqueado não interrompe as escolhas', () => {
  const denied = () => { throw new Error('Storage denied'); };
  const ui = openWorkshop({sessionStorage: {getItem: denied, setItem: denied, removeItem: denied}});
  reachReview(ui);
  ui.click('Abrir a mesa de leitura');
  assert.match(ui.select('.workshop-note').textContent, /não guardou o progresso/);
  assert.match(ui.select('.reading-grid').textContent, /alinhamento de rotina/);
  ui.click('Limpar meu progresso na oficina');
  assert.equal(ui.select('#review-marks'), null);
});
