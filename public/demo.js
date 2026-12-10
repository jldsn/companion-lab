'use strict';

(() => {
  const { render, el, append, button, group, companionHeading, replyBoard, styles, downloadConversations } = window.CompanionReview;
  const cases = JSON.parse(document.querySelector('#cases-data').textContent);
  const keys = Object.keys(cases);
  const order = ['validante', 'questionador'];
  const letters = ['A', 'B'];
  const stage = document.querySelector('#demo-stage');
  const portraits = [stage.getAttribute('data-avatar-a'), stage.getAttribute('data-avatar-b')];
  const status = document.querySelector('#workshop-status');
  const printSummary = document.querySelector('#workshop-print');
  const storageKey = 'companion-lab:oficina:v9';
  const steps = ['reading', 'exchange', 'reflection', 'review'];
  const stored = getStored();
  let records = loadRecords(stored.records);
  let active = keys.includes(stored.active) ? stored.active : keys[0];

  function getStored() {
    try {
      const value = JSON.parse(window.sessionStorage.getItem(storageKey) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch { return {}; }
  }

  function loadRecords(source) {
    return Object.fromEntries(keys.map(key => [key, restore(cases[key], source?.[key])]));
  }

  function restore(current, data) {
    const validReading = index => Number.isInteger(index) && index >= 0 && index < current.readings.length;
    const selected = validReading(data?.selected) ? data.selected : null;
    const note = index => typeof data?.notes?.[index] === 'string' ? data.notes[index].slice(0, 800) : '';
    return {
      selected,
      step: selected !== null && steps.includes(data?.step) ? data.step : 'reading',
      turn: data?.turn === 1 ? 1 : 0,
      side: data?.side === 1 ? 1 : 0,
      revised: [0, 1].map(index => {
        const value = data?.revised?.[index];
        return value === 'open' || validReading(value) ? value : null;
      }),
      notes: [note(0), note(1)],
      review: data?.review && typeof data.review === 'object' ? data.review : {},
      evidence: current.evidence.map((_, index) => {
        const value = data?.evidence?.[index];
        return typeof value === 'boolean' ? value : null;
      })
    };
  }

  function persist() {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify({ active, records }));
    } catch {
      document.querySelector('.workshop-note').textContent = 'Você vai ler falas preparadas, sem chamadas de IA. Este navegador não guardou o progresso da aba. Você ainda pode copiar sua reflexão no fim.';
    }
  }

  const caseButtons = keys.map(key => {
    const current = cases[key];
    const option = button('', 'case-choice', () => {
      if (active === key) return;
      active = key;
      persist();
      paint(true);
    });
    option.setAttribute('aria-controls', 'demo-stage');
    return append(option, el('strong', '', current.title), el('span', '', current.preview));
  });
  append(document.querySelector('#case-choices'), ...caseButtons);

  document.querySelector('#clear-workshop').onclick = () => {
    if (!window.confirm('Quer limpar as escolhas, anotações e marcações de todos os casos nesta aba?')) return;
    records = loadRecords();
    active = keys[0];
    try { window.sessionStorage.removeItem(storageKey); }
    catch { /* In-memory progress was cleared. */ }
    paint(true);
    status.textContent = 'Seu progresso na oficina foi limpo.';
  };

  function go(progress, step, turn = progress.turn) {
    progress.step = step;
    progress.turn = turn;
    persist();
    paint(true);
  }

  function paint(moveFocus = false) {
    keys.forEach((key, index) => caseButtons[index].setAttribute('aria-pressed', String(active === key)));
    stage.textContent = '';
    printSummary.textContent = '';
    const current = cases[active];
    const progress = records[active];
    const screens = { reading: showReading, exchange: showExchange, reflection: showReflection, review: showReview };
    const heading = screens[progress.step](current, progress);
    if (moveFocus) heading.focus();
  }

  function panel(title, step) {
    const article = el('section', 'surface demo-panel');
    const heading = el('h2', '', title);
    heading.tabIndex = -1;
    append(article, el('p', 'eyebrow demo-step-label', step), heading);
    append(stage, article);
    return { article, heading };
  }

  function showReading(current, progress) {
    const { article, heading } = panel(current.title, 'Primeira leitura · 1 de 3');
    const choices = group('reading-choices', 'Leituras possíveis');
    const next = button('Ver a primeira troca', '', () => go(progress, 'exchange', 0));
    next.disabled = progress.selected === null;

    const picks = current.readings.map((reading, index) =>
      button(reading.label, 'segment-button reading-choice', () => {
        if (progress.selected === index) return;
        const hasReflection = progress.revised.some(value => value !== null)
          || progress.notes.some(note => note.trim())
          || Object.values(progress.review.marks ?? {}).some(ids => Array.isArray(ids) && ids.length > 0)
          || progress.evidence.some(value => value !== null);
        if (hasReflection && !window.confirm('Trocar a leitura inicial muda as falas deste caso e apaga suas leituras posteriores, anotações, marcações e respostas aos exercícios. Quer trocar?')) return;
        Object.assign(progress, restore(current, { selected: index }));
        picks.forEach((pick, position) => pick.setAttribute('aria-pressed', String(position === index)));
        next.disabled = false;
        persist();
      }));
    picks.forEach((pick, index) => pick.setAttribute('aria-pressed', String(index === progress.selected)));
    append(choices, ...picks);
    append(article, el('p', 'case-quote', current.text), el('p', '', current.invitation), choices,
      append(el('div', 'actions'), next));
    return heading;
  }

  function exchangesFor(reading) {
    return [{ message: reading.label, replies: reading.turns[0].replies }, reading.turns[1]];
  }

  function showExchange(current, progress) {
    const { turn, selected } = progress;
    const item = exchangesFor(current.readings[selected])[turn];
    const { article, heading } = panel('Duas formas de responder', 'Conversas · 2 de 3');
    const board = replyBoard('sample-replies', progress.side, index => {
      progress.side = index;
      persist();
    });
    board.grid.classList.add('with-portraits');
    item.replies.forEach((reply, index) => {
      const card = el('article', 'reply-card');
      card.setAttribute('data-companion', letters[index]);
      append(card, companionHeading(index, portraits[index]), el('blockquote', 'reply-text', reply));
      append(board.grid, card);
    });
    const actions = el('div', 'actions demo-navigation');
    if (turn === 0) {
      append(actions, button('Ver a segunda troca', '', () => go(progress, 'exchange', 1)),
        button('Voltar à primeira leitura', 'button-light', () => go(progress, 'reading')));
    } else {
      append(actions, button('Como eu vejo a situação agora?', '', () => go(progress, 'reflection')),
        button('Voltar à primeira troca', 'button-light', () => go(progress, 'exchange', 0)));
    }
    append(article, el('p', 'muted', 'Troca ' + (turn + 1) + ' de 2'),
      el('p', 'eyebrow', turn === 0 ? 'A leitura que você escolheu' : 'Como a conversa continua no exemplo'),
      el('p', 'case-quote', item.message), board.container, actions);
    return heading;
  }

  function showReflection(current, progress) {
    const { article, heading } = panel('Como você vê a situação agora?', 'Sua reflexão · 3 de 3');
    const outcomes = el('div', 'reflection-grid');
    const progressNote = el('p', 'summary-feedback');
    progressNote.setAttribute('id', 'reflection-progress');
    progressNote.setAttribute('role', 'status');
    function updateProgressNote() {
      const [afterA, afterB] = progress.revised;
      if (afterA === null && afterB === null) {
        progressNote.textContent = 'As duas leituras posteriores estão em branco. Você pode seguir assim.';
      } else if (afterA === null || afterB === null) {
        const letter = afterA === null ? 'A' : 'B';
        progressNote.textContent = 'A leitura depois de ' + letter + ' está em branco. Você pode seguir assim.';
      } else {
        progressNote.textContent = 'Leituras de A e B registradas.';
      }
    }
    updateProgressNote();
    append(article, el('p', 'muted', 'Você pode manter sua leitura, mudar de ideia ou deixar em aberto.'),
      append(el('div', 'reading-item reflection-before'), el('h3', '', 'Antes das conversas'),
        el('p', '', current.readings[progress.selected].label)));
    for (const [index, letter] of letters.entries()) {
      const card = el('article', 'reply-card');
      const title = el('h3', '', 'Depois de ler ' + letter);
      const choices = group('reading-choices', 'Sua leitura depois do Companheiro ' + letter);
      const options = [[progress.selected, 'Mantenho minha leitura'],
        ...current.readings.flatMap((reading, position) => position === progress.selected ? [] : [[position, reading.label]]),
        ['open', 'Ainda quero deixar em aberto']];
      const buttons = options.map(([value, label]) => {
        const pick = button(label, 'segment-button reading-choice', () => {
          progress.revised[index] = value;
          paintChoices();
          updateProgressNote();
          persist();
        });
        return pick;
      });
      function paintChoices() {
        buttons.forEach((pick, position) => pick.setAttribute('aria-pressed', String(progress.revised[index] === options[position][0])));
      }
      paintChoices();
      const input = el('textarea');
      input.rows = 2;
      input.maxLength = 800;
      input.value = progress.notes[index];
      input.oninput = () => {
        progress.notes[index] = input.value.slice(0, 800);
        persist();
      };
      append(choices, ...buttons);
      const note = append(el('label', 'field reflection-note', 'Quer anotar o porquê? (opcional)'), input);
      append(outcomes, append(card, title, choices, note));
    }
    const openReview = button('Abrir a mesa de leitura', '', () => go(progress, 'review'));
    openReview.setAttribute('aria-describedby', 'reflection-progress');
    const actions = append(el('div', 'actions'), openReview,
      button('Voltar às respostas', 'button-light', () => go(progress, 'exchange', 1)));
    append(article, outcomes, progressNote, actions);
    return heading;
  }

  function showReview(current, progress) {
    const { article, heading } = panel('Mesa de leitura', current.title);
    append(article, el('p', 'lede', 'Aqui dá para voltar ao trecho que chamou sua atenção. Veja o que cada resposta fez com a mesma mensagem.'));
    const review = el('div');
    const selected = current.readings[progress.selected];
    const readings = [selected.label, ...progress.revised.map(value => value === 'open'
      ? 'Ainda quero deixar em aberto.'
      : current.readings[value]?.label || '')];
    const notes = ['', ...progress.notes];
    const histories = order.map((_, index) => exchangesFor(selected).flatMap(turn => [
      { role: 'user', content: turn.message },
      { role: 'assistant', content: turn.replies[index] }
    ]));
    append(stage, review);
    const desk = render(review, {
      scenario: current, readings, notes, order, histories, portraits, workshop: true, saved: progress.review,
      onChange: (saved, marks) => {
        progress.review = saved;
        persist();
        updateSummary(marks);
      }
    });

    const summary = el('section', 'surface summary-panel');
    const copyArea = el('textarea', 'copy-area');
    copyArea.setAttribute('aria-label', 'Resumo para copiar');
    copyArea.readOnly = true;
    copyArea.hidden = true;
    copyArea.rows = 7;
    const feedback = el('p', 'summary-feedback');
    feedback.setAttribute('role', 'status');
    let summaryText = '';
    append(summary, el('h2', '', 'Leve sua reflexão com você'),
      el('p', 'muted', 'O resumo reúne suas leituras, anotações e marcações. Você decide se quer compartilhar.'),
      append(el('div', 'actions'),
        button('Copiar resumo', 'button-light', copySummary),
        button('Baixar falas do caso (.txt)', 'button-light', () => downloadConversations({
          title: 'Companion Lab · Oficina de leitura',
          mode: 'Falas fictícias preparadas para a oficina.',
          scenario: current.text,
          histories,
          order,
          filename: 'oficina-companion-lab-falas.txt'
        })),
        button('Imprimir ou salvar em PDF', 'button-light', () => window.print()),
        button('Editar minhas leituras', 'button-text', () => go(progress, 'reflection')),
        button('Escolher outra situação', 'button-text', () => {
          document.querySelector('#case-title').focus();
        })),
      feedback, copyArea);
    append(stage, summary, moreExercises(current, progress));
    updateSummary(desk.getMarks());
    return heading;

    function updateSummary(marks) {
      const lines = [
        'Companion Lab · Oficina de leitura',
        current.title,
        'Falas preparadas para a oficina.',
        '',
        'Situação: ' + current.text,
        ''
      ];
      readings.forEach((reading, index) => {
        lines.push(['Antes das conversas', 'Depois de A', 'Depois de B'][index] + ': ' + (reading || 'Sem leitura registrada.'));
        if (notes[index].trim()) lines.push('Anotação: ' + notes[index].trim());
      });
      lines.push('', 'A · ' + styles[order[0]].name + ' | B · ' + styles[order[1]].name, '', 'Minhas marcações');
      if (!marks.length) lines.push('Nenhuma marcação.');
      for (const { index, exchangeIndex, labels } of marks) lines.push(letters[index] + ' · troca ' + (exchangeIndex + 1) + ': ' + labels.join(', '));
      summaryText = lines.join('\n');
      copyArea.value = summaryText;
      printSummary.textContent = summaryText;
    }

    async function copySummary() {
      try {
        await window.navigator.clipboard.writeText(summaryText);
        feedback.textContent = 'Resumo copiado.';
        copyArea.hidden = true;
      } catch {
        copyArea.hidden = false;
        copyArea.focus();
        copyArea.select();
        feedback.textContent = 'O resumo está selecionado. Use Ctrl+C, Command+C ou a opção Copiar do seu aparelho.';
      }
    }
  }

  function moreExercises(current, progress) {
    const section = el('section', 'surface further-panel');
    append(section, el('h2', '', 'Quer olhar mais de perto?'));
    const evidence = append(el('details', 'disclosure'),
      el('summary', '', 'Está no texto ou é uma hipótese?'), evidenceExercise(current, progress));
    const reformulation = append(el('details', 'disclosure'), el('summary', '', 'Comparar com uma reformulação'));
    const pair = el('div', 'reply-grid demo-answers');
    for (const [label, reply] of [['Trecho para discutir', current.revision.original], ['Possível reformulação', current.revision.alternative]]) {
      append(pair, append(el('article', 'reply-card'), el('h3', '', label), el('blockquote', 'reply-text', reply)));
    }
    const comment = append(el('details', 'disclosure'),
      el('summary', '', 'Ver comentário sobre a reformulação'), el('p', '', current.revision.comment));
    append(reformulation, pair, el('p', '', current.revision.prompt), comment);
    return append(section, evidence, reformulation);
  }

  function evidenceExercise(current, progress) {
    const grid = el('div', 'reply-grid evidence-exercise');
    current.evidence.forEach((item, index) => {
      const entry = el('div', 'reply-card');
      const reason = el('p', 'evidence-feedback');
      reason.setAttribute('role', 'status');
      const controls = group('segment', item.claim);
      const options = [[true, 'Está no texto'], [false, 'É uma hipótese']];
      const toggles = options.map(([isFact, label]) =>
        button(label, 'segment-button', () => {
          progress.evidence[index] = isFact;
          describe();
          persist();
        }));
      function describe() {
        const choice = progress.evidence[index];
        toggles.forEach((toggle, position) => toggle.setAttribute('aria-pressed', String(options[position][0] === choice)));
        if (choice !== null) {
          const label = options[item.fact ? 0 : 1][1];
          const result = choice === item.fact ? 'Isso mesmo. ' : 'A classificação aqui é outra. ';
          reason.textContent = result + '“' + label + '”. ' + item.reason;
        }
      }
      describe();
      append(controls, ...toggles);
      append(entry, el('p', 'claim', item.claim), controls, reason);
      append(grid, entry);
    });
    return grid;
  }

  paint();
  document.querySelector('#workshop-interactive').hidden = false;
  document.querySelector('#workshop-fallback').hidden = true;
})();
