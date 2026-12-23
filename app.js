const app = document.querySelector('#app');
const panel = document.querySelector('#panel');
const toolbar = document.querySelector('#toolbar');
const art = {
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 4.6C5 3.3 6.4 2.5 7.5 3.1l13 7.5a1.6 1.6 0 0 1 0 2.8l-13 7.5C6.4 21.5 5 20.7 5 19.4Z"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  rounds: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9a2.7 2.7 0 1 1 4.2 2.24c-1 .61-1.6 1.06-1.6 2.26M12 17v-.25"/>',
  music: '<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="5.8" cy="17.8" rx="3.2" ry="2.7"/><ellipse cx="17.8" cy="15.8" rx="3.2" ry="2.7"/>',
  gift: '<rect x="2" y="8" width="20" height="4" rx="1"/><path d="M4 12v9h16v-9M12 8v13M12 8H8a3 3 0 1 1 3-4zm0 0h4a3 3 0 1 0-3-4z"/>',
  food: '<path d="M3 3v5a4 4 0 0 0 8 0V3M7 3v18M20 3a9 10 0 0 0-5 9v2h5m0-11v18"/>',
  film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 4v16M18 4v16M2 9h4m-4 6h4M18 9h4m-4 6h4M6 12h12"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  speaker: '<path d="M11 4 5.8 9H2v6h3.8l5.2 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 4 5.8 9H2v6h3.8l5.2 5zM16 9l6 6m0-6-6 6"/>',
  home: '<path d="m2 11 10-9 10 9m-17-3v13h5v-7h4v7h5V8"/>',
  bulb: '<path d="M9 17v-1C9 14 5 13 5 9a7 7 0 0 1 14 0c0 4-4 5-4 7v1zM10 21h4"/>',
  pen: '<path d="M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1zm10-10 4 4"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  trophy: '<path d="M6 3h12v5a6 7 0 0 1-12 0zm0 2H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v6m-5 0h10"/>',
  out: '<path d="M14 4h6v6m0-6-9 9M10 5H4v15h15v-6"/>',
};
const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${art[name]}</svg>`;
const holly = '<img class="holly" src="assets/holly.svg" alt="">';
const primary = (action, label, symbol = 'next') =>
  `<button class="btn primary" data-action="${action}">${label} ${icon(symbol)}</button>`;
const secondary = (action, label, symbol) =>
  `<button class="btn secondary" data-action="${action}">${icon(symbol)} ${label}</button>`;
const small = (action, label, symbol) =>
  `<button class="circle" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
const label = value => `<div class="eyebrow">${value}</div>`;
const medallion = symbol => `<span class="medallion">${icon(symbol)}</span>`;

// The question and marking sections share the same data, but are separated by
// an explicit button. Arrow keys alone can never cross into the answer section.
const slides = [{ kind: 'home' }];
for (const [r, round] of rounds.entries()) {
  slides.push({ kind: 'intro', r });
  round.questions.forEach((_, q) => slides.push({ kind: 'question', r, q }));
}
const pencilsDown = slides.push({ kind: 'finish' }) - 1;
rounds.forEach((round, r) => round.questions.forEach((_, q) => slides.push({ kind: 'answer', r, q })));
const results = slides.push({ kind: 'results' }) - 1;
slides.push({ kind: 'tiebreak' }, { kind: 'solution' });
let position = 0;
let chimes = true;
let playing = false;

function drawToolbar() {
  const fullscreen = document.fullscreenElement;
  toolbar.innerHTML = `<button class="nav-link" data-action="${position ? 'rounds' : 'help'}">${position ? icon('rounds') + ' Rounds' : icon('help') + ' How to play'}</button>
    <div class="tools">
      ${position ? small('help', 'How to play', 'help') : ''}
      ${small('chimes', chimes ? 'Mute round chimes' : 'Enable round chimes', chimes ? 'speaker' : 'mute')}
      ${document.fullscreenEnabled ? small('fullscreen', fullscreen ? 'Exit full screen' : 'Full screen', fullscreen ? 'shrink' : 'expand') : ''}
    </div>`;
}

