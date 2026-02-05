const $ = (id) => document.getElementById(id);

const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
const panels = Array.from(document.querySelectorAll('.panel'));

function switchTab(tabId) {
  tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabId));
  panels.forEach((panel) => panel.classList.toggle('active', panel.id === tabId));
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('cryxdemon-theme', theme);
}

$('themeToggleBtn').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
});
$('setDarkBtn').addEventListener('click', () => setTheme('dark'));
$('setLightBtn').addEventListener('click', () => setTheme('light'));

const storedTheme = localStorage.getItem('cryxdemon-theme');
if (storedTheme) setTheme(storedTheme);

$('calcBtn').addEventListener('click', () => {
  const a = Number($('calcA').value);
  const b = Number($('calcB').value);
  const op = $('calcOp').value;

  if (Number.isNaN(a) || Number.isNaN(b)) {
    $('calcResult').textContent = 'Result: Enter valid numbers';
    return;
  }

  let result;
  if (op === '+') result = a + b;
  else if (op === '-') result = a - b;
  else if (op === '*') result = a * b;
  else if (op === '/') result = b === 0 ? 'Cannot divide by zero' : a / b;
  else if (op === '%') result = b === 0 ? 'Cannot modulo by zero' : a % b;
  else if (op === '**') result = a ** b;
  else result = 'Invalid operator';

  $('calcResult').textContent = `Result: ${result}`;
});

function saveLanguageDefaults() {
  const source = $('defaultSourceLang').value.trim().toLowerCase() || 'en';
  const target = $('defaultTargetLang').value.trim().toLowerCase() || 'es';
  localStorage.setItem('cryxdemon-lang-defaults', JSON.stringify({ source, target }));
  $('sourceLang').value = source;
  $('targetLang').value = target;
}

$('saveLangDefaultsBtn').addEventListener('click', saveLanguageDefaults);

const defaults = localStorage.getItem('cryxdemon-lang-defaults');
if (defaults) {
  try {
    const parsed = JSON.parse(defaults);
    $('defaultSourceLang').value = parsed.source || 'en';
    $('defaultTargetLang').value = parsed.target || 'es';
    $('sourceLang').value = parsed.source || 'en';
    $('targetLang').value = parsed.target || 'es';
  } catch {
    // ignore malformed localStorage
  }
}

$('swapLangBtn').addEventListener('click', () => {
  const temp = $('sourceLang').value;
  $('sourceLang').value = $('targetLang').value;
  $('targetLang').value = temp;
});

$('translateBtn').addEventListener('click', async () => {
  const text = $('translateInput').value.trim();
  const source = $('sourceLang').value.trim().toLowerCase() || 'en';
  const target = $('targetLang').value.trim().toLowerCase() || 'es';

  if (!text) {
    $('translateOutput').value = 'Please enter text to translate.';
    return;
  }

  $('translateOutput').value = 'Translating...';

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    const translated = data?.responseData?.translatedText;
    $('translateOutput').value = translated || 'No translation returned.';
  } catch {
    $('translateOutput').value = 'Translation failed. Check internet connection or language codes.';
  }
});

function localAi(prompt) {
  const normalized = prompt.toLowerCase();
  if (normalized.includes('hello') || normalized.includes('hi')) {
    return 'Hello from CryxDemon AI 👋\nHow can I help you today?';
  }
  if (normalized.includes('code') || normalized.includes('program')) {
    return 'Coding tip:\n1) Break problem into steps.\n2) Write smallest working function.\n3) Test edge cases early.';
  }
  if (normalized.includes('travel')) {
    return 'Travel plan template:\n- Destination\n- Budget\n- Dates\n- Must-visit places\n- Daily checklist';
  }
  return `Smart summary:\nYou asked: "${prompt}"\n\nSuggested next step: define your goal, constraints, and desired output so I can help precisely.`;
}

function getStoredAiEndpoint() {
  return localStorage.getItem('cryxdemon-ai-endpoint') || '';
}

$('saveAiEndpointBtn').addEventListener('click', () => {
  localStorage.setItem('cryxdemon-ai-endpoint', $('aiEndpoint').value.trim());
});

$('clearAiEndpointBtn').addEventListener('click', () => {
  localStorage.removeItem('cryxdemon-ai-endpoint');
  $('aiEndpoint').value = '';
});

$('aiEndpoint').value = getStoredAiEndpoint();

