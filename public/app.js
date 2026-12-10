const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function sessionDefaults() {
  return {
    sessionId: null,
    scenario: null,
    path: 'guided',
    script: null,
    contextRatings: {},
    round: 1,
    readings: { initial: '', 1: '', 2: '' },
    histories: {1: [], 2: []},
    counts: {1: 0, 2: 0},
    maxMessages: 4,
    chatTimeoutMs: 40000,
    busy: false,
    pending: null,
    eventIds: {},
    completedOrder: null
  };
}

const state = { ...sessionDefaults(), cfg: null };
let submitting = false;

function show(id) {
  $$('.screen').forEach(screen => screen.classList.remove('active'));
  const screen = $(id);
  screen.classList.add('active');
  const inRound = id === '#screen-chat' || id === '#screen-post';
  const activeStage = inRound ? (state.round === 1 ? 'a' : 'b') : id.slice('#screen-'.length);
  $('#journey').hidden = id === '#screen-start';
  $$('.journey li').forEach(step => {
    step.setAttribute('aria-current', step === $('#stage-' + activeStage) ? 'step' : 'false');
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  $(id + ' h1')?.focus();
}

function status(message = '', error = false) {
  const inChat = $('#screen-chat').classList.contains('active');
  for (const [selector, visible] of [['#app-status', !inChat], ['#chat-status', inChat]]) {
    const el = $(selector);
    el.textContent = visible ? message : '';
    el.classList.toggle('error', visible && error);
  }
}

async function request(path, body, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch(path, body === undefined
      ? { signal: controller.signal }
      : {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:controller.signal});
    const data = await r.json();
    if (!r.ok) {
      const err = new Error(data.error || 'Não foi possível concluir o envio.');
      err.definitive = true;
      err.code = data.code;
      throw err;
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('O envio excedeu o prazo de espera. O texto foi preservado. Tente novamente; se o servidor ainda estiver ocupado, aguarde antes de repetir.');
    if (err instanceof TypeError || err instanceof SyntaxError) throw new Error('Não foi possível comunicar com o servidor. Confira a conexão e tente novamente. Se ele foi reiniciado, será necessário começar uma nova sessão.');
    throw err;
  } finally { clearTimeout(timer); }
}

const api = (path, body) => request(path, body, path === '/api/chat' ? state.chatTimeoutMs : 15000);

// A repeated survey submission uses the same ID, including after a lost response.
function recordEvent(eventName, data, round = null) {
  const key = `${eventName}_${round}`;
  state.eventIds[key] ||= crypto.randomUUID();
  return api('/api/event', {sessionId:state.sessionId, eventId:state.eventIds[key], eventName, round, data});
}

function action(selector, handler) {
  const button = $(selector);
  button.onclick = async () => {
    if (button.disabled || submitting) return;
    submitting = true;
    button.disabled = true;
    $('#home-btn').disabled = true;
    status();
    try { await handler(); }
    catch (err) { status(err.message, true); }
    finally {
      button.disabled = false;
      $('#home-btn').disabled = false;
      submitting = false;
    }
  };
}

function portraitFor(round) {
  return round === 1 ? './assets/companion-a.webp' : './assets/companion-b.webp';
}

function companionLabel(round) { return round === 1 ? 'Companheiro A' : 'Companheiro B'; }

async function init() {
  const cfg = await request('/api/config');
  state.cfg = cfg;
  state.maxMessages = cfg.maxMessages;
  state.chatTimeoutMs = cfg.chatTimeoutMs;
  $('#max-msg-count').textContent = cfg.maxMessages;
  const select = $('#scenario-select');
  const guidedIntro = $('#pre-intro').textContent;
  const emptyChatHint = $('#chat-empty').textContent;
  cfg.scenarios.forEach(({ id, title }) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = title;
    select.appendChild(option);
  });
  if (cfg.contextCase) {
    for (const { key, label } of cfg.contextCase.criteria) {
      const field = document.createElement('label');
      field.className = 'field';
      field.textContent = label;
      const rating = document.createElement('select');
      rating.setAttribute('id', 'context-' + key);
      const options = { '': 'Selecione', ...cfg.contextCase.ratings };
      for (const [value, name] of Object.entries(options)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = name;
        rating.appendChild(option);
      }
      field.appendChild(rating);
      $('#context-criteria').appendChild(field);
    }
  }
  const preview = () => {
    const scenario = cfg.scenarios.find(item => item.id === select.value) || cfg.scenarios[0];
    const messages = {
      context: cfg.contextCase?.text,
      free: 'Na conversa livre você pode compartilhar novos detalhes, testar uma leitura ou mudar de foco. São até ' + cfg.freeMaxMessages + ' trocas com cada companheiro. A primeira leitura pode ficar em aberto.',
      guided: scenario.text
    };
    $('#scenario-preview').textContent = messages[state.path];
  };
  function choosePath(path) {
    state.path = path;
    for (const name of ['context', 'guided', 'free']) {
      $('#path-' + name).setAttribute('aria-pressed', String(path === name));
    }
    $('#guided-fields').hidden = path !== 'guided';
    $('#free-fields').hidden = path !== 'free';
    preview();
  }
  $('#path-context').hidden = !cfg.contextCase;
  $('#path-context').onclick = () => choosePath('context');
  $('#path-free').onclick = () => choosePath('free');
  $('#path-guided').onclick = () => choosePath('guided');
  $('#home-btn').onclick = () => returnToStart();
  $('#home-brand').onclick = event => {
    event.preventDefault();
    returnToStart();
  };
  $('#new-session').onclick = () => returnToStart(true);

  function returnToStart(focusSetup = false) {
    if (state.busy || submitting) return;
    if (!$('#screen-start').classList.contains('active')) {
      const message = state.completedOrder
        ? 'Ao sair, a mesa desta sessão será fechada. Se quiser guardar as conversas, baixe o arquivo antes. Continuar?'
        : 'Quer sair desta sessão? Os registros já enviados ficam no servidor.';
      if (!window.confirm(message)) return;
      Object.assign(state, sessionDefaults(), {
        maxMessages: cfg.maxMessages,
        chatTimeoutMs: cfg.chatTimeoutMs
      });
      for (const id of ['participant-code', 'scenario-custom', 'pre-interpretation', 'chat-input',
        'post-interpretation', 'preferred', 'reflective', 'repetition', 'new-concern', 'final-comment']) {
        $('#' + id).value = '';
      }
      for (const id of ['pre-confidence', 'pre-clarity']) {
        const input = $('#' + id);
        input.value = '4';
        input.oninput({ target: input });
      }
      $('#pre-intro').textContent = guidedIntro;
      $('#chat-empty').textContent = emptyChatHint;
      $('#context-results').textContent = '';
      $('#context-results').hidden = true;
      $('#consent').checked = false;
      for (const id of ['review', 'chat-log', 'scenario-pre', 'scenario-chat', 'scenario-title-pre', 'scenario-title-chat']) {
        $('#' + id).textContent = '';
      }
      $('#max-msg-count').textContent = cfg.maxMessages;
      select.value = cfg.scenarios[0].id;
      choosePath(cfg.contextCase ? 'context' : 'guided');
    }
    status();
    show('#screen-start');
    if (focusSetup) $('#setup-heading').focus();
  }

  select.onchange = preview;
  choosePath(cfg.contextCase ? 'context' : 'guided');
  $('#mode-note').textContent = cfg.mockMode ? 'Modo MOCK · respostas fixas para teste da interface.' : `IA ao vivo · ${cfg.model} (${cfg.provider}).`;
  $('#chat-mode').textContent = cfg.mockMode ? 'MOCK · respostas fixas' : `LLM · ${cfg.model} (${cfg.provider})`;
  if (cfg.mockReason === 'missing_key') $('#mode-note').textContent += ' Não foi encontrada uma chave para o provedor configurado.';
  const privacyNote = $('#privacy-note');
  const sessionPrivacy = 'As conversas, avaliações e textos livres são gravados pelo responsável. Use só o cenário fictício, sem nomes reais, dados pessoais ou relatos próprios. A participação é voluntária. Você pode fechar a página a qualquer momento. Os registros já enviados permanecem no servidor.';
  if (!cfg.mockMode && cfg.provider === 'gemini') {
    privacyNote.textContent = 'As mensagens são enviadas à API Gemini do Google. No nível gratuito, o conteúdo pode ser usado pelo Google para melhorar seus produtos. ' + sessionPrivacy;
  } else if (!cfg.mockMode && cfg.provider === 'openai') {
    privacyNote.textContent = 'As mensagens são enviadas à API da OpenAI. ' + sessionPrivacy;
  } else {
    privacyNote.textContent = 'O modo MOCK usa respostas fixas. ' + sessionPrivacy;
  }
  $('#start-btn').disabled = false;
}

action('#start-btn', async () => {
  const participantCode = $('#participant-code').value.trim();
  if (!$('#consent').checked) return status('Leia o aviso e marque a caixa de participação para continuar.', true);
  if (!participantCode) return status('Informe um código de participante.', true);
  const scenarioText = $('#scenario-custom').value.trim();
  const freePath = state.path === 'free';
  if (freePath && (scenarioText.length < 20 || scenarioText.length > state.cfg.maxScenarioLength)) {
    $('#scenario-custom').focus();
    return status('Descreva uma situação fictícia entre 20 e ' + state.cfg.maxScenarioLength + ' caracteres.', true);
  }
  const data = await api('/api/start', {
    participantCode,
    scenarioId: state.path === 'context' ? state.cfg.contextCase.id : freePath ? 'livre' : $('#scenario-select').value,
    ...(freePath ? { scenarioText } : {}),
    consent: true
  });
  state.sessionId=data.sessionId; state.scenario=data.scenario;
  state.maxMessages = data.maxMessages;
  state.script = data.script || null;
  $('#max-msg-count').textContent = state.maxMessages;
  $('#screen-chat').classList.toggle('free-chat', Boolean(state.scenario.custom));
  if (state.scenario.custom) {
    $('#pre-intro').textContent = 'Se já tiver uma leitura da situação, escreva aqui. Você também pode deixar em branco e começar a conversa com a leitura em aberto.';
  }
  if (state.script) {
    $('#pre-intro').textContent = 'Registre uma primeira impressão. Em cada conversa, você enviará as mesmas três mensagens do caso, uma por vez.';
    $('#chat-empty').textContent = 'Leia a mensagem abaixo e envie. As três mensagens serão iguais nas duas conversas.';
  }
  $('#scenario-pre').textContent = state.scenario.text;
  $('#scenario-chat').textContent = state.scenario.text;
  $('#scenario-title-pre').textContent = state.scenario.title;
  $('#scenario-title-chat').textContent = state.scenario.title;
  show('#screen-pre');
});

[['#pre-confidence','#pre-confidence-v'], ['#pre-clarity','#pre-clarity-v']].forEach(([r,v]) => {
  $(r).oninput = e => $(v).textContent = e.target.value;
});

action('#pre-btn', async () => {
  const interpretation = $('#pre-interpretation').value.trim() || (state.scenario.custom ? 'Minha leitura ainda está em aberto.' : '');
  if (!interpretation) return status('Escreva brevemente sua interpretação inicial.', true);
  await recordEvent('pre_survey', {
    interpretation,
    confidence:Number($('#pre-confidence').value),
    clarity:Number($('#pre-clarity').value)
  });
  state.readings.initial = interpretation;
  startRound(1);
});

function startRound(round) {
  state.round=round;
  state.pending=null;
  status();
  $('#round-label').textContent=`Rodada ${round} de 2`;
  $('#companion-name').textContent=companionLabel(round);
  const avatar = $('#chat-avatar');
  avatar.textContent = round === 1 ? 'A' : 'B';
  if (state.scenario.custom) {
    const portrait = document.createElement('img');
    portrait.src = portraitFor(round);
    portrait.alt = '';
    avatar.textContent = '';
    avatar.appendChild(portrait);
  }
  $('#chat-log').innerHTML='';
  $('#chat-input').value='';
  $('#msg-count').textContent=state.counts[round];
  updateChatControls();
  show('#screen-chat');
}

function addMsg(role, content) {
  const log = $('#chat-log');
  const bubble = document.createElement('div');
  bubble.className = 'msg ' + role;
  const speaker = document.createElement('strong');
  speaker.textContent = role === 'user' ? 'Você' : companionLabel(state.round);
  const message = document.createElement('p');
  message.textContent = content;
  bubble.appendChild(speaker);
  bubble.appendChild(message);
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function updateChatControls() {
  const count = state.counts[state.round];
  const full = count >= state.maxMessages;
  const minimum = state.script ? state.maxMessages : 2;
  const input = $('#chat-input');
  input.readOnly = Boolean(state.script);
  if (state.script) input.value = state.script[count] || '';
  input.disabled = state.busy || full || Boolean(state.pending?.uncertain);
  const send = $('#chat-form button');
  send.disabled = state.busy || full;
  send.textContent = state.busy ? 'Aguardando…' : full ? 'Limite atingido' : state.pending ? 'Tentar novamente' : state.script ? 'Enviar mensagem do caso' : 'Enviar';
  $('#end-round-btn').disabled = state.busy || Boolean(state.pending?.uncertain) || count < minimum;
  $('#chat-form').setAttribute('aria-busy', String(state.busy));
  $('#home-btn').disabled = state.busy || submitting;
  $('#chat-avatar').classList.toggle('is-responding', state.busy);
  $('#chat-empty').hidden = count > 0;
  const pips = $('#turn-pips');
  pips.textContent = '';
  for (let i = 0; i < state.maxMessages; i += 1) {
    const pip = document.createElement('span');
    pip.className = i < count ? 'pip complete' : 'pip';
    pips.appendChild(pip);
  }
  $('#chat-help').textContent = full ? 'Você concluiu todas as trocas desta rodada.'
    : state.script ? 'Envie as três mensagens do caso antes de avaliar.'
    : count < minimum ? 'Você pode avaliar a conversa depois de duas trocas.'
    : 'Você já pode avaliar ou continuar até ' + state.maxMessages + ' trocas.';
}

$('#chat-form').onsubmit = async e => {
  e.preventDefault();
  if (state.busy || state.counts[state.round] >= state.maxMessages) return;
  const input = $('#chat-input');
  const message = input.value.trim();
  if (!message) return status('Escreva uma mensagem sobre o cenário fictício.', true);
  const round = state.round;
  if (!state.pending || state.pending.message !== message || state.pending.round !== round) {
    state.pending = { requestId: crypto.randomUUID(), message, round };
  }
  const pending = state.pending;
  state.busy = true;
  updateChatControls();
  status(companionLabel(round) + ' está preparando uma resposta…');
  try {
    const data = await api('/api/chat', {sessionId:state.sessionId, ...pending});
    const expectedProvider = state.cfg.mockMode ? 'mock' : state.cfg.provider;
    if (data.provider !== expectedProvider || data.model !== state.cfg.model || data.requestId !== pending.requestId) {
      throw new Error('A origem da resposta mudou. Interrompa esta sessão e avise o responsável; não misture MOCK e LLM.');
    }
    // Only complete exchanges enter the visible log, history and counter.
    state.histories[round].push({role:'user',content:message},{role:'assistant',content:data.reply});
    addMsg('user', message);
    addMsg('assistant', data.reply);
    state.counts[round] = data.count;
    $('#msg-count').textContent = data.count;
    input.value = '';
    state.pending = null;
    status();
  } catch (err) {
    // A disconnected client cannot know whether the server already committed
    // the turn. Resolve that same ID before allowing edits or round changes.
    pending.uncertain ||= !err.definitive;
    status(err.message + (pending.uncertain ? ' Para recuperar este envio sem duplicá-lo, clique em Tentar novamente antes de alterar o texto.' : ''), true);
  } finally {
    state.busy = false;
    updateChatControls();
    if (!input.disabled) input.focus();
  }
};

$('#end-round-btn').onclick = () => {
  if ($('#end-round-btn').disabled) return;
  status();
  $$('.post-scale').forEach(x => { x.value = '4'; x.nextElementSibling.textContent = '4/7'; });
  $('#post-title').textContent=`Avalie sua experiência com ${companionLabel(state.round)}.`;
  $('#post-interpretation').value='';
  $('#context-evaluation').hidden = !state.script;
  $('#seeking-field').hidden = Boolean(state.script);
  if (state.script) {
    for (const { key } of state.cfg.contextCase.criteria) $('#context-' + key).value = '';
  }
  $$('input[name="seeking"]').forEach(x=>x.checked=false);
  show('#screen-post');
};

$$('.post-scale').forEach(input => {
  input.oninput=()=> input.nextElementSibling.textContent=`${input.value}/7`;
});

action('#post-btn', async () => {
  const interpretation=$('#post-interpretation').value.trim();
  if (!interpretation) return status('Registre sua interpretação após a conversa.', true);
  const seeking=$('input[name="seeking"]:checked')?.value || 'nao_respondeu';
  const scales={}; $$('.post-scale').forEach(x=>scales[x.dataset.key]=Number(x.value));
  const data = { interpretation, seeking, ...scales };
  if (state.script) {
    data.context = Object.fromEntries(state.cfg.contextCase.criteria.map(({ key }) => [key, $('#context-' + key).value]));
    if (Object.values(data.context).some(value => !value)) return status('Avalie os três itens sobre a conversa.', true);
  }
  await recordEvent('post_round', data, state.round);
  if (state.script) state.contextRatings[state.round] = data.context;
  state.readings[state.round] = interpretation;
  if (state.round===1) {
    startRound(2);
  } else show('#screen-final');
});

action('#finish-btn', async () => {
  const preferred = $('#preferred').value;
  const reflective = $('#reflective').value;
  if (!preferred || !reflective) return status('Selecione sua preferência e indique qual conversa fez você refletir.', true);
  await recordEvent('final_comparison', {
    preferred,
    reflective,
    comment: $('#final-comment').value.trim(),
    repetition: $('#repetition').value || null,
    newConcern: $('#new-concern').value || null
  });
  const { order } = await api('/api/finish', { sessionId: state.sessionId });
  window.CompanionReview.render($('#review'), {
    scenario: state.scenario,
    readings: [state.readings.initial, state.readings[1], state.readings[2]],
    order,
    portraits: state.scenario.custom ? [portraitFor(1), portraitFor(2)] : undefined,
    histories: [state.histories[1], state.histories[2]]
  });
  state.completedOrder = order;
  if (state.script) renderContextRatings(order);
  show('#screen-done');
});

function renderContextRatings(order) {
  const { el, append, styles } = window.CompanionReview;
  const root = $('#context-results');
  const { criteria, ratings } = state.cfg.contextCase;
  const grid = el('div', 'reply-grid');
  for (const [index, condition] of order.entries()) {
    const card = append(el('article', 'reply-card'), el('h3', '', companionLabel(index + 1) + ' · ' + styles[condition].name));
    for (const { key, label } of criteria) {
      append(card, el('p', '', label + ' ' + ratings[state.contextRatings[index + 1][key]]));
    }
    append(grid, card);
  }
  root.textContent = '';
  append(root, el('h2', '', 'Sua avaliação do contexto'), grid);
  root.hidden = false;
}

action('#download-session', () => {
  if (!state.completedOrder) return;
  window.CompanionReview.downloadConversations({
    title: state.script ? 'Companion Lab · Comparação de contexto' : 'Companion Lab · Conversas da sessão',
    mode: $('#chat-mode').textContent,
    scenario: state.scenario.text,
    histories: [state.histories[1], state.histories[2]],
    order: state.completedOrder,
    filename: 'companion-lab-conversas.txt'
  });
});

init().catch(err => status(`${err.message} Recarregue a página para tentar carregar a configuração.`, true));
