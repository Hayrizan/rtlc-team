(() => {
  'use strict';
  const COMMANDS = {
    HELP: ['ПОМОЩЬ', 'СПРАВКА', '?'],
    ABOUT: ['О НАС', 'О ПРОЕКТЕ', 'ИНФО'],
    TEAM: ['КОМАНДА', 'СОСТАВ'],
    CATALOG: ['КАТАЛОГ', 'ИГРЫ'],
    EDITOR: ['РЕДАКТОР'],
    GAME: ['ИГРА', 'АРКАДА'],
    EXIT: ['ВЫХОД', 'ЗАКРЫТЬ'],
  };
  const WORDS = window.RTLC_I18N?.en ? ['FILM','LINE','WORDS'] : ['КАДР', 'РЕПЛИКА', 'ПЕРЕВОД'];
  const DECOYS = window.RTLC_I18N?.en ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] : [...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ'];
  const LANES = 5;
  let dialog, output, input, scrollBox, gameSlot, game, opener;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fx = (name) => window.RTLC_SOUND?.fx(name);

  function node(tag, name, content) {
    const el = document.createElement(tag);
    if (name) el.className = 'term-' + name;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function button(label, fn, name = 'button') {
    const el = node('button', name, label);
    el.type = 'button';
    el.addEventListener('click', fn);
    return el;
  }

  function item(label, href) {
    const li = node('li');
    if (href) {
      const a = node('a', 'link', label);
      a.href = href;
      a.addEventListener('click', close);
      li.append(a);
    } else li.textContent = label;
    return li;
  }

  function entry(content, className = 'entry') {
    const block = node('div', className);
    if (typeof content === 'string') block.textContent = content;
    else block.append(content);
    output.append(block);
    while (output.childElementCount > 34) output.firstElementChild.remove();
    scrollBox.scrollTop = scrollBox.scrollHeight;
  }

  function records(kind) {
    const data = kind === 'catalog' ? window.RTLC_DATA?.projects : window.RTLC_DATA?.team;
    const list = node('ul', 'records');
    if (Array.isArray(data)) {
      for (const record of data) {
        if (kind === 'catalog' && record?.title) {
          list.append(item([record.title, record.status].filter(Boolean).join(' · '),
            record.id != null ? '#game/' + encodeURIComponent(String(record.id)) : null));
        }
        if (kind === 'team' && record?.name) {
          list.append(item([record.name, record.role].filter(Boolean).join(' · ')));
        }
      }
    }
    const group = node('div');
    if (list.childElementCount) group.append(list);
    else group.append(node('p', null, 'Записей в этом разделе пока нет.'));
    const a = node('a', 'link', kind === 'catalog' ? 'Открыть каталог' : 'Открыть раздел команды');
    a.href = '#' + kind;
    a.addEventListener('click', close);
    group.append(a);
    return group;
  }

  function run(raw) {
    const value = raw.trim().replace(/\s+/g, ' ');
    if (!value) return;
    fx('key');
    input.value = '';
    entry('> ' + value, 'echo');
    const key = value.toUpperCase();
    const command = Object.keys(COMMANDS).find((cmd) => cmd === key || COMMANDS[cmd].includes(key));
    switch (command) {
      case 'HELP': {
        const list = node('ul', 'records');
        const descriptions = {
          HELP: 'показать команды',
          ABOUT: 'узнать, что такое RTLC TEAM',
          TEAM: 'посмотреть команду',
          CATALOG: 'открыть список переводов',
          EDITOR: 'открыть редактор каталога',
          GAME: 'запустить секретную аркаду',
          EXIT: 'закрыть терминал',
        };
        for (const [cmd, description] of Object.entries(descriptions)) {
          list.append(item(window.RTLC_I18N?.en ? cmd + ': ' + window.RTLC_I18N.translate(description) : cmd + ' / ' + COMMANDS[cmd][0] + ': ' + description));
        }
        entry(list);
        break;
      }
      case 'ABOUT':
        entry('RTLC TEAM делает фанатские переводы игр на русский. Этот терминал спрятан в рабочей комнате команды.');
        break;
      case 'TEAM':
        entry(records('team'));
        break;
      case 'EDITOR':
        location.assign(new URL('editor.html',document.baseURI));
        return;
      case 'CATALOG':
        entry(records('catalog'));
        break;
      case 'GAME':
        showGame();
        return;
      case 'EXIT':
        close();
        return;
      default:
        entry('Неизвестная команда. Введи HELP или ПОМОЩЬ.');
    }
    if (!game) input.focus({ preventScroll: true });
  }

  function build() {
    dialog = node('dialog', 'dialog');
    dialog.setAttribute('aria-labelledby', 'term-title');
    const panel = node('div', 'shell');
    const header = node('header', 'header');
    const stamp = node('div', 'stamp');
    stamp.append(node('span', 'label', 'СЕРВИСНЫЙ РЕЖИМ'));
    const title = node('h2', 'title', 'Терминал RTLC TEAM');
    title.id = 'term-title';
    stamp.append(title);
    header.append(stamp, button('Закрыть', close));
    const surface = node('div', 'surface');
    scrollBox = node('section', 'scroll');
    scrollBox.setAttribute('aria-label', 'Вывод терминала');
    scrollBox.tabIndex = 0;
    output = node('div', 'log');
    output.setAttribute('role', 'log');
    output.setAttribute('aria-label', 'История команд');
    output.setAttribute('aria-relevant', 'additions');
    scrollBox.append(output);
    const shortcuts = node('div', 'shortcuts');
    shortcuts.setAttribute('role', 'group');
    shortcuts.setAttribute('aria-label', 'Быстрые команды');
    for (const [cmd, aliases] of Object.entries(COMMANDS)) {
      if (cmd !== 'EDITOR') shortcuts.append(button(window.RTLC_I18N?.en ? cmd : aliases[0], () => run(cmd)));
    }
    const form = node('form', 'form');
    const prompt = node('label', 'prompt', '>');
    prompt.htmlFor = 'term-command';
    prompt.setAttribute('aria-hidden', 'true');
    input = node('input', 'command');
    input.id = 'term-command';
    input.setAttribute('aria-label', 'Команда терминала');
    input.setAttribute('autocapitalize', 'none');
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.maxLength = 100;
    input.placeholder = 'Введи команду…';
    const submit = node('button', 'button', 'Ввод');
    submit.type = 'submit';
    form.append(prompt, input, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      run(input.value);
    });
    surface.append(scrollBox, shortcuts, form);
    gameSlot = node('section', 'game');
    gameSlot.setAttribute('aria-label', 'Аркада «Ловец реплик»');
    gameSlot.hidden = true;
    panel.append(header, surface, gameSlot);
    dialog.append(panel);
    document.body.append(dialog);

    dialog.addEventListener('close', () => {
      hideGame(false);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
      opener = null;
    });
  }

  function open(source) {
    if (!dialog) build();
    if (dialog.open) return;
    opener = source instanceof HTMLElement ? source : document.activeElement;
    output.replaceChildren();
    input.value = '';
    dialog.showModal();
    entry('Связь установлена. Набери HELP или выбери команду ниже.');
    input.focus({ preventScroll: true });
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  function hideGame(restoreFocus = true) {
    if (game) game.destroy();
    game = null;
    if (gameSlot) {
      gameSlot.hidden = true;
      gameSlot.replaceChildren();
    }
    if (restoreFocus && dialog.open) input.focus({ preventScroll: true });
  }

  function showGame() {
    if (game) {
      game.focus();
      return;
    }
    gameSlot.hidden = false;
    game = makeGame(gameSlot);
    game.focus();
  }

  function makeGame(section) {
    let frame = 0, last = 0, elapsed = 0, cursor = 2, word = 0, letter = 0, lives = 3;
    let mode = 'ready', tiles = [], prevTarget = -1;
    const heading = node('div', 'game-heading');
    const titleWrap = node('div');
    titleWrap.append(node('span', 'label', 'АРКАДА · 01'), node('h3', 'game-title', 'Ловец реплик'));
    heading.append(titleWrap, button('В терминал', () => hideGame()));
    const intro = node('p', 'game-intro',
      'У плёнки рассыпались субтитры. Поймай буквы в нужном порядке и собери три слова.');
    const hud = node('div', 'hud');
    const progress = node('span', 'progress'), reserve = node('span', 'reserve');
    hud.append(progress, reserve);
    const board = node('div', 'board');
    board.tabIndex = 0;
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Игровое поле');
    board.setAttribute('aria-describedby', 'term-game-controls');
    const lanes = node('div', 'lanes');
    const laneButtons = [], tokens = [];
    for (let n = 0; n < LANES; n++) {
      const lane = button('·', () => select(n), 'lane');
      lane.setAttribute('aria-label', 'Дорожка ' + (n + 1));
      lane.textContent = '';
      const token = node('span', 'token');
      token.setAttribute('aria-hidden', 'true');
      token.hidden = true;
      lane.append(token);
      lanes.append(lane);
      laneButtons.push(lane);
      tokens.push(token);
    }
    const sprite = node('div', 'sprite');
    sprite.setAttribute('aria-hidden', 'true');
    board.append(lanes, sprite);
    const controls = node('div', 'controls');
    const prev = button('←', () => move(-1));
    prev.setAttribute('aria-label', 'На одну дорожку влево');
    const next = button('→', () => move(1));
    next.setAttribute('aria-label', 'На одну дорожку вправо');
    const action = button('Начать', activate, 'action');
    controls.append(prev, action, next);
    const help = node('p', 'game-help');
    help.id = 'term-game-controls';
    const live = node('p', 'game-live');
    live.setAttribute('role', 'status');
    section.append(heading, intro, hud, board, controls, help, live);
    let statusPrefix = '', drawnCursor = -1;

    function stepMode() {
      return motion.matches;
    }

    function syncHints() {
      help.textContent = stepMode()
        ? 'Выбери дорожку стрелками, цифрами 1–5 или касанием. Пробел принимает букву.'
        : 'Стрелки, цифры 1–5 или касание дорожки перемещают курсор. Буква ловится у нижней черты. Пробел ставит игру на паузу.';
    }

    function select(n) {
      cursor = Math.max(0, Math.min(LANES - 1, n));
      drawCursor();
    }

    function move(delta) { select(cursor + delta); }

    function wave() {
      const wanted = WORDS[word][letter];
      const choices = DECOYS.filter((symbol) => symbol !== wanted);
      const positions = [0, 1, 2, 3, 4].filter((n) => n !== prevTarget);
      const target = positions[Math.floor(Math.random() * positions.length)];
      prevTarget = target;
      tiles = Array(LANES).fill('·');
      tiles[target] = wanted;
      const available = [0, 1, 2, 3, 4].filter((n) => n !== target);
      for (let i = 0; i < (word === 0 ? 2 : 3); i++) {
        const slot = available.splice(Math.floor(Math.random() * available.length), 1)[0];
        tiles[slot] = choices.splice(Math.floor(Math.random() * choices.length), 1)[0];
      }
      elapsed = 0;
      refresh();
    }

    function refresh() {
      const current = WORDS[word];
      progress.textContent = current
        ? `Слово ${word + 1}/${WORDS.length} · ${current.slice(0, letter)}${'·'.repeat(current.length - letter)} · цель: ${current[letter]}`
        : 'Все реплики восстановлены';
      reserve.textContent = 'Попытки: ' + lives;
      const actionLabel = {
        ready: 'Начать', play: stepMode() ? 'Принять' : 'Пауза', pause: 'Продолжить', end: 'Сыграть снова',
      };
      action.textContent = actionLabel[mode];
      for (const [n, lane] of laneButtons.entries()) {
        const value = tiles[n];
        tokens[n].textContent = value || '';
        tokens[n].hidden = !value || value === '·';
        lane.setAttribute('aria-label', `Дорожка ${n + 1}: ${value && value !== '·' ? value : 'пусто'}`);
      }
      const details = mode === 'play'
        ? `Лови «${current[letter]}».` + (stepMode() ? ' Дорожки: ' + tiles.map((tile, n) => `${n + 1}: ${tile === '·' ? 'пусто' : tile}`).join(', ') + '.' : '')
        : mode === 'pause' ? 'Пауза.' : '';
      live.textContent = [statusPrefix, details].filter(Boolean).join(' ');
      draw();
    }

    function draw() {
      const percent = stepMode() ? 37 : 4 + Math.min(1, elapsed / (3400 - word * 450)) * 73;
      board.style.setProperty('--term-drop', percent + '%');
      drawCursor();
    }

    function drawCursor() {
      if (drawnCursor === cursor) return;
      drawnCursor = cursor;
      sprite.style.left = `${cursor * 20 + 10}%`;
      for (const [n, lane] of laneButtons.entries()) {
        lane.setAttribute('aria-pressed', String(n === cursor));
      }
    }

    function land() {
      if (mode !== 'play') return;
      if (tiles[cursor] === WORDS[word][letter]) {
        fx('tap');
        letter++;
        statusPrefix = 'Буква на месте.';
        if (letter === WORDS[word].length) {
          statusPrefix = `Собрано: «${WORDS[word]}».`;
          word++;
          letter = 0;
        }
      } else {
        lives--;
        statusPrefix = 'Буква потеряна.';
        fx('key');
      }
      if (!lives || word === WORDS.length) {
        mode = 'end';
        cancelAnimationFrame(frame);
        tiles = [];
        statusPrefix = lives
          ? 'Победа! Все три слова собраны. Субтитры возвращаются на плёнку.'
          : 'Плёнка порвалась. Попробуй ещё раз.';
        if (lives) fx('win');
        refresh();
      } else {
        wave();
      }
    }

    function tick(now) {
      if (mode !== 'play' || stepMode()) return;
      if (last) elapsed += Math.min(70, now - last);
      last = now;
      if (elapsed >= 3400 - word * 450) land();
      else draw();
      if (mode === 'play') frame = requestAnimationFrame(tick);
    }

    function resume() {
      mode = 'play';
      last = 0;
      statusPrefix = '';
      refresh();
      if (!stepMode()) frame = requestAnimationFrame(tick);
    }

    function pause() {
      cancelAnimationFrame(frame);
      mode = 'pause';
      statusPrefix = '';
      refresh();
    }

    function activate() {
      if (mode === 'play') {
        if (stepMode()) land();
        else pause();
      } else if (mode === 'pause') resume();
      else {
        word = 0;
        letter = 0;
        lives = 3;
        cursor = 2;
        prevTarget = -1;
        statusPrefix = '';
        wave();
        resume();
        board.focus({ preventScroll: true });
      }
    }

    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      if (!['ArrowLeft', 'ArrowRight', '1', '2', '3', '4', '5', ' '].includes(key)) return;
      if (key === ' ' && event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      if (key === 'ArrowLeft') move(-1);
      else if (key === 'ArrowRight') move(1);
      else if (key === ' ') { if (!event.repeat) activate(); }
      else select(Number(key) - 1);
    }

    function checkVisibility() {
      if (document.hidden && mode === 'play') pause();
    }

    function motionChange() {
      if (mode === 'play') pause();
      syncHints();
      refresh();
    }

    section.addEventListener('keydown', keydown);
    document.addEventListener('visibilitychange', checkVisibility);
    motion.addEventListener('change', motionChange);
    syncHints();
    refresh();
    return {
      focus: () => (mode === 'ready' ? action : board).focus(),
      destroy: () => {
        cancelAnimationFrame(frame);
        section.removeEventListener('keydown', keydown);
        document.removeEventListener('visibilitychange', checkVisibility);
        motion.removeEventListener('change', motionChange);
      },
    };
  }

  window.RTLC_TERMINAL = { open, close };
})();
