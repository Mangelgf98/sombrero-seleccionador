'use strict';

const $ = id => document.getElementById(id);
const houses = [
  {
    name: 'Gryffindor', color: '#e56558', traits: 'Valor, determinación y audacia',
    message: 'Das el primer paso incluso cuando te tiemblan las piernas. Tu valor anima a los demás a seguirte.',
    story: 'El león de Gryffindor representa a quienes se atreven a defender lo que creen. En su sala común, tras el retrato de la Dama Gorda, siempre hay una aventura que contar junto al fuego.'
  },
  {
    name: 'Slytherin', color: '#48c599', traits: 'Ambición, ingenio y estrategia',
    message: 'Sabes lo que quieres y ves oportunidades donde otros ven obstáculos. Siempre tienes un plan en mente.',
    story: 'La serpiente de Slytherin representa a quienes saben elegir el momento de actuar. Desde su sala común, bajo el lago, se ven pasar las criaturas que habitan en sus profundidades.'
  },
  {
    name: 'Ravenclaw', color: '#63a6f2', traits: 'Curiosidad, creatividad y sabiduría',
    message: 'Una buena pregunta te entusiasma tanto como su respuesta. Tu curiosidad te lleva por caminos poco explorados.',
    story: 'El águila de Ravenclaw representa a las mentes curiosas e independientes. Para entrar en la torre de esta casa hay que resolver el acertijo que plantea una aldaba de bronce.'
  },
  {
    name: 'Hufflepuff', color: '#efbf54', traits: 'Lealtad, paciencia y justicia',
    message: 'Te fijas en quien se queda atrás y sabes cuándo hace falta echar una mano. Tu gente puede contar contigo.',
    story: 'El tejón de Hufflepuff representa a quienes cuidan de los demás y perseveran. Cerca de las cocinas, su sala común está llena de plantas, sillones y rincones bañados por el sol.'
  }
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let questions = [], answers = [], index = 0, pending, toastTimer;
const {roundSize} = Quiz;
const seen = new Set();
let remaining = [];
let resultCounts, resultOrder, resultUnits;
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const crest = id => '<span aria-hidden="true" class="crest house' + id + '"></span>';
const format = units => (units / 100).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' %';
const view = () => document.body.dataset.view;

function toast(message) {
  clearTimeout(toastTimer);
  $('notice').textContent = message;
  toastTimer = setTimeout(() => { $('notice').textContent = ''; }, 2800);
}

function show(name, focus) {
  document.body.dataset.view = name;
  for (const id of ['landing', 'play', 'result']) {
    const section = $(id);
    section.hidden = id !== (name === 'home' ? 'landing' : name);
    section.classList.toggle('appear', !section.hidden);
  }
  window.scrollTo(0, 0);
  $(focus).focus({preventScroll: true});
}

function dialog(title, html) {
  $('modalHeading').textContent = title;
  $('content').innerHTML = html;
  if (!$('modal').open) $('modal').showModal();
}
$('dismiss').onclick = () => $('modal').close();
$('modal').onclick = event => {
  const box = $('modal').getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) $('modal').close();
};

function houseButtons(parent, handler) {
  houses.forEach(({name}, id) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', name);
    button.innerHTML = crest(id);
    button.onclick = () => handler(id);
    parent.append(button);
  });
}
function guide(id) {
  dialog('Las cuatro casas', '<div class="tabs" role="group" aria-label="Casas"></div><div id="bio" aria-live="polite"></div>');
  const tabs = document.querySelector('.tabs');
  function select(chosen) {
    Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed', i === chosen));
    const {name, story, traits} = houses[chosen];
    $('bio').innerHTML = '<h3>' + name + '</h3><small>' + traits + '</small><p>' + story + '</p>';
    tone(392 + chosen * 49);
  }
  houseButtons(tabs, select);
  select(id);
}
houseButtons($('houses'), guide);
$('guide').onclick = () => guide(view() === 'result' ? resultOrder[0] : 0);
$('about').onclick = () => dialog('Sobre el test',
  '<p>Un proyecto de fans de <a href="https://github.com/Mangelgf98/sombrero-seleccionador" target="_blank" rel="noopener">Mangelgf98</a>, sin vinculación oficial con Harry Potter ni sus titulares.</p>' +
  '<p>Responde a 12 preguntas al azar de un total de 48. Si ninguna opción te encaja, pulsa «Cambiar pregunta». Al final puedes añadir otras 12 y ver el resultado de las 24 juntas.</p>' +
  '<p>Cada respuesta suma un punto a una casa. El redondeo puede variar una centésima para que el total sea el 100 %.</p>' +
  '<p>Las respuestas se calculan en tu dispositivo y se pierden al recargar la página. El enlace compartido contiene únicamente los cuatro recuentos. La web no recopila estadísticas de los resultados.</p>');

