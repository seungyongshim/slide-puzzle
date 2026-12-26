const $ = id => document.getElementById(id);
const board = $('board');
const PICTURES = THEME.pictures;
// 그림 카드. 마지막은 그림 없이 숫자만 (value -1)
function addCard(p, i, checked) {
  const label = document.createElement('label');
  label.className = 'choice';
  label.title = p ? p.name : '숫자만';
  label.innerHTML = `<input type="radio" name="picture" value="${i}" ${checked ? 'checked' : ''}>` +
    `<span class="card">${p ? `<img src="${p.src}" alt="">` : '숫자'}</span>`;
  if (p) label.querySelector('img').alt = p.name;
  $('pictures').appendChild(label);
  return label;
}
PICTURES.forEach((p, i) => addCard(p, i, i === 0));
addCard(null, -1, false);
const picked = name => Number(document.querySelector(`input[name=${name}]:checked`).value);

function showPicture() {
  const p = PICTURES[picked('picture')];
  board.classList.toggle('picture', !!p);
  $('info').hidden = !p;
  $('numberOption').hidden = !p;
  if (!p) return;
  const url = globalThis.location ? new URL(p.src, location.href).href : p.src;
  board.style.setProperty('--image', `url("${url}")`);
  $('title').textContent = p.name;
  if (!p.source) {
    $('credit').textContent = p.note;
    return;
  }
  const license = p.licenseUrl ? `<a href="${p.licenseUrl}" target="_blank" rel="noopener">${p.license}</a>` : p.license;
  $('credit').innerHTML = `<a href="${p.source}" target="_blank" rel="noopener">원본</a>` +
    `${p.artist ? ' · ' + p.artist : ''} · ${license} · ${p.edit}`;
}

// 소리는 파일 없이 Web Audio로 만든다. 브라우저 정책상 첫 조작 때 켜진다
let audio;
function tone(freq, { at = 0, length = .12, type = 'sine', volume = .15, to = freq } = {}) {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!$('sound').checked || !Context) return;
  audio ??= new Context();
  if (audio.state !== 'running') audio.resume();
  const start = audio.currentTime + at;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(.001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}
const sounds = {
  slide: () => tone(320, { to: 140, length: .09, type: 'triangle', volume: .25 }),
  home: () => { tone(880, { at: .08 }); tone(1320, { at: .14, length: .18 }); },
  blocked: () => tone(110, { length: .12, type: 'square', volume: .06 }),
  shuffle: () => { for (let i = 0; i < 6; i++) tone(250 + i * 60, { at: i * .04, length: .05, type: 'triangle' }); },
  win: () => THEME.win.forEach((f, i) =>
    tone(f, { at: .15 + i * .13, length: i === 5 ? .6 : .18, type: THEME.wave, volume: .22 })),
};

const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function animate(element, frames, options) {
  if (!calm()) element?.animate?.(frames, options);
}
const pop = tile => animate(tile.firstChild,
  [{ filter: 'brightness(1)', scale: 1 }, { filter: 'brightness(1.7)', scale: 1.1 }, { filter: 'brightness(1)', scale: 1 }],
  { duration: 320, delay: 80, easing: 'ease-out' });
const shake = tile => animate(tile.firstChild,
  [0, -6, 6, -4, 4, 0].map(x => ({ translate: x + 'px' })), { duration: 250 });

function confetti() {
  if (calm() || !document.body) return;
  const colors = THEME.confetti;
  for (let i = 0; i < 120; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[i % colors.length];
    document.body.appendChild(piece);
    piece.animate([
      { transform: 'translate(0, 0) rotate(0)' },
      { transform: `translate(${Math.random() * 160 - 80}px, 110vh) rotate(${Math.random() * 1080}deg)` },
    ], { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'ease-in', fill: 'backwards' })
      .onfinish = () => piece.remove();
  }
}

let doneTimer;
let n, cells, tiles, moves, startedAt, timer, solved;

// cells[위치] = 타일 번호, 0은 빈칸
function isSolvable(a) {
  const nums = a.filter(v => v);
  let inversions = 0;
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] > nums[j]) inversions++;
  if (n % 2) return inversions % 2 === 0;
  const blankRowFromBottom = n - Math.floor(a.indexOf(0) / n);
  return (inversions + blankRowFromBottom) % 2 === 1;
}

const isSolved = () => cells.every((v, i) => v === (i + 1) % (n * n));

function shuffle() {
  do {
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
  } while (!isSolvable(cells) || isSolved());
}

// 기록 저장이 막힌 브라우저에서도 게임은 동작해야 한다
function loadBest() {
  try { return JSON.parse(localStorage.getItem(THEME.storage + n)); } catch { return null; }
}
function saveBest(record) {
  try { localStorage.setItem(THEME.storage + n, JSON.stringify(record)); } catch {}
}
const formatRecord = r => r ? `${r.moves}회 / ${r.time}초` : '-';
const elapsed = () => startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;

function newGame() {
  n = picked('size');
  cells = Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
  shuffle();
  clearInterval(timer);
  clearTimeout(doneTimer);
  document.querySelectorAll?.('.confetti').forEach(c => c.remove());
  moves = 0; startedAt = 0; solved = false;
  board.style.setProperty('--n', n);
  board.innerHTML = '';
  board.classList.remove('done');
  board.classList.toggle('numbers', $('numbers').checked);
  showPicture();
  tiles = [];
  for (let v = 1; v < n * n; v++) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.innerHTML = `<span>${v}<small>${v}</small></span>`;
    // 이 타일이 완성 그림에서 차지하는 부분
    tile.firstChild.style.backgroundPosition =
      `${(v - 1) % n / (n - 1) * 100}% ${Math.floor((v - 1) / n) / (n - 1) * 100}%`;
    tile.dataset.value = v;
    board.appendChild(tile);
    tiles[v] = tile;
  }
  $('result').hidden = true;
  $('time').textContent = 0;
  $('best').textContent = formatRecord(loadBest());
  render();
  // 새 판이 깔리는 효과
  for (let i = 0; i < cells.length; i++) if (cells[i]) animate(tiles[cells[i]].firstChild,
    [{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1 }],
    { duration: 250, delay: i * 18, easing: 'ease-out', fill: 'backwards' });
}

