(() => {
  const MAX = 100;
  const MAX_ATTEMPTS = 7;
  const form = document.querySelector('#guess-form');
  const input = document.querySelector('#guess');
  const submit = document.querySelector('#submit');
  const message = document.querySelector('#message');
  const promptRow = document.querySelector('.prompt-row');
  const range = document.querySelector('#range');
  const attempts = document.querySelector('#attempt-count');
  const rangeFill = document.querySelector('#range-fill');
  const history = document.querySelector('#history');
  const historyCount = document.querySelector('#history-count');
  const restart = document.querySelector('#restart');

  let secret;
  let low;
  let high;
  let used;
  let finished;

  function plural(number, one, few, many) {
    const mod100 = number % 100;
    if (mod100 >= 11 && mod100 <= 14) return many;
    const mod10 = number % 10;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }

  function startRound() {
    secret = Math.floor(Math.random() * MAX) + 1;
    low = 1;
    high = MAX;
    used = 0;
    finished = false;
    attempts.textContent = '0';
    range.textContent = '01 — 100';
    rangeFill.style.width = '100%';
    message.textContent = 'Введи число от 1 до 100';
    promptRow.className = 'prompt-row';
    history.innerHTML = '<li class="empty">Здесь появятся твои попытки<span>—</span></li>';
    historyCount.textContent = '0 ЗАПИСЕЙ';
    input.disabled = false;
    submit.disabled = false;
    input.value = '';
    input.min = '1';
    input.max = String(MAX);
    restart.hidden = true;
    input.focus();
  }

  function addEntry(value, text, state) {
    if (history.querySelector('.empty')) history.innerHTML = '';
    const item = document.createElement('li');
    item.className = state;
    const guess = document.createElement('span');
    guess.textContent = `ПОПЫТКА ${String(used).padStart(2, '0')}  /  ${String(value).padStart(2, '0')}`;
    const result = document.createElement('span');
    result.className = 'result';
    result.textContent = text;
    item.append(guess, result);
    history.prepend(item);
    historyCount.textContent = `${used} ${plural(used, 'ЗАПИСЬ', 'ЗАПИСИ', 'ЗАПИСЕЙ')}`;
  }

  function finish(text, success) {
    finished = true;
    message.textContent = text;
    promptRow.className = `prompt-row ${success ? 'success' : 'error'}`;
    input.disabled = true;
    submit.disabled = true;
    restart.hidden = false;
    restart.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (finished) return;
    const value = Number(input.value);
    if (!Number.isInteger(value) || value < low || value > high) {
      message.textContent = `Нужно число из текущего диапазона ${low}–${high}`;
      promptRow.className = 'prompt-row error';
      input.focus();
      return;
    }

    used += 1;
    attempts.textContent = String(used);
    if (value === secret) {
      addEntry(value, 'ШЛЮЗ ОТКРЫТ', 'correct');
      finish(`Верно! Код найден за ${used} ${plural(used, 'ход', 'хода', 'ходов')}.`, true);
      return;
    }

    if (value < secret) {
      low = value + 1;
      addEntry(value, 'КОД ВЫШЕ ↑', 'high');
      message.textContent = 'Код выше. Сузь диапазон и попробуй снова.';
    } else {
      high = value - 1;
      addEntry(value, 'КОД НИЖЕ ↓', 'low');
      message.textContent = 'Код ниже. Сузь диапазон и попробуй снова.';
    }

    const remaining = Math.max(0, high - low + 1);
    range.textContent = remaining ? `${String(low).padStart(2, '0')} — ${String(high).padStart(2, '0')}` : '—';
    rangeFill.style.width = `${Math.max(2, remaining / MAX * 100)}%`;
    input.min = String(low);
    input.max = String(high);
    input.value = '';
    promptRow.className = 'prompt-row';

    if (used >= MAX_ATTEMPTS) {
      finish(`Попытки закончились. Код был ${secret}.`, false);
    } else {
      input.focus();
    }
  });

  restart.addEventListener('click', startRound);
  startRound();
})();