function clearHash() {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}
function home() {
  clearTimeout(pending);
  pending = null;
  clearHash();
  answers = [];
  questions = [];
  remaining = [];
  index = 0;
  show('home', 'title');
}
$('menu').onclick = home;
$('home').onclick = () => {
  if (pending) return;
  if (view() === 'play' && (answers.length || index)) {
    dialog('¿Volver al inicio?', '<p>Perderás las respuestas de este test.</p><button id="leave" class="primary">Volver al inicio</button><br><button class="subtle" id="stay">Seguir con el test</button>');
    $('leave').onclick = () => { $('modal').close(); home(); };
    $('stay').onclick = () => $('modal').close();
  } else home();
};

function begin() {
  clearHash();
  $('notice').textContent = '';
  remaining = Quiz.draw(seen);
  seen.clear();
  questions = remaining.splice(0, roundSize);
  answers = [];
  index = 0;
  chord([392, 493.88, 587.33]);
  renderQuestion();
  show('play', 'question');
}
$('start').onclick = $('again').onclick = begin;
$('extend').onclick = () => {
  if (questions.length !== roundSize || answers.length !== roundSize) return;
  questions.push(...remaining.splice(0, roundSize));
  index = roundSize;
  chord([493.88, 587.33, 659.25]);
  renderQuestion();
  show('play', 'question');
};

// Keep enough unseen questions to offer the full second round.
function canSwap() {
  return remaining.length > 2 * roundSize - questions.length;
}
$('swap').onclick = () => {
  if (pending || !canSwap() || view() !== 'play') return;
  questions[index] = remaining.shift();
  delete answers[index];
  tone(587.33);
  renderQuestion();
};

function renderQuestion() {
  const {text, options} = questions[index];
  seen.add(text);
  $('swap').hidden = !canSwap();
  $('counter').textContent = 'Pregunta ' + (index + 1) + ' de ' + questions.length;
  const track = document.querySelector('.track');
  track.setAttribute('aria-valuemax', questions.length);
  track.setAttribute('aria-valuenow', index + 1);
  track.firstElementChild.style.width = (index + 1) / questions.length * 100 + '%';
  $('question').textContent = text;
  $('back').querySelector('span').textContent = !index ? 'Menú' : index === roundSize ? 'Ver resultado' : 'Anterior';
  $('choices').replaceChildren();
  options.forEach(({text, house}, i) => {
    const button = document.createElement('button');
    button.className = 'option';
    const chosen = answers[index] === house;
    button.classList.toggle('selected', chosen);
    button.setAttribute('aria-pressed', chosen);
    const key = document.createElement('span');
    key.textContent = 'ABCD'[i];
    button.append(key, document.createTextNode(text));
    button.onclick = () => choose(button, house);
    $('choices').append(button);
  });
  if (!reduced.matches) {
    for (const el of [$('question'), $('choices')]) {
      el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    }
  }
  if (view() === 'play') {
    window.scrollTo(0,0);
    $('question').focus({preventScroll:true});
  }
}
function choose(button, house) {
  if (pending || view() !== 'play') return;
  for (const el of $('choices').children) {
    el.classList.toggle('selected', el === button);
    el.setAttribute('aria-pressed', el === button);
  }
  answers[index] = house;
  tone([392,440,493.88,587.33,659.25][index % 5]);
  pending = setTimeout(() => {
    pending = null;
    if (index + 1 < questions.length) {
      index++;
      renderQuestion();
    } else {
      finishRound();
    }
  }, reduced.matches ? 100 : 265);
}
function finishRound() {
  const counts = [0,0,0,0];
  answers.forEach(house => counts[house]++);
  renderResult(counts, false);
}
$('back').onclick = () => {
  if (pending) return;
  if (!index) { $('home').click(); return; }
  if (index === roundSize) {
    remaining.unshift(...questions.splice(roundSize));
    answers.length = roundSize;
    finishRound();
    return;
  }
  index--;
  renderQuestion();
};
document.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || $('modal').open || view() !== 'play') return;
  const key = event.key.toLowerCase();
  const i = ['a','b','c','d'].indexOf(key);
  if (i !== -1) $('choices').children[i].click();
  if (event.key === 'ArrowLeft') $('back').click();
});