function render() {
  cells.forEach((v, i) => {
    if (!v) return;
    tiles[v].style.transform = `translate(${(i % n) * 100}%, ${Math.floor(i / n) * 100}%)`;
    tiles[v].classList.toggle('home', v === i + 1);
  });
  $('moves').textContent = moves;
}

// 빈칸과 같은 줄에 있는 타일을 누르면 그 사이의 타일이 한꺼번에 밀린다
function slide(index) {
  if (solved) return;
  let blank = cells.indexOf(0);
  const sameRow = Math.floor(index / n) === Math.floor(blank / n);
  const sameCol = index % n === blank % n;
  if (index === blank) return;
  if (!(sameRow || sameCol)) {
    sounds.blocked();
    shake(tiles[cells[index]]);
    return;
  }

  if (!startedAt) {
    startedAt = Date.now();
    timer = setInterval(() => $('time').textContent = elapsed(), 250);
  }
  const step = (sameRow ? 1 : n) * Math.sign(index - blank);
  const arrived = []; // 이번 이동으로 제자리에 온 타일
  while (blank !== index) {
    cells[blank] = cells[blank + step];
    if (cells[blank] === blank + 1) arrived.push(cells[blank]);
    cells[blank + step] = 0;
    blank += step;
    moves++;
  }
  render();
  sounds.slide();
  arrived.forEach(v => pop(tiles[v]));
  if (isSolved()) finish();
  else if (arrived.length) sounds.home();
}

function finish() {
  solved = true;
  // 마지막 타일이 미끄러져 들어간 뒤에 축하한다
  doneTimer = setTimeout(() => {
    board.classList.add('done');
    confetti();
    doneTimer = setTimeout(() => $('result').hidden = false, 900);
  }, 300);
  sounds.win();
  clearInterval(timer);
  const record = { moves, time: elapsed() };
  $('time').textContent = record.time;
  const best = loadBest();
  const isBest = !best || record.moves < best.moves ||
    (record.moves === best.moves && record.time < best.time);
  if (isBest) saveBest(record);
  $('best').textContent = formatRecord(isBest ? record : best);
  $('message').textContent = `${formatRecord(record)}${isBest ? ' · 최고 기록!' : ''}`;
}

// 방향은 타일이 움직이는 방향: 왼쪽 = 빈칸 오른쪽의 타일이 왼쪽으로
function move(direction) {
  const blank = cells.indexOf(0);
  const row = Math.floor(blank / n), col = blank % n;
  if (direction === 'left' && col < n - 1) slide(blank + 1);
  if (direction === 'right' && col > 0) slide(blank - 1);
  if (direction === 'up' && row < n - 1) slide(blank + n);
  if (direction === 'down' && row > 0) slide(blank - n);
}

document.addEventListener('keydown', e => {
  if (e.target.type === 'radio' || !e.key.startsWith('Arrow')) return;
  e.preventDefault();
  move(e.key.slice(5).toLowerCase());
});

let pointer = null;
board.addEventListener('pointerdown', e => {
  const tile = e.target.closest('.tile');
  pointer = { x: e.clientX, y: e.clientY, value: tile && Number(tile.dataset.value) };
  board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointerup', e => {
  if (!pointer) return;
  const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  } else if (pointer.value) {
    slide(cells.indexOf(pointer.value));
  }
  pointer = null;
});
board.addEventListener('pointercancel', () => pointer = null);
// 키보드(Tab + Enter/Space)로 타일을 누른 경우
board.addEventListener('click', e => {
  const tile = e.target.closest('.tile');
  if (tile && e.detail === 0) slide(cells.indexOf(Number(tile.dataset.value)));
});

function restart() {
  newGame();
  sounds.shuffle();
}
for (const id of ['restart', 'again']) $(id).addEventListener('click', restart);
function choose(input) {
  input.checked = true;
  input.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  restart();
}
$('next').addEventListener('click', () => {
  const next = (picked('picture') + 1) % PICTURES.length;
  choose(document.querySelector(`input[name=picture][value="${next}"]`));
});

// 내 사진: 이 기기 안에서만 정사각형으로 잘라 쓴다. 저장하거나 전송하지 않는다
$('upload')?.addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(side, 1200);
    canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side,
      0, 0, canvas.width, canvas.height);
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .9));
    const picture = { name: '내 사진', src: URL.createObjectURL(blob), note: '이 기기에서만 보이며 업로드되지 않습니다.' };
    const index = PICTURES.push(picture) - 1;
    choose(addCard(picture, index, false).querySelector('input'));
  } catch {
    alert('사진을 열 수 없습니다. JPG나 PNG 파일을 골라 주세요.');
  }
});
$('close').addEventListener('click', () => $('result').hidden = true);
for (const id of ['pictures', 'levels'])
  $(id).addEventListener('change', e => { e.target.blur(); restart(); });
$('numbers').addEventListener('change', e => { board.classList.toggle('numbers', e.target.checked); e.target.blur(); });
try { $('sound').checked = localStorage.getItem('slide-sound') !== 'off'; } catch {}
$('sound').addEventListener('change', e => {
  try { localStorage.setItem('slide-sound', e.target.checked ? 'on' : 'off'); } catch {}
  sounds.home();
  e.target.blur();
});
newGame();