function cover() {
  return `<section class="cover">
    <div class="crest">${holly}</div>
    <h1><span class="eyebrow">Coombes Family</span><span class="title">Christmas Quiz</span></h1>
    <div class="stats"><span>${rounds.length} rounds</span><span>${total} questions</span><span>30–45 min</span></div>
    <div class="actions">
      <button class="btn primary" data-action="next">${icon('play')} Start quiz</button>
      ${secondary('rounds', 'View rounds', 'rounds')}
    </div>
  </section>`;
}

function intro(round, r) {
  return `<section class="centre">
    ${medallion(round.icon)}${label('Round ' + (r + 1) + ' of ' + rounds.length)}
    <h1>${round.title}</h1>
    <p>${round.intro}</p>
    <div class="actions">${secondary('prev', 'Back', 'back')}${primary('next', 'Start round')}</div>
  </section>`;
}

function questionText(round, item) {
  if (round.type === 'picture') return 'Which Christmas film is this?';
  if (round.type === 'tune') {
    if (!item.artist) return 'Can you name this carol?';
    return item.duet ? 'Name the song and both singers' : 'Name the song and artist';
  }
  return item.ask;
}

function tuneScore(item) {
  if (!item.artist) return '1 point for the title';
  return '1 point for the title · 1 for ' + (item.duet ? 'both singers' : 'the artist');
}

function watchUrl(item) {
  return 'https://www.youtube.com/watch?v=' + item.video + '&amp;t=' + (item.start || 0) + 's';
}

function player(item) {
  const begin = item.start || 0;
  const params = new URLSearchParams({ start: begin, end: item.end, rel: 0, playsinline: 1, autoplay: 1 });
  return `<div class="player">
    <iframe title="${item.artist || item.by}" src="https://www.youtube-nocookie.com/embed/${item.video}?${params}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <div class="under">
      <button data-action="replay" class="text-btn">${icon('play')} Replay clip</button>
      <a href="${watchUrl(item)}" target="_blank" rel="noopener">Open YouTube ${icon('out')}</a>
    </div>
  </div>`;
}

function media(round, item, marking) {
  if (round.type === 'picture') return `<img src="assets/${item.image}" class="picture" alt="${item.alt}">`;
  if (round.type === 'tune' && !marking) {
    return `<div class="tune">
        <div class="wave" aria-hidden="true">${Array.from({length: 39}, (_, i) =>
          `<i style="--height:${Math.round(10 + (Math.sin(i * 3.6) + 2) * (1 - Math.abs(i-19)/21) * 29)}%; --delay:-${i*0.137}s"></i>`).join('')}</div>
        <button class="btn gold" data-action="tune">${icon('play')} Play tune</button>
      </div>`;
  }
  if (item.video && (round.type === 'video' || marking)) {
    const videoButton = location.protocol === 'file:' ?
      `<a class="btn gold" href="${watchUrl(item)}" target="_blank" rel="noopener">${icon('out')} Open YouTube</a>
       <p class="local">For video on this screen, use the hosted site or launch Start Quiz.cmd.</p>` :
      `<button class="btn gold" data-action="replay">${icon('play')} ${marking ? 'Play on YouTube' : 'Play clip'}</button>`;
    return `<div id="clip" class="clip">
      <span class="track">${icon('music')} ${item.by || 'Original recording'}</span>
      ${videoButton}
    </div>`;
  }
  return '';
}
function question(round, r, q, marking) {
  const item = round.questions[q];
  const last = q + 1 === round.questions.length;
  let nextTitle = 'Next question';
  if (marking) nextTitle = last ? (r === rounds.length - 1 ? 'Total scores' : 'Next round') : 'Next answer';
  else if (last) nextTitle = r === rounds.length - 1 ? 'Finish quiz' : 'Next round';
  const extra = !marking && (item.hint || item.backup);
  const counter = `${marking ? 'Answer' : 'Question'} ${q + 1} of ${round.questions.length}`;
  const markers = round.questions.map((_, n) =>
    `<button aria-label="${marking ? 'Answer' : 'Question'} ${n+1}" class="dot ${n < q ? 'past' : ''}" ${n === q ? 'aria-current="step"' : ''} data-go="${position - q + n}"></button>`).join('');
  return `<section class="slide ${round.type} ${marking ? 'marking' : ''}">
    <div class="kicker">${icon(round.icon)} Round ${r+1} <b>·</b> ${round.title}</div>
    <div class="content">
      <div class="copy">
        ${label(counter)}
        ${marking ? `${round.type === 'tune' ? '' : `<p class="prompt">${item.ask || 'Name the film'}</p>`}
          <h1 class="answer">${item.answer}</h1>
          ${item.artist ? `<p class="artist">${item.artist}</p>` : ''}
          ${item.accept ? `<p class="accept">Also accept ${item.accept}</p>` : ''}` :
          `<h1>${questionText(round, item)}</h1>`}
        ${round.type === 'tune' ? `<p class="tune-score">${tuneScore(item)}</p>` : ''}
        ${extra ? `<button class="text-btn clue" data-action="clue">${icon('bulb')} ${item.hint ? 'Show hint' : 'No video? Show choices'}</button>` : ''}
      </div>
      ${media(round, item, marking)}
    </div>
    <nav class="controls" aria-label="Quiz">
      ${secondary('prev', 'Back', 'back')}
      <div class="steps">${markers}</div>
      ${primary('next', nextTitle)}
    </nav>
  </section>`;
}