function renderResult(counts, shared) {
  resultCounts = counts;
  const total = counts.reduce((a,b) => a+b,0);
  $('extend').hidden = shared || total !== roundSize;
  resultUnits = Quiz.percentages(counts);
  resultOrder = [0,1,2,3].sort((a,b) => counts[b] - counts[a]);
  const top = resultOrder.filter(i => counts[i] === counts[resultOrder[0]]);
  const tie = top.length > 1;
  $('winning').classList.toggle('multi', tie);
  $('winning').innerHTML = top.map(crest).join('');
  $('intro').textContent = (shared ? 'Resultado compartido' : 'Tu resultado') + ' · ' + total + ' preguntas';
  $('verdict').textContent = top.length === 4 ? 'Las cuatro casas' :
    new Intl.ListFormat('es').format(top.map(i => houses[i].name));
  $('verdict').classList.toggle('tie', tie);
  $('description').textContent = tie ?
    (top.length === 4 ? '¡Equilibrio perfecto! Un 25 % de cada casa.' : 'El Sombrero duda. Estas casas han empatado en el primer puesto.') :
    shared ? houses[top[0]].traits : houses[top[0]].message;
  $('ranking').innerHTML = resultOrder.map(i =>
    '<div class="row">' + crest(i) + '<span>' + houses[i].name + '</span><strong>' + format(resultUnits[i]) +
    '</strong><div class="bar"><div style="--house:' + houses[i].color + ';--value:' + resultUnits[i] / 100 + '%"></div></div></div>').join('');
  $('again').querySelector('span').textContent = shared ? 'Hacer mi test' : 'Repetir el test';
  show('result','verdict');
  if (!shared) chord([293.66,392,493.88,587.33,783.99]);
}

function resultUrl() {
  const base = location.protocol === 'file:' ? 'https://mangelgf98.github.io/sombrero-seleccionador/' :
    location.origin + location.pathname;
  return base + '#casas=' + resultCounts.join('-');
}
function readUrl() {
  clearTimeout(pending);
  pending = null;
  const match = /^#casas=(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})$/.exec(location.hash);
  const counts = match?.slice(1).map(Number);
  if (counts && [roundSize, 2 * roundSize].includes(counts.reduce((a,b) => a+b,0))) {
    questions = [];
    remaining = [];
    answers = [];
    renderResult(counts,true);
  } else {
    if (location.hash) toast('Enlace de resultado no válido. Puedes hacer tu propio test.');
    home();
  }
}
window.addEventListener('hashchange',readUrl);
if (location.hash) readUrl();

async function copyResult() {
  const url = resultUrl();
  try {
    await navigator.clipboard.writeText(url);
    toast('Enlace copiado');
  } catch {
    dialog('Compartir resultado','<p>Copia este enlace para compartir los porcentajes de las cuatro casas.</p><input id="url" aria-label="Enlace del resultado" readonly>');
    $('url').value = url;
    $('url').select();
  }
}
$('copy').onclick = copyResult;
$('shareResult').onclick = async () => {
  if (!navigator.share) return copyResult();
  try {
    await navigator.share({
      title: 'El Sombrero Seleccionador',
      text: resultOrder.map(i => houses[i].name + ' ' + format(resultUnits[i])).join(' · ') + '\n¿A qué casa perteneces tú?',
      url: resultUrl()
    });
  } catch (error) {
    if (error.name !== 'AbortError') await copyResult();
  }
};