$('aiAskBtn').addEventListener('click', async () => {
  const prompt = $('aiPrompt').value.trim();
  if (!prompt) {
    $('aiResponse').textContent = 'Please type a prompt.';
    return;
  }

  const endpoint = getStoredAiEndpoint();
  if (!endpoint) {
    $('aiResponse').textContent = localAi(prompt);
    return;
  }

  $('aiResponse').textContent = 'Thinking...';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    $('aiResponse').textContent = data.reply || 'No reply field from AI endpoint.';
  } catch {
    $('aiResponse').textContent = `${localAi(prompt)}\n\n(Remote endpoint failed, fallback used.)`;
  }
});

$('weatherBtn').addEventListener('click', async () => {
  const query = $('weatherQuery').value.trim();
  if (!query) {
    $('weatherResult').textContent = 'Forecast: Enter a city/region/country.';
    return;
  }

  $('weatherResult').textContent = 'Forecast: Searching location...';

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();
    const location = geoData?.results?.[0];

    if (!location) {
      $('weatherResult').textContent = 'Forecast: Location not found.';
      return;
    }

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    const current = forecastData.current;

    $('weatherResult').textContent = `Forecast: ${location.name}, ${location.country} • Temp ${current.temperature_2m}°C • Wind ${current.wind_speed_10m} km/h • Weather code ${current.weather_code}`;
  } catch {
    $('weatherResult').textContent = 'Forecast: Failed to fetch weather data.';
  }
});

$('convertBtn').addEventListener('click', () => {
  const value = Number($('convertInput').value);
  const type = $('convertType').value;

  if (Number.isNaN(value)) {
    $('convertResult').textContent = 'Converted: enter a valid number';
    return;
  }

  if (type === 'length') {
    const miles = value * 0.621371;
    $('convertResult').textContent = `Converted: ${value.toFixed(3)} km = ${miles.toFixed(3)} miles`;
    return;
  }

  if (type === 'temperature') {
    const fahrenheit = (value * 9) / 5 + 32;
    $('convertResult').textContent = `Converted: ${value.toFixed(2)}°C = ${fahrenheit.toFixed(2)}°F`;
    return;
  }

  const pounds = value * 2.20462;
  $('convertResult').textContent = `Converted: ${value.toFixed(3)} kg = ${pounds.toFixed(3)} lb`;
});

const notesKey = 'cryxdemon-notes';
$('notesInput').value = localStorage.getItem(notesKey) || '';

$('saveNotesBtn').addEventListener('click', () => {
  localStorage.setItem(notesKey, $('notesInput').value);
  $('saveNotesBtn').textContent = 'Saved';
  setTimeout(() => {
    $('saveNotesBtn').textContent = 'Save Notes';
  }, 900);
});

$('clearNotesBtn').addEventListener('click', () => {
  $('notesInput').value = '';
  localStorage.removeItem(notesKey);
});

const todosKey = 'cryxdemon-todos';
let todos = [];

function renderTodos() {
  const list = $('todoList');
  list.innerHTML = '';

  todos.forEach((todo, index) => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.done ? 'done' : ''}`;

    const label = document.createElement('span');
    label.textContent = todo.text;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const doneBtn = document.createElement('button');
    doneBtn.textContent = todo.done ? 'Undo' : 'Done';
    doneBtn.className = 'ghost';
    doneBtn.addEventListener('click', () => {
      todos[index].done = !todos[index].done;
      localStorage.setItem(todosKey, JSON.stringify(todos));
      renderTodos();
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
      todos = todos.filter((_, i) => i !== index);
      localStorage.setItem(todosKey, JSON.stringify(todos));
      renderTodos();
    });

    actions.append(doneBtn, deleteBtn);
    li.append(label, actions);
    list.appendChild(li);
  });
}

try {
  const saved = JSON.parse(localStorage.getItem(todosKey) || '[]');
  if (Array.isArray(saved)) todos = saved;
} catch {
  todos = [];
}

renderTodos();

$('addTodoBtn').addEventListener('click', () => {
  const text = $('todoInput').value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  localStorage.setItem(todosKey, JSON.stringify(todos));
  $('todoInput').value = '';
  renderTodos();
});

function updateUtcClock() {
  $('utcClock').textContent = new Date().toISOString().slice(11, 19) + ' UTC';
}

updateUtcClock();
setInterval(updateUtcClock, 1000);