function endSlide(kind) {
  let symbol, heading, detail, buttons, kicker;
  if (kind === 'finish') {
    symbol = 'pen';
    kicker = 'All ' + total + ' questions complete';
    heading = 'Pens down!';
    detail = 'Swap sheets. Give one point per question, plus one for each correct artist in Round 2. For the duet, both names earn one point together. Total your score out of ' + totalPoints + '.';
    buttons = secondary('prev', 'Back', 'back') + primary('mark', 'Reveal answers');
  } else if (kind === 'results') {
    symbol = 'trophy';
    kicker = 'Out of ' + totalPoints + ' points';
    heading = 'Who won?';
    detail = 'Add up the five rounds and crown your Christmas champions. Level on points? There’s one last question.';
    buttons = secondary('prev', 'Back', 'back') + primary('next', 'Tie-breaker') + secondary('home', 'Finish', 'home');
  } else {
    const solution = kind === 'solution';
    symbol = 'trophy';
    kicker = solution ? 'Tie-breaker answer' : 'Tie-breaker';
    heading = solution ? tie.answer : 'Closest guess wins';
    detail = solution ? tie.detail : tie.ask;
    buttons = secondary('prev', 'Back', 'back') + (solution ? primary('home', 'Finish', 'home') : primary('solution', 'Reveal answer'));
  }
  return `<section class="centre">${medallion(symbol)}${label(kicker)}
    <h1>${heading}</h1>
    <p>${detail}</p><div class="actions">${buttons}</div></section>`;
}

function go(index) {
  if (!slides[index]) return;
  panel.close();
  bells.stop();
  playing = false;
  position = index;
  const { kind, r, q } = slides[index];
  const round = rounds[r];
  document.body.dataset.scene = kind;
  drawToolbar();
  if (kind === 'home') app.innerHTML = cover();
  else if (kind === 'intro') app.innerHTML = intro(round, r);
  else if (kind === 'question' || kind === 'answer') app.innerHTML = question(round, r, q, kind === 'answer');
  else app.innerHTML = endSlide(kind);
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (chimes && ['intro', 'finish', 'results'].includes(kind)) {
    bells.play({notes: kind === 'intro' ? 'C5 E5 G5:2' : 'G E5 C5 E5 G5:3', bpm: 300});
  }
}

function dialog(title, body) {
  panel.innerHTML = `<div class="dialog-head"><h2 id="panel-title">${title}</h2>${small('close', 'Close', 'close')}</div>${body}`;
  panel.showModal();
  panel.scrollTop = 0;
}