async function loadImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
$('save').onclick = async () => {
  const order = resultOrder, units = resultUnits, name = $('verdict').textContent;
  try {
    const [lake, shields] = await Promise.all([loadImage('assets/lago.webp'),loadImage('assets/casas.webp'),document.fonts.ready]);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#031022';
    ctx.fillRect(0,0,1080,1350);
    ctx.drawImage(lake,0,0,1080,608);
    const wash = ctx.createLinearGradient(0,0,0,608);
    wash.addColorStop(0,'#000a1877');
    wash.addColorStop(.55,'#03102233');
    wash.addColorStop(1,'#031022');
    ctx.fillStyle = wash;
    ctx.fillRect(0,0,1080,608);
    ctx.strokeStyle = '#d6b77c';
    ctx.lineWidth = 2;
    ctx.strokeRect(36,36,1008,1278);
    const drawCrest = (id,x,y,w) => ctx.drawImage(shields,270*id,0,270,360,x,y,w,w*4/3);
    const top = order.filter(i => resultCounts[i] === resultCounts[order[0]]);
    const w = top.length > 2 ? 132 : 174;
    top.forEach((id,i) => drawCrest(id,540+(i-top.length/2)*(w+20)+10,188,w));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff2d6';
    ctx.font = '600 38px Cinzel';
    ctx.fillText('El Sombrero Seleccionador',540,124);
    ctx.font = '600 98px Gar';
    ctx.fillStyle = '#ffdb91';
    ctx.fillText(name,540,532,924);
    order.forEach((id,k) => {
      const y = 665 + k*134;
      drawCrest(id,114,y-57,70);
      ctx.font = '500 40px DM';
      ctx.fillStyle = '#fff6e3';
      ctx.textAlign = 'left';
      ctx.fillText(houses[id].name,218,y);
      ctx.textAlign = 'right';
      ctx.fillText(format(units[id]),962,y);
      ctx.fillStyle = '#22314a';
      ctx.fillRect(218,y+27,744,12);
      ctx.fillStyle = houses[id].color;
      ctx.fillRect(218,y+27,744*units[id]/10000,12);
    });
    ctx.textAlign = 'center';
    ctx.font = '500 29px DM';
    ctx.fillStyle = '#e9c987';
    ctx.fillText('mangelgf98.github.io/sombrero-seleccionador',540,1243);
    const link = document.createElement('a');
    link.download = 'mi-casa-de-hogwarts.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch { toast('No se pudo crear la imagen. Puedes copiar el enlace.'); }
};

// Short, original bell tones. No audio context is created before consent.
let audio, enabled = false;
function tone(frequency, delay = 0) {
  if (!enabled) return;
  const start = audio.currentTime + delay;
  for (const [multiple,volume] of [[1,.065],[2.01,.018],[3,.005]]) {
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = frequency * multiple;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(volume,start+.026);
    gain.gain.exponentialRampToValueAtTime(.0001,start+1.6);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start+1.7);
  }
}
function chord(notes) { notes.forEach((note,i) => tone(note,i*.13)); }
$('sound').onclick = async () => {
  try {
    if (!audio) audio = new AudioContext();
    if (enabled) {
      await audio.close();
      audio = null;
      enabled = false;
    } else {
      await audio.resume();
      enabled = true;
      chord([392,587.33,783.99]);
    }
    const label = enabled ? 'Silenciar sonido' : 'Activar sonido';
    $('sound').setAttribute('aria-label',label);
    $('sound').setAttribute('aria-pressed',enabled);
    $('sound').title = label;
    $('sound').innerHTML = icon(enabled ? 'on' : 'off');
  } catch { toast('El sonido no está disponible en este navegador.'); }
};

if (!reduced.matches) {
  for (let i=0; i<65; i++) {
    const spark = document.createElement('i');
    const size = .8 + Math.random()*2.2;
    spark.style.cssText = 'left:' + Math.random()*100 + '%;top:' + (Math.random()*106+2) +
      '%;width:' + size + 'px;height:' + size + 'px;--duration:' + (7+Math.random()*12) +
      's;--delay:-' + Math.random()*19 + 's;--dx:' + (Math.random()*90-45) + 'px';
    $('sparks').append(spark);
  }
}
