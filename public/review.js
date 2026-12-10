'use strict';

window.CompanionReview = (() => {
  const letters = ['A', 'B'];
  const styles = {
    referencia: { name: 'Referência', description: 'Usa as instruções do companheiro questionador.' },
    contextual: { name: 'Com roteiro de contexto', description: 'Usa o mesmo estilo e um roteiro para examinar mudanças, restrições e ações viáveis.' },
    validante: { name: 'Validante', description: 'Acompanha como a situação foi vivida e o que importa para a pessoa.' },
    questionador: { name: 'Questionador', description: 'Examina o que sustenta uma leitura e o que ainda pode ser esclarecido.' }
  };
  const markers = [
    { id: 'considerou', label: 'Levou a mensagem em conta' },
    { id: 'outra-leitura', label: 'Trouxe outra leitura' },
    { id: 'repetiu', label: 'Repetiu uma ideia' },
    { id: 'supos', label: 'Supôs algo' }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, className, action) {
    const node = el('button', className, text);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  function append(parent, ...children) {
    for (const child of children) parent.appendChild(child);
    return parent;
  }

  function group(className, label) {
    const node = el('div', className);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', label);
    return node;
  }

  function companionHeading(index, path, style) {
    const heading = el('div', 'reply-head');
    const avatar = el('span', 'companion-mark');
    avatar.setAttribute('aria-hidden', 'true');
    append(avatar, el('span', 'companion-letter', letters[index]));
    if (path) {
      const illustration = el('img', 'companion-portrait');
      illustration.src = path;
      illustration.alt = '';
      append(avatar, illustration);
    }
    const label = append(el('div'), el('h3', '', 'Companheiro ' + letters[index]));
    if (style) append(label, el('p', 'profile-label', style.name), el('p', 'profile-description', style.description));
    return append(heading, avatar, label);
  }

  // On a narrow screen, show one card at a time and keep the selector above the pair.
  function replyBoard(id, initialSide, onSide) {
    const container = el('div', 'reply-board');
    const grid = el('div', 'reply-grid switchable-replies');
    grid.setAttribute('id', id);
    const controls = group('segment mobile-companion-switch', 'Qual resposta mostrar');
    const announcement = el('p', 'sr-only');
    announcement.setAttribute('role', 'status');
    let side = initialSide === 1 ? 1 : 0;
    const buttons = letters.map((letter, index) => {
      const toggle = button('Companheiro ' + letter, 'segment-button', () => {
        if (index === side) return;
        setSide(index);
        onSide(index);
        announcement.textContent = 'Mostrando a resposta do Companheiro ' + letter + '.';
      });
      toggle.setAttribute('aria-controls', id);
      return toggle;
    });
    append(controls, ...buttons);
    append(container, controls, announcement, grid);
    setSide(side);
    return { container, grid, setSide };

    function setSide(index) {
      side = index;
      grid.setAttribute('data-show', letters[index]);
      buttons.forEach((toggle, position) => toggle.setAttribute('aria-pressed', String(position === index)));
    }
  }

  function toExchanges(history) {
    const exchanges = [];
    for (let i = 0; i + 1 < history.length; i += 2) {
      const [user, companion] = [history[i], history[i + 1]];
      if (user.role === 'user' && companion.role === 'assistant') {
        exchanges.push({ message: user.content, reply: companion.content });
      }
    }
    return exchanges;
  }

  function render(root, { scenario, readings, notes = [], order, histories, portraits, workshop = false,
    saved = {}, onChange = () => {} }) {
    root.textContent = '';
    const exchanges = histories.map(toExchanges);
    const count = Math.max(...exchanges.map(round => round.length));
    const marked = new Map();
    exchanges.forEach((round, index) => round.forEach((_, exchangeIndex) => {
      const key = index + ':' + exchangeIndex;
      const savedIds = Array.isArray(saved.marks?.[key]) ? saved.marks[key] : [];
      marked.set(key, new Set(markers.filter(marker => savedIds.includes(marker.id)).map(marker => marker.id)));
    }));
    let turn = Number.isInteger(saved.turn) && saved.turn >= 0 && saved.turn < count ? saved.turn : 0;
    let side = saved.side === 1 ? 1 : 0;
    let portrait = typeof saved.portrait === 'boolean' ? saved.portrait : Boolean(portraits);

    const trail = el('section', 'surface review-trail');
    append(trail, el('h2', '', 'Sua leitura em três momentos'));
    const trailGrid = el('div', 'reading-grid');
    ['Antes das conversas', 'Depois de A', 'Depois de B'].forEach((label, index) => {
      const entry = el('article', 'reading-item');
      append(entry, el('h3', '', label), el('p', '', readings[index] || 'Sem leitura registrada.'));
      if (notes[index]?.trim()) append(entry, el('p', 'reading-note', notes[index]));
      append(trailGrid, entry);
    });
    append(trail, trailGrid);

    const desk = el('section', 'surface review-desk');
    const reference = append(el('details', 'disclosure review-scenario'),
      el('summary', '', 'Relembrar a situação'), el('p', '', scenario.text));
    const turnControls = group('segment turn-controls', 'Escolher troca');
    const announcement = el('p', 'sr-only');
    announcement.setAttribute('role', 'status');
    const messageLabel = workshop ? 'Mensagem do exemplo' : 'Sua mensagem';
    const sharedMessage = el('div', 'shared-message');
    const board = replyBoard('review-comparison', side, index => {
      side = index;
      save();
    });
    const marks = el('section', 'review-marks');
    marks.setAttribute('id', 'review-marks');
    const appearance = el('details', 'disclosure appearance');
    const appearanceOptions = group('segment', 'Aparência dos companheiros');
    const symbolButton = button('Símbolos', 'segment-button', () => changeAppearance(false));
    const portraitButton = button('Retrato ilustrado', 'segment-button', () => changeAppearance(true));
    append(appearanceOptions, symbolButton, portraitButton);
    append(appearance, el('summary', '', 'O mesmo texto parece diferente com um rosto?'),
      el('p', '', 'Experimente as duas apresentações e repare se muda sua impressão de quem respondeu.'), appearanceOptions);
    append(desk, el('h2', '', 'Respostas lado a lado'), reference, turnControls,
      announcement, sharedMessage, board.container, marks, appearance);
    append(root, trail, desk);

    const turnButtons = Array.from({ length: count }, (_, index) => {
      const toggle = button('Troca ' + (index + 1), 'segment-button', () => {
        if (index !== turn) selectTurn(index, side);
      });
      toggle.setAttribute('aria-controls', 'review-comparison');
      return toggle;
    });
    append(turnControls, ...turnButtons);

    function getMarks() {
      return [...marked.entries()].flatMap(([key, flags]) => {
        if (!flags.size) return [];
        const [index, exchangeIndex] = key.split(':').map(Number);
        const labels = markers.filter(marker => flags.has(marker.id)).map(marker => marker.label);
        return [{ index, exchangeIndex, labels }];
      });
    }

    function save() {
      const marks = Object.fromEntries([...marked.entries()].filter(([, flags]) => flags.size)
        .map(([key, flags]) => [key, [...flags]]));
      onChange({ turn, side, portrait, marks }, getMarks());
    }

    function paintAppearance() {
      board.grid.classList.toggle('with-portraits', portrait);
      symbolButton.setAttribute('aria-pressed', String(!portrait));
      portraitButton.setAttribute('aria-pressed', String(portrait));
    }

    function changeAppearance(enabled) {
      portrait = enabled;
      paintAppearance();
      save();
    }

    function renderMarked() {
      marks.textContent = '';
      append(marks, el('h3', '', 'Minhas marcações'));
      const entries = getMarks();
      if (entries.length) {
        const list = el('ul', 'mark-list');
        for (const { index, exchangeIndex, labels } of entries) {
          const jump = button(letters[index] + ' · troca ' + (exchangeIndex + 1), 'button-text', () => {
            selectTurn(exchangeIndex, index);
            turnButtons[turn].focus();
          });
          append(list, append(el('li'), jump, el('span', '', labels.join(' · '))));
        }
        append(marks, list);
      } else {
        append(marks, el('p', 'muted', 'Toque em uma marcação abaixo da resposta para poder voltar a ela.'));
      }
      append(marks, el('p', 'muted', workshop
        ? 'Suas marcações ficam nesta aba, se o navegador permitir.'
        : 'Suas marcações ficam nesta página durante a sessão.'));
    }

    function messageBox(message) {
      return append(el('div', 'reply-message'), el('p', 'eyebrow', messageLabel), el('p', '', message));
    }

    function card(index, shared) {
      const article = el('article', 'reply-card');
      article.setAttribute('data-companion', letters[index]);
      append(article, companionHeading(index, portraits?.[index] || root.dataset.portrait, styles[order[index]]));
      const exchange = exchanges[index][turn];
      if (!exchange) return append(article, el('p', 'muted', 'Essa conversa terminou antes desta troca.'));
      if (!shared) append(article, messageBox(exchange.message));
      append(article, el('blockquote', 'reply-text', exchange.reply));

      const flags = marked.get(index + ':' + turn);
      const controls = group('mark-options', 'Marcar a resposta do Companheiro ' + letters[index]);
      for (const marker of markers) {
        const toggle = button(marker.label, 'segment-button mark-chip', () => {
          if (flags.has(marker.id)) flags.delete(marker.id);
          else flags.add(marker.id);
          toggle.setAttribute('aria-pressed', String(flags.has(marker.id)));
          renderMarked();
          save();
        });
        toggle.setAttribute('aria-pressed', String(flags.has(marker.id)));
        append(controls, toggle);
      }
      return append(article, el('p', 'mark-caption', 'O que a resposta fez?'), controls);
    }

    function selectTurn(index, selectedSide) {
      turn = index;
      side = selectedSide;
      renderTurn();
      announcement.textContent = 'Troca ' + (turn + 1) + ' de ' + count + '. Respostas atualizadas.';
      save();
    }

    function renderTurn() {
      turnButtons.forEach((toggle, index) => toggle.setAttribute('aria-pressed', String(index === turn)));
      sharedMessage.textContent = '';
      board.grid.textContent = '';
      const [a, b] = exchanges.map(round => round[turn]);
      const shared = Boolean(a && b && a.message === b.message);
      if (shared) append(sharedMessage, messageBox(a.message));
      if (count) append(board.grid, card(0, shared), card(1, shared));
      else append(board.grid, el('p', 'muted', 'Não há trocas para rever.'));
      board.setSide(side);
      paintAppearance();
      renderMarked();
    }

    renderTurn();
    return { getMarks };
  }

  function downloadConversations({ title, mode, scenario, histories, order, filename }) {
    const lines = [title, mode, '', 'Situação fictícia', scenario];
    histories.forEach((history, index) => {
      lines.push('', 'Companheiro ' + letters[index] + ' · ' + styles[order[index]].name);
      history.forEach(({ role, content }, position) => {
        if (role === 'user') lines.push('', 'Troca ' + (Math.floor(position / 2) + 1));
        lines.push((role === 'user' ? 'Você' : 'Companheiro ' + letters[index]) + ': ' + content);
      });
    });
    const file = new Blob(['\ufeff', lines.join('\r\n'), '\r\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = el('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  }

  return { render, el, append, button, group, companionHeading, replyBoard, styles, downloadConversations };
})();