function menu() {
  const marking = position > pencilsDown;
  const target = marking ? 'answer' : 'intro';
  const list = rounds.map((round, r) => {
    const at = slides.findIndex(s => s.r === r && s.kind === target);
    return `<button class="round-link" data-go="${at}">
        ${icon(round.icon)}<span><small>Round ${r + 1} · ${round.questions.length} questions · ${roundPoints(round)} points</small>${round.title}</span>${icon('next')}
      </button>`;
  });
  dialog(marking ? 'Marking rounds' : 'The rounds',
    `<div class="rounds">${list.join('')}</div>
     <div class="menu-links">
       ${position ? '<button class="text-btn" data-action="home">' + icon('home') + ' Home</button>' : ''}
       <button class="text-btn" data-go="${marking ? results : pencilsDown}">${marking ? 'Total scores' : 'Go to marking'} ${icon('next')}</button>
     </div>`);
}

function help() {
  dialog('How to play', `<div class="guide">
    <p>Get into teams and grab a pen and paper. There are ${total} questions across ${rounds.length} rounds, worth ${totalPoints} points in all.</p>
    <p>Score one point per question. In Round 2, score an extra point for naming the artist of each modern hit. For the duet, you need both names.</p>
    <p>Use the buttons or <kbd>←</kbd> <kbd>→</kbd> to move between questions. Select a dot to revisit a question. Use <kbd>F</kbd> for full screen.</p>
    <p>Turn up the TV for the two music rounds. The bells play locally. YouTube needs internet, with backup choices if a video won’t play.</p>
    <p>After the last question, swap sheets and select <strong>Reveal answers</strong>. There’s a tie-breaker if you need it.</p>
    <a class="text-btn" href="print.html" target="_blank" rel="noopener">${icon('pen')} Printable team sheet ${icon('out')}</a>
  </div>`);
}

function toggleTune(item, button) {
  const done = () => {
    playing = false;
    button.innerHTML = icon('play') + ' Replay tune';
    button.closest('.tune').classList.remove('playing');
  };
  if (playing) { bells.stop(); done(); return; }
  if (!bells.play(item, done)) {
    dialog('Audio unavailable', '<p>Please try a browser with Web Audio support, such as Chrome or Edge.</p>');
    return;
  }
  playing = true;
  button.innerHTML = icon('stop') + ' Stop tune';
  button.closest('.tune').classList.add('playing');
}

async function fullScreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    dialog('Full screen', '<p>Use the full screen option in your browser menu.</p>');
  }
}

function advance() {
  if (!['finish', 'tiebreak', 'solution'].includes(slides[position].kind)) go(position + 1);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-go')) return go(Number(button.dataset.go));
  const { r, q } = slides[position];
  const item = rounds[r]?.questions[q];
  switch (button.dataset.action) {
    case 'home': go(0); break;
    case 'next': advance(); break;
    case 'prev': go(position - 1); break;
    case 'mark': go(pencilsDown + 1); break;
    case 'solution': go(results + 2); break;
    case 'help': help(); break;
    case 'rounds': menu(); break;
    case 'close': panel.close(); break;
    case 'fullscreen': fullScreen(); break;
    case 'chimes':
      chimes = !chimes;
      if (!playing) {
        if (chimes) bells.play({ notes: 'C5 E5 G5:2', bpm: 300 });
        else bells.stop();
      }
      drawToolbar();
      break;
    case 'clue': dialog(item.hint ? 'Film hint' : 'Backup choices', `<p>${item.hint || item.backup}</p>`); break;
    case 'tune': toggleTune(item, button); break;
    case 'replay': document.querySelector('#clip').innerHTML = player(item); break;
  }
});
document.addEventListener('fullscreenchange', drawToolbar);
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || panel.open || event.repeat) return;
  switch (event.key.toLowerCase()) {
    case 'arrowright': advance(); break;
    case 'arrowleft': go(position - 1); break;
    case 'f': if (document.fullscreenEnabled) fullScreen(); break;
    default: return;
  }
  event.preventDefault();
});

// Soft snowfall is purely decorative. Keep the centre of the illustration quiet.
for (let i = 0; i < 64; i++) {
  const flake = document.createElement('i');
  flake.style.cssText = `left:${Math.random() * 100}%;width:${1 + Math.random()*3.5}px;animation-duration:${11 + Math.random()*22}s;animation-delay:-${Math.random()*35}s;opacity:${.18 + Math.random()*.58}`;
  document.querySelector('#sky').append(flake);
}
go(0);
