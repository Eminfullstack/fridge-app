// ===== Firebase =====
const firebaseConfig = {
  apiKey: "AIzaSyA-vLd7MUHeLNyL-HTdNzJNtUvUgWD-DhE",
  authDomain: "fridge-recipe-app-7c103.firebaseapp.com",
  projectId: "fridge-recipe-app-7c103",
  storageBucket: "fridge-recipe-app-7c103.firebasestorage.app",
  messagingSenderId: "996454110656",
  appId: "1:996454110656:web:0f10e63cfca5210dbee425",
  measurementId: "G-WPXHQEYM20"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Безопасная инициализация Analytics
let analytics = null;
try {
  if (firebase.analytics) {
    analytics = firebase.analytics();
  }
} catch (e) {
  console.warn('Firebase Analytics не загружен:', e);
}

let currentUser = null;

// ===== Analytics helpers =====
function trackScreen(screenName) {
  if (!analytics) return;
  analytics.logEvent('screen_view', {
    firebase_screen: screenName,
    firebase_screen_class: screenName
  });
}

function trackEvent(name, params = {}) {
  if (!analytics) return;
  analytics.logEvent(name, params);
}

// ===== Прогрев бэкенда =====
const API_BASE = 'https://fridge-backend-oigm.onrender.com';
function warmUpBackend() {
  fetch(`${API_BASE}/`, { method: 'GET', mode: 'no-cors' }).catch(() => {});
}
warmUpBackend();

// ===== Экраны =====
const screens = document.querySelectorAll('.screen');

function showScreen(id) {
  screens.forEach(screen => screen.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  const screenMap = {
    'screen-auth': 'auth',
    'screen-onboarding': 'onboarding',
    'screen-start': 'start',
    'screen-products': 'products',
    'screen-recipes': 'recipes',
    'screen-recipe-detail': 'recipe_detail',
    'screen-ai': 'ai_chat',
    'screen-game': 'minigame',
    'screen-account': 'account',
    'screen-mealplan': 'mealplan'
  };
  trackScreen(screenMap[id] || id);
}

// ===== Авторизация =====
let isRegisterMode = false;

const authTitle = document.getElementById('auth-title');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const btnAuthSubmit = document.getElementById('btn-auth-submit');
const btnAuthToggle = document.getElementById('btn-auth-toggle');
const btnAuthSkip = document.getElementById('btn-auth-skip');

btnAuthToggle.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  authTitle.textContent = isRegisterMode ? 'Регистрация' : 'Вход';
  btnAuthSubmit.textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  btnAuthToggle.textContent = isRegisterMode ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
  authError.textContent = '';
});

btnAuthSkip.addEventListener('click', () => {
  showScreen('screen-start');
});

btnAuthSubmit.addEventListener('click', async () => {
  const email = authEmail.value.trim();
  const password = authPassword.value.trim();
  authError.textContent = '';
  authError.style.color = '';

  if (!email || !password) {
    authError.textContent = 'Заполни email и пароль';
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    authError.textContent = 'Введите корректный email';
    return;
  }

  btnAuthSubmit.disabled = true;

  try {
    if (isRegisterMode) {
      await auth.createUserWithEmailAndPassword(email, password);
      trackEvent('sign_up', { method: 'email' });
    } else {
      await auth.signInWithEmailAndPassword(email, password);
      trackEvent('login', { method: 'email' });
    }
  } catch (err) {
    console.error(err);
    authError.style.color = '';

    if (err.code === 'auth/email-already-in-use') {
      authError.textContent = 'Этот email уже зарегистрирован';
    } else if (
      err.code === 'auth/wrong-password' ||
      err.code === 'auth/user-not-found' ||
      err.code === 'auth/invalid-credential'
    ) {
      authError.textContent = 'Неверный email или пароль';
    } else if (err.code === 'auth/weak-password') {
      authError.textContent = 'Пароль должен быть минимум 6 символов';
    } else if (err.code === 'auth/invalid-email') {
      authError.textContent = 'Некорректный email';
    } else {
      authError.textContent = 'Ошибка: ' + err.message;
    }
  } finally {
    btnAuthSubmit.disabled = false;
  }
});

// Следим за состоянием входа
auth.onAuthStateChanged(async (user) => {
  currentUser = user;

  if (user) {
    if (analytics) analytics.setUserId(user.uid);

    const onboardingComplete = await loadUserData();
    await loadAccountProfile();

    if (onboardingComplete) {
      showScreen('screen-start');
    } else {
      showScreen('screen-onboarding');
    }
  } else {
    if (analytics) analytics.setUserId(null);
    currentProfileData = {};
    showScreen('screen-auth');
  }
});

// ===== Сохранение / загрузка данных пользователя =====
async function saveUserProducts() {
  if (!currentUser) return;
  try {
    await db.collection('users').doc(currentUser.uid).set({
      products: userProducts,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.error('Ошибка сохранения продуктов:', err);
  }
}

async function loadUserData() {
  if (!currentUser) return true;
  try {
    const doc = await db.collection('users').doc(currentUser.uid).get();
    if (doc.exists) {
      const data = doc.data();
      if (data.products) {
        userProducts = data.products;
        renderProducts();
      }
      return data.onboardingComplete === true;
    }
    return false;
  } catch (err) {
    console.error('Ошибка загрузки данных:', err);
    return true;
  }
}

// ===== Навигация =====
document.getElementById('btn-go-products').addEventListener('click', () => {
  showScreen('screen-products');
});

document.getElementById('btn-back-products').addEventListener('click', () => {
  showScreen('screen-products');
});

document.getElementById('btn-back-recipes').addEventListener('click', () => {
  showScreen('screen-recipes');
});

document.getElementById('btn-find-recipes').addEventListener('click', () => {
  currentFilter = 'all';
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === 'all');
  });
  renderRecipes();
  showScreen('screen-recipes');
});

// ===== Продукты =====
let userProducts = [];

const productInput = document.getElementById('product-input');
const productsListEl = document.getElementById('products-list');

function renderProducts() {
  productsListEl.innerHTML = '';
  userProducts.forEach((product, index) => {
    const tag = document.createElement('div');
    tag.className = 'product-tag';
    tag.innerHTML = `<span>${product}</span><button class="remove-tag" data-index="${index}">×</button>`;
    productsListEl.appendChild(tag);
  });
}

function addProduct() {
  const value = productInput.value.trim();
  if (value === '') return;
  userProducts.push(value.toLowerCase());
  productInput.value = '';
  renderProducts();
  saveUserProducts();
  trackEvent('add_product', { method: 'manual' });
}

document.getElementById('btn-add-product').addEventListener('click', addProduct);

productInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addProduct();
});

productsListEl.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-tag')) {
    const index = e.target.getAttribute('data-index');
    userProducts.splice(index, 1);
    renderProducts();
    saveUserProducts();
  }
});

// ===== Фильтры =====
let currentFilter = 'all';

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderRecipes();
    trackEvent('filter_recipes', { filter: currentFilter });
  });
});

// ===== Рецепты =====
let currentRecipeId = null;

function matchRecipes() {
  return recipes
    .filter(recipe => {
      if (currentFilter === 'all') return true;
      return recipe.tags && recipe.tags.includes(currentFilter);
    })
    .map(recipe => {
      const total = recipe.ingredients.length;
      const have = recipe.ingredients.filter(ing => userProducts.includes(ing));
      const missing = recipe.ingredients.filter(ing => !userProducts.includes(ing));
      const percent = Math.round((have.length / total) * 100);
      return { ...recipe, percent, missing };
    })
    .sort((a, b) => b.percent - a.percent);
}

function renderRecipes() {
  const matched = matchRecipes();
  const recipesListEl = document.getElementById('recipes-list');
  recipesListEl.innerHTML = '';

  if (matched.length === 0) {
    recipesListEl.innerHTML = `<p style="color: var(--text-secondary); text-align: center; padding: 20px 0;">Нет рецептов по этому фильтру</p>`;
    return;
  }

  matched.forEach((recipe, index) => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.setAttribute('data-recipe-id', recipe.id);
    card.style.animationDelay = `${index * 0.06}s`;

    const missingText = recipe.missing.length > 0
      ? `<p class="missing">${(translations[currentLang].missing_label) || 'Не хватает'}: ${recipe.missing.join(', ')}</p>`
      : '';

    card.innerHTML = `
      <h3>${recipe.name[currentLang]}</h3>
      <p class="match-percent">${recipe.percent}% · ${recipe.nutrition.calories} ${translations[currentLang].calories_label.toLowerCase()}</p>
      ${missingText}
    `;

    recipesListEl.appendChild(card);
  });
}

document.getElementById('recipes-list').addEventListener('click', (e) => {
  const card = e.target.closest('.recipe-card');
  if (card) {
    currentRecipeId = Number(card.getAttribute('data-recipe-id'));
    const matched = matchRecipes();
    const recipe = matched.find(r => r.id === currentRecipeId);

    trackEvent('view_recipe', {
      recipe_id: currentRecipeId,
      recipe_name: recipe?.name?.[currentLang] || '',
      match_percent: recipe?.percent || 0
    });

    renderRecipeDetail();
    showScreen('screen-recipe-detail');
  }
});

function renderRecipeDetail() {
  const recipe = recipes.find(r => r.id === currentRecipeId);
  const container = document.getElementById('recipe-detail-content');

  const stepsHtml = recipe.steps[currentLang].map(step => `<li>${step}</li>`).join('');
  const ingredientsHtml = recipe.ingredientsDisplay[currentLang].map(ing => `<li>${ing}</li>`).join('');
  const t = translations[currentLang];

  container.innerHTML = `
    <h2>${recipe.name[currentLang]}</h2>
    <p class="recipe-time">${recipe.time[currentLang]}</p>

    <div class="nutrition-box">
      <h3>${t.nutrition_label}</h3>
      <div class="nutrition-grid">
        <div><span class="nutrition-value">${recipe.nutrition.calories}</span><span class="nutrition-label">${t.calories_label}</span></div>
        <div><span class="nutrition-value">${recipe.nutrition.protein}г</span><span class="nutrition-label">${t.protein_label}</span></div>
        <div><span class="nutrition-value">${recipe.nutrition.fat}г</span><span class="nutrition-label">${t.fat_label}</span></div>
        <div><span class="nutrition-value">${recipe.nutrition.carbs}г</span><span class="nutrition-label">${t.carbs_label}</span></div>
      </div>
    </div>

    <h3>${t.ingredients_label}</h3>
    <ul class="recipe-ingredients">${ingredientsHtml}</ul>
    <h3>${t.steps_label}</h3>
    <ol class="recipe-steps">${stepsHtml}</ol>
  `;
}

// ===== Клавиатура =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const activeScreen = document.querySelector('.screen.active').id;
    if (activeScreen === 'screen-products') showScreen('screen-start');
    else if (activeScreen === 'screen-recipes') showScreen('screen-products');
    else if (activeScreen === 'screen-recipe-detail') showScreen('screen-recipes');
    else if (activeScreen === 'screen-ai') showScreen('screen-start');
    else if (activeScreen === 'screen-game') {
      stopGame();
      showScreen('screen-start');
    } else if (activeScreen === 'screen-mealplan') {
      showScreen('screen-account');
    }
  }
});

// ===== Фото + распознавание =====
const photoInput = document.getElementById('photo-input');
const photoPreviewWrap = document.getElementById('photo-preview-wrap');
const photoPreview = document.getElementById('photo-preview');
const analyzeStatus = document.getElementById('analyze-status');

photoInput.addEventListener('change', () => {
  const file = photoInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    photoPreview.src = e.target.result;
    photoPreviewWrap.style.display = 'flex';
    analyzeStatus.textContent = '';
    analyzeStatus.className = 'analyze-status';
  };
  reader.readAsDataURL(file);
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        const maxSize = 1024;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85).split(',')[1]);
      };
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const RECOGNIZE_CACHE_KEY = 'fridge_recognize_cache';
const CACHE_MAX_ITEMS = 15;

function getRecognizeCache() {
  try { return JSON.parse(localStorage.getItem(RECOGNIZE_CACHE_KEY) || '{}'); }
  catch { return {}; }
}

function saveRecognizeCache(cache) {
  const keys = Object.keys(cache);
  if (keys.length > CACHE_MAX_ITEMS) {
    const sorted = keys.sort((a, b) => cache[a].ts - cache[b].ts);
    sorted.slice(0, keys.length - CACHE_MAX_ITEMS).forEach(k => delete cache[k]);
  }
  localStorage.setItem(RECOGNIZE_CACHE_KEY, JSON.stringify(cache));
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return 'img_' + Math.abs(hash);
}

async function recognizeProducts(file) {
  const base64Image = await fileToBase64(file);
  const cacheKey = simpleHash(base64Image);
  const cache = getRecognizeCache();

  if (cache[cacheKey]) {
    return cache[cacheKey].products;
  }

  const response = await fetch(`${API_BASE}/recognize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image })
  });

  if (!response.ok) throw new Error(`Server error: ${response.status}`);
  const data = await response.json();
  if (!data.products) throw new Error('No products in response');

  cache[cacheKey] = { products: data.products, ts: Date.now() };
  saveRecognizeCache(cache);
  return data.products;
}

document.getElementById('btn-analyze-photo').addEventListener('click', async () => {
  const analyzeBtn = document.getElementById('btn-analyze-photo');
  const file = photoInput.files[0];
  if (!file) return;

  analyzeBtn.disabled = true;
  analyzeStatus.textContent = translations[currentLang].uploading || 'Загружаю фото…';
  analyzeStatus.className = 'analyze-status';

  try {
    await new Promise(r => setTimeout(r, 280));
    analyzeStatus.textContent = translations[currentLang].analyzing || 'Распознаю продукты…';

    const recognized = await recognizeProducts(file);

    if (!recognized || recognized.length === 0) {
      analyzeStatus.textContent = translations[currentLang].no_products_found;
      analyzeStatus.className = 'analyze-status warning';
      return;
    }

    recognized.forEach(product => {
      const clean = product.toLowerCase().trim();
      if (clean && !userProducts.includes(clean)) userProducts.push(clean);
    });

    renderProducts();
    saveUserProducts();
    analyzeStatus.textContent = `${translations[currentLang].found_products}: ${recognized.join(', ')}`;
    analyzeStatus.className = 'analyze-status success';

    trackEvent('recognize_fridge_photo', {
      products_count: recognized.length
    });
  } catch (err) {
    console.error(err);
    analyzeStatus.textContent = translations[currentLang].recognition_error;
    analyzeStatus.className = 'analyze-status error';
  } finally {
    analyzeBtn.disabled = false;
  }
});

// ===== ИИ-чат =====
document.getElementById('btn-go-ai').addEventListener('click', () => showScreen('screen-ai'));
document.getElementById('btn-back-ai').addEventListener('click', () => showScreen('screen-start'));

const aiChat = document.getElementById('ai-chat');
const aiQuestionInput = document.getElementById('ai-question-input');
const aiAskBtn = document.getElementById('btn-ai-ask');

const AI_CACHE_KEY = 'fridge_ai_cache';
const AI_CACHE_MAX = 30;

function getAICache() {
  try { return JSON.parse(localStorage.getItem(AI_CACHE_KEY) || '{}'); }
  catch { return {}; }
}

function saveAICache(cache) {
  const keys = Object.keys(cache);
  if (keys.length > AI_CACHE_MAX) {
    const sorted = keys.sort((a, b) => cache[a].ts - cache[b].ts);
    sorted.slice(0, keys.length - AI_CACHE_MAX).forEach(k => delete cache[k]);
  }
  localStorage.setItem(AI_CACHE_KEY, JSON.stringify(cache));
}

function addChatMessage(text, type) {
  const msg = document.createElement('div');
  msg.className = `chat-message ${type}`;
  msg.textContent = text;
  aiChat.appendChild(msg);
  aiChat.scrollTop = aiChat.scrollHeight;
}

async function askAI(question) {
  const cacheKey = question.toLowerCase().trim();
  const cache = getAICache();

  if (cache[cacheKey]) return cache[cacheKey].answer;

  const response = await fetch(`${API_BASE}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });

  if (!response.ok) throw new Error(`Server error: ${response.status}`);
  const data = await response.json();
  if (!data.answer) throw new Error('No answer in response');

  cache[cacheKey] = { answer: data.answer, ts: Date.now() };
  saveAICache(cache);
  return data.answer;
}

async function handleAskClick() {
  const question = aiQuestionInput.value.trim();
  if (!question) return;

  trackEvent('ai_chat_message', { question_length: question.length });

  addChatMessage(question, 'user-message');
  aiQuestionInput.value = '';
  aiAskBtn.disabled = true;

  const thinkingMsg = document.createElement('div');
  thinkingMsg.className = 'chat-message ai-message thinking';
  thinkingMsg.textContent = translations[currentLang].ai_thinking;
  aiChat.appendChild(thinkingMsg);
  aiChat.scrollTop = aiChat.scrollHeight;

  waitingGameTimeout = setTimeout(() => showWaitingGame(), 3000);

  try {
    const answer = await askAI(question);
    thinkingMsg.textContent = answer;
    thinkingMsg.classList.remove('thinking');
  } catch (err) {
    console.error(err);
    thinkingMsg.textContent = translations[currentLang].ai_error;
    thinkingMsg.classList.remove('thinking');
    thinkingMsg.classList.add('error-message');
  } finally {
    clearTimeout(waitingGameTimeout);
    hideWaitingGame();
    aiAskBtn.disabled = false;
  }
}

aiAskBtn.addEventListener('click', handleAskClick);
aiQuestionInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAskClick();
});

// ===== Мини-игра =====
document.getElementById('btn-go-game').addEventListener('click', () => {
  showScreen('screen-game');
  initGameCanvas();
});

document.getElementById('btn-back-game').addEventListener('click', () => {
  stopGame();
  showScreen('screen-start');
});

const gameCanvas = document.getElementById('game-canvas');
const gameCtx = gameCanvas.getContext('2d');
const gameOverlay = document.getElementById('game-overlay');
const gameOverlayText = document.getElementById('game-overlay-text');
const gameScoreEl = document.getElementById('game-score');
const gameLivesEl = document.getElementById('game-lives');
const btnGameStart = document.getElementById('btn-game-start');

const FOOD_EMOJIS = ['🍎', '🍅', '🥕', '🧀', '🍋', '🥚', '🍇', '🥑', '🍊', '🥦'];

let gameItems = [], gameParticles = [], gameScore = 0, gameLives = 3;
let gameRunning = false, gameAnimFrame = null, gameSpawnTimer = 0;
let gameWidth = 0, gameHeight = 0;

function initGameCanvas() {
  const rect = gameCanvas.getBoundingClientRect();
  gameWidth = rect.width;
  gameHeight = rect.height;
  gameCanvas.width = gameWidth * devicePixelRatio;
  gameCanvas.height = gameHeight * devicePixelRatio;
  gameCtx.setTransform(1, 0, 0, 1, 0, 0);
  gameCtx.scale(devicePixelRatio, devicePixelRatio);
}

function resetGame() {
  gameItems = [];
  gameParticles = [];
  gameScore = 0;
  gameLives = 3;
  gameSpawnTimer = 0;
  updateGameHUD();
}

function updateGameHUD() {
  gameScoreEl.textContent = gameScore;
  gameLivesEl.textContent = '❤️'.repeat(Math.max(0, gameLives));
}

function spawnItem() {
  const emoji = FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)];
  gameItems.push({
    emoji, x: 40 + Math.random() * (gameWidth - 80), y: gameHeight + 30,
    vx: (Math.random() - 0.5) * 2, vy: -(9 + Math.random() * 3),
    size: 36, rotation: 0, rotSpeed: (Math.random() - 0.5) * 0.1,
    sliced: false, alpha: 1
  });
}

function spawnParticles(x, y) {
  for (let i = 0; i < 10; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 3;
    gameParticles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, size: 3 + Math.random() * 3
    });
  }
}

function gameLoop() {
  if (!gameRunning) return;
  gameCtx.clearRect(0, 0, gameWidth, gameHeight);

  gameSpawnTimer++;
  if (gameSpawnTimer > 55) {
    spawnItem();
    gameSpawnTimer = 0;
  }

  for (let i = gameItems.length - 1; i >= 0; i--) {
    const item = gameItems[i];
    item.vy += 0.22;
    item.x += item.vx;
    item.y += item.vy;
    item.rotation += item.rotSpeed;
    if (item.sliced) item.alpha -= 0.05;

    gameCtx.save();
    gameCtx.globalAlpha = item.alpha;
    gameCtx.translate(item.x, item.y);
    gameCtx.rotate(item.rotation);
    gameCtx.font = `${item.size}px serif`;
    gameCtx.textAlign = 'center';
    gameCtx.textBaseline = 'middle';
    gameCtx.fillText(item.emoji, 0, 0);
    gameCtx.restore();

    if (item.y > gameHeight + 60 && !item.sliced) {
      gameItems.splice(i, 1);
      gameLives--;
      updateGameHUD();
      if (gameLives <= 0) {
        endGame();
        return;
      }
    } else if (item.alpha <= 0) {
      gameItems.splice(i, 1);
    }
  }

  for (let i = gameParticles.length - 1; i >= 0; i--) {
    const p = gameParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.alpha -= 0.04;

    gameCtx.globalAlpha = Math.max(0, p.alpha);
    gameCtx.fillStyle = '#2DD4BF';
    gameCtx.beginPath();
    gameCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    gameCtx.fill();
    gameCtx.globalAlpha = 1;

    if (p.alpha <= 0) gameParticles.splice(i, 1);
  }

  gameAnimFrame = requestAnimationFrame(gameLoop);
}

function checkSlice(x, y) {
  if (!gameRunning) return;
  gameItems.forEach(item => {
    if (item.sliced) return;
    const dx = item.x - x;
    const dy = item.y - y;
    if (Math.sqrt(dx * dx + dy * dy) < item.size) {
      item.sliced = true;
      gameScore += 10;
      updateGameHUD();
      spawnParticles(item.x, item.y);
    }
  });
}

function getPointerPos(e) {
  const rect = gameCanvas.getBoundingClientRect();
  const point = e.touches ? e.touches[0] : e;
  return { x: point.clientX - rect.left, y: point.clientY - rect.top };
}

function handlePointerMove(e) {
  if (!gameRunning) return;
  e.preventDefault();
  checkSlice(getPointerPos(e).x, getPointerPos(e).y);
}

gameCanvas.addEventListener('mousemove', handlePointerMove);
gameCanvas.addEventListener('touchmove', handlePointerMove, { passive: false });

function startGame() {
  resetGame();
  gameRunning = true;
  gameOverlay.classList.add('hidden');
  trackEvent('minigame_start');
  gameLoop();
}

function endGame() {
  gameRunning = false;
  cancelAnimationFrame(gameAnimFrame);
  trackEvent('minigame_finish', { score: gameScore });
  gameOverlayText.textContent = `${translations[currentLang].game_over_text} ${gameScore}`;
  btnGameStart.textContent = translations[currentLang].btn_game_start;
  gameOverlay.classList.remove('hidden');
}

function stopGame() {
  gameRunning = false;
  cancelAnimationFrame(gameAnimFrame);
}

btnGameStart.addEventListener('click', startGame);

// ===== Игра ожидания =====
const waitingGameWrap = document.getElementById('waiting-game-wrap');
const waitingCanvas = document.getElementById('waiting-game-canvas');
const waitingCtx = waitingCanvas.getContext('2d');
const waitingScoreEl = document.getElementById('waiting-game-score');
const btnCloseWaitingGame = document.getElementById('btn-close-waiting-game');

let waitingItems = [], waitingParticles = [];
let waitingRunning = false, waitingAnimFrame = null, waitingSpawnTimer = 0;
let waitingWidth = 0, waitingHeight = 0, waitingScore = 0;
let waitingGameTimeout = null;

if (btnCloseWaitingGame) {
  btnCloseWaitingGame.addEventListener('click', hideWaitingGame);
}

function initWaitingCanvas() {
  const rect = waitingCanvas.getBoundingClientRect();
  waitingWidth = rect.width;
  waitingHeight = rect.height;
  waitingCanvas.width = waitingWidth * devicePixelRatio;
  waitingCanvas.height = waitingHeight * devicePixelRatio;
  waitingCtx.setTransform(1, 0, 0, 1, 0, 0);
  waitingCtx.scale(devicePixelRatio, devicePixelRatio);
}

function spawnWaitingItem() {
  waitingItems.push({
    emoji: FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)],
    x: 30 + Math.random() * (waitingWidth - 60),
    y: waitingHeight + 20,
    vx: (Math.random() - 0.5) * 0.8,
    vy: -(3.5 + Math.random() * 1.2),
    size: 26, rotation: 0, rotSpeed: (Math.random() - 0.5) * 0.04,
    sliced: false, alpha: 1
  });
}

function spawnWaitingParticles(x, y) {
  for (let i = 0; i < 8; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 2;
    waitingParticles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, size: 2 + Math.random() * 2
    });
  }
}

function waitingLoop() {
  if (!waitingRunning) return;
  waitingCtx.clearRect(0, 0, waitingWidth, waitingHeight);

  waitingSpawnTimer++;
  if (waitingSpawnTimer > 75) {
    spawnWaitingItem();
    waitingSpawnTimer = 0;
  }

  for (let i = waitingItems.length - 1; i >= 0; i--) {
    const item = waitingItems[i];
    item.vy += 0.09;
    item.x += item.vx;
    item.y += item.vy;
    item.rotation += item.rotSpeed;
    if (item.sliced) item.alpha -= 0.06;

    waitingCtx.save();
    waitingCtx.globalAlpha = item.alpha;
    waitingCtx.translate(item.x, item.y);
    waitingCtx.rotate(item.rotation);
    waitingCtx.font = `${item.size}px serif`;
    waitingCtx.textAlign = 'center';
    waitingCtx.textBaseline = 'middle';
    waitingCtx.fillText(item.emoji, 0, 0);
    waitingCtx.restore();

    if ((item.y > waitingHeight + 50 && !item.sliced) || item.alpha <= 0) {
      waitingItems.splice(i, 1);
    }
  }

  for (let i = waitingParticles.length - 1; i >= 0; i--) {
    const p = waitingParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.alpha -= 0.05;

    waitingCtx.globalAlpha = Math.max(0, p.alpha);
    waitingCtx.fillStyle = '#2DD4BF';
    waitingCtx.beginPath();
    waitingCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    waitingCtx.fill();
    waitingCtx.globalAlpha = 1;

    if (p.alpha <= 0) waitingParticles.splice(i, 1);
  }

  waitingAnimFrame = requestAnimationFrame(waitingLoop);
}

function checkWaitingSlice(x, y) {
  waitingItems.forEach(item => {
    if (item.sliced) return;
    const dx = item.x - x;
    const dy = item.y - y;
    if (Math.sqrt(dx * dx + dy * dy) < item.size) {
      item.sliced = true;
      spawnWaitingParticles(item.x, item.y);
      waitingScore += 10;
      waitingScoreEl.textContent = waitingScore;
    }
  });
}

function getWaitingPointerPos(e) {
  const rect = waitingCanvas.getBoundingClientRect();
  const point = e.touches ? e.touches[0] : e;
  return { x: point.clientX - rect.left, y: point.clientY - rect.top };
}

function handleWaitingMove(e) {
  if (!waitingRunning) return;
  e.preventDefault();
  const pos = getWaitingPointerPos(e);
  checkWaitingSlice(pos.x, pos.y);
}

waitingCanvas.addEventListener('mousemove', handleWaitingMove);
waitingCanvas.addEventListener('touchmove', handleWaitingMove, { passive: false });

function showWaitingGame() {
  waitingGameWrap.classList.remove('hidden');
  initWaitingCanvas();
  waitingItems = [];
  waitingParticles = [];
  waitingSpawnTimer = 0;
  waitingScore = 0;
  waitingScoreEl.textContent = '0';
  waitingRunning = true;
  waitingLoop();
}

function hideWaitingGame() {
  waitingRunning = false;
  cancelAnimationFrame(waitingAnimFrame);
  waitingGameWrap.classList.add('hidden');
}

// ===== Аккаунт =====
document.getElementById('btn-account').addEventListener('click', () => {
  if (currentUser) {
    document.getElementById('account-email').textContent = currentUser.email;
    loadAccountProfile();
    showScreen('screen-account');
  } else {
    showScreen('screen-auth');
  }
});

document.getElementById('btn-back-account').addEventListener('click', () => {
  showScreen('screen-start');
});

document.getElementById('btn-logout').addEventListener('click', async () => {
  try {
    trackEvent('logout');
    await auth.signOut();
    userProducts = [];
    renderProducts();
    showScreen('screen-auth');
  } catch (err) {
    console.error('Ошибка выхода:', err);
  }
});

document.getElementById('btn-create-new').addEventListener('click', async () => {
  try {
    await auth.signOut();
    userProducts = [];
    renderProducts();
    isRegisterMode = true;
    authTitle.textContent = 'Регистрация';
    btnAuthSubmit.textContent = 'Зарегистрироваться';
    btnAuthToggle.textContent = 'Уже есть аккаунт? Войти';
    authEmail.value = '';
    authPassword.value = '';
    authError.textContent = '';
    showScreen('screen-auth');
  } catch (err) {
    console.error(err);
  }
});

// ===== Онбординг =====
let onboardingData = {
  goal: null,
  weight: null,
  height: null,
  dietaryPreference: null
};

document.querySelectorAll('#goal-options .option-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#goal-options .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    onboardingData.goal = btn.dataset.value;
  });
});

document.querySelectorAll('#diet-options .option-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#diet-options .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    onboardingData.dietaryPreference = btn.dataset.value;
  });
});

async function saveOnboardingData(skipped = false) {
  if (!currentUser) return;

  const weightVal = document.getElementById('onboarding-weight').value.trim();
  const heightVal = document.getElementById('onboarding-height').value.trim();

  const dataToSave = {
    onboardingComplete: true,
    goal: skipped ? null : onboardingData.goal,
    weight: skipped ? null : (weightVal ? Number(weightVal) : null),
    height: skipped ? null : (heightVal ? Number(heightVal) : null),
    dietaryPreference: skipped ? null : onboardingData.dietaryPreference
  };

  try {
    await db.collection('users').doc(currentUser.uid).set(dataToSave, { merge: true });
  } catch (err) {
    console.error('Ошибка сохранения онбординга:', err);
  }

  trackEvent('onboarding_complete', {
    skipped: skipped,
    goal: onboardingData.goal || 'none',
    has_weight: !!weightVal,
    has_height: !!heightVal,
    dietary: onboardingData.dietaryPreference || 'none'
  });

  showScreen('screen-start');
}

document.getElementById('btn-onboarding-submit').addEventListener('click', () => {
  saveOnboardingData(false);
});

document.getElementById('btn-onboarding-skip').addEventListener('click', () => {
  saveOnboardingData(true);
});

// ===== Профиль аккаунта + расчёт калорий =====
const goalLabels = {
  lose_weight: { ru: 'Похудение', az: 'Arıqlama', en: 'Weight loss' },
  gain_weight: { ru: 'Набор массы', az: 'Kütlə yığmaq', en: 'Muscle gain' },
  maintain: { ru: 'Поддержание веса', az: 'Çəkinin saxlanması', en: 'Maintain weight' },
  just_recipes: { ru: 'Просто рецепты', az: 'Sadəcə reseptlər', en: 'Just recipes' }
};

const dietLabels = {
  none: { ru: 'Без ограничений', az: 'Məhdudiyyət yoxdur', en: 'No restrictions' },
  vegetarian: { ru: 'Вегетарианское', az: 'Vegetarian', en: 'Vegetarian' }
};

const activityLabels = {
  '1.2': { ru: 'Сидячий', az: 'Oturan', en: 'Sedentary' },
  '1.375': { ru: 'Лёгкая', az: 'Yüngül', en: 'Light' },
  '1.55': { ru: 'Умеренная', az: 'Orta', en: 'Moderate' },
  '1.725': { ru: 'Высокая', az: 'Yüksək', en: 'High' },
  '1.9': { ru: 'Очень высокая', az: 'Çox yüksək', en: 'Very high' }
};

let currentProfileData = {};

function calculateBMR(weight, height, age, gender) {
  if (!weight || !height || !age) return null;
  if (gender === 'female') {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return 10 * weight + 6.25 * height - 5 * age + 5;
}

function calculateTargetCalories(profile) {
  const { weight, height, age, gender, activity, goal } = profile;
  const bmr = calculateBMR(weight, height, age, gender);
  if (!bmr) return null;

  const activityFactor = Number(activity) || 1.55;
  const tdee = Math.round(bmr * activityFactor);
  const t = translations[currentLang] || {};

  let target = tdee;
  let recommendation = '';

  switch (goal) {
    case 'lose_weight':
      target = Math.round(tdee - 400);
      if (target < 1400) target = 1400;
      recommendation = `${t.rec_lose_weight || 'Для похудения рекомендуется'} ~${target} ${t.calories_label || 'ккал'}`;
      break;
    case 'gain_weight':
      target = Math.round(tdee + 300);
      recommendation = `${t.rec_gain_weight || 'Для набора массы рекомендуется'} ~${target} ${t.calories_label || 'ккал'}`;
      break;
    case 'maintain':
      recommendation = `${t.rec_maintain || 'Для поддержания веса'} ~${tdee} ${t.calories_label || 'ккал'}`;
      break;
    default:
      recommendation = `${t.rec_default || 'Примерная норма:'} ~${tdee} ${t.calories_label || 'ккал'}`;
  }

  return { bmr: Math.round(bmr), tdee, target, recommendation };
}

async function loadAccountProfile() {
  const statsEl = document.getElementById('account-stats');
  const editForm = document.getElementById('account-edit-form');
  if (!statsEl) return;

  if (editForm) editForm.style.display = 'none';
  statsEl.style.display = 'block';

  const t = translations[currentLang] || {};

  if (!currentUser) {
    statsEl.innerHTML = `<p class="account-empty">${t.account_guest || 'Вы вошли как гость'}</p>`;
    return;
  }

  try {
    const doc = await db.collection('users').doc(currentUser.uid).get();

    if (!doc.exists) {
      statsEl.innerHTML = `<p class="account-empty">${t.account_empty || 'Данные пока не заполнены'}</p>`;
      currentProfileData = {};
      return;
    }

    const data = doc.data();
    currentProfileData = data;
    const lang = currentLang || 'ru';

    let html = '';

    if (data.goal) {
      const goalText = goalLabels[data.goal]?.[lang] || data.goal;
      html += `<div class="stat-row"><span class="stat-label">${t.stat_goal || 'Цель'}</span><span class="stat-value">${goalText}</span></div>`;
    }

    if (data.gender) {
      const genderText = data.gender === 'female' ? (t.gender_female || 'Женщина') : (t.gender_male || 'Мужчина');
      html += `<div class="stat-row"><span class="stat-label">${t.stat_gender || 'Пол'}</span><span class="stat-value">${genderText}</span></div>`;
    }

    if (data.weight) html += `<div class="stat-row"><span class="stat-label">${t.stat_weight || 'Вес'}</span><span class="stat-value">${data.weight} ${t.unit_kg || 'кг'}</span></div>`;
    if (data.height) html += `<div class="stat-row"><span class="stat-label">${t.stat_height || 'Рост'}</span><span class="stat-value">${data.height} ${t.unit_cm || 'см'}</span></div>`;
    if (data.age) html += `<div class="stat-row"><span class="stat-label">${t.stat_age || 'Возраст'}</span><span class="stat-value">${data.age} ${t.unit_years || 'лет'}</span></div>`;

    if (data.activity) {
      const actText = activityLabels[data.activity]?.[lang] || data.activity;
      html += `<div class="stat-row"><span class="stat-label">${t.stat_activity || 'Активность'}</span><span class="stat-value">${actText}</span></div>`;
    }

    if (data.dietaryPreference) {
      const dietText = dietLabels[data.dietaryPreference]?.[lang] || data.dietaryPreference;
      html += `<div class="stat-row"><span class="stat-label">${t.stat_diet || 'Питание'}</span><span class="stat-value">${dietText}</span></div>`;
    }

    const calories = calculateTargetCalories(data);
    if (calories) {
      html += `
        <div class="calories-box">
          <div class="calories-title">${t.recommended_calories || 'Рекомендуемые калории'}</div>
          <div class="calories-value">${calories.target} ${t.calories_label || 'ккал'}</div>
          <div class="calories-sub">${calories.recommendation}</div>
          <div class="calories-meta">BMR: ${calories.bmr} · TDEE: ${calories.tdee}</div>
        </div>`;
    }

    if (!html) {
      html = `<p class="account-empty">${t.account_empty || 'Данные профиля не заполнены'}</p>`;
    }

    statsEl.innerHTML = html;

  } catch (err) {
    console.error('Ошибка загрузки профиля:', err);
    statsEl.innerHTML = `<p class="account-empty">${t.account_load_error || 'Не удалось загрузить данные'}</p>`;
  }
}

document.getElementById('btn-edit-profile')?.addEventListener('click', () => {
  const statsEl = document.getElementById('account-stats');
  const editForm = document.getElementById('account-edit-form');
  if (!editForm) return;

  document.getElementById('edit-goal').value = currentProfileData.goal || 'just_recipes';
  document.getElementById('edit-gender').value = currentProfileData.gender || 'male';
  document.getElementById('edit-weight').value = currentProfileData.weight || '';
  document.getElementById('edit-height').value = currentProfileData.height || '';
  document.getElementById('edit-age').value = currentProfileData.age || '';
  document.getElementById('edit-activity').value = currentProfileData.activity || '1.55';
  document.getElementById('edit-diet').value = currentProfileData.dietaryPreference || 'none';

  statsEl.style.display = 'none';
  editForm.style.display = 'block';
});

document.getElementById('btn-cancel-edit')?.addEventListener('click', () => {
  document.getElementById('account-edit-form').style.display = 'none';
  document.getElementById('account-stats').style.display = 'block';
});

document.getElementById('btn-save-profile')?.addEventListener('click', async () => {
  if (!currentUser) return;

  const dataToSave = {
    goal: document.getElementById('edit-goal').value || null,
    gender: document.getElementById('edit-gender').value || 'male',
    weight: document.getElementById('edit-weight').value ? Number(document.getElementById('edit-weight').value) : null,
    height: document.getElementById('edit-height').value ? Number(document.getElementById('edit-height').value) : null,
    age: document.getElementById('edit-age').value ? Number(document.getElementById('edit-age').value) : null,
    activity: document.getElementById('edit-activity').value || '1.55',
    dietaryPreference: document.getElementById('edit-diet').value || null,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    await db.collection('users').doc(currentUser.uid).set(dataToSave, { merge: true });
    trackEvent('profile_updated');
    await loadAccountProfile();
  } catch (err) {
    console.error('Ошибка сохранения профиля:', err);
    alert('Не удалось сохранить изменения');
  }
});

// ===== Калорийность блюда по фото =====
const fabCamera = document.getElementById('btn-calorie-camera');
const calorieModal = document.getElementById('calorie-modal');
const btnCloseCalorieModal = document.getElementById('btn-close-calorie-modal');
const caloriePhotoInput = document.getElementById('calorie-photo-input');
const caloriePreviewWrap = document.getElementById('calorie-preview-wrap');
const caloriePhotoPreview = document.getElementById('calorie-photo-preview');
const calorieStatus = document.getElementById('calorie-status');
const calorieResult = document.getElementById('calorie-result');
const calorieDishName = document.getElementById('calorie-dish-name');
const calorieTotal = document.getElementById('calorie-total');
const calorieMacros = document.getElementById('calorie-macros');

fabCamera.addEventListener('click', () => {
  calorieModal.classList.remove('hidden');
  caloriePreviewWrap.classList.add('hidden');
  calorieResult.classList.add('hidden');
  calorieStatus.textContent = '';
  calorieStatus.className = 'analyze-status';
  caloriePhotoInput.click();
});

btnCloseCalorieModal.addEventListener('click', () => {
  calorieModal.classList.add('hidden');
});

caloriePhotoInput.addEventListener('change', async () => {
  const file = caloriePhotoInput.files[0];
  if (!file) {
    calorieModal.classList.add('hidden');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    caloriePhotoPreview.src = e.target.result;
    caloriePreviewWrap.classList.remove('hidden');
  };
  reader.readAsDataURL(file);

  calorieStatus.textContent = translations[currentLang].analyzing || 'Анализирую...';
  calorieStatus.className = 'analyze-status';
  calorieResult.classList.add('hidden');

  try {
    const base64Image = await fileToBase64(file);

    const response = await fetch(`${API_BASE}/estimate-calories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image })
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    const data = await response.json();

    if (data.noFood) {
      calorieStatus.textContent = translations[currentLang].no_food_found || 'Не вижу еды на фото, попробуйте другое фото';
      calorieStatus.className = 'analyze-status warning';
      return;
    }

    if (data.calories === null) {
      throw new Error('No calories in response');
    }

    calorieStatus.textContent = '';
    calorieDishName.textContent = data.dish;
    calorieTotal.textContent = `${data.calories} ккал`;

    calorieMacros.innerHTML = `
      <div><span class="nutrition-value">${data.protein ?? '—'}г</span><span class="nutrition-label">${translations[currentLang].protein_label}</span></div>
      <div><span class="nutrition-value">${data.fat ?? '—'}г</span><span class="nutrition-label">${translations[currentLang].fat_label}</span></div>
      <div><span class="nutrition-value">${data.carbs ?? '—'}г</span><span class="nutrition-label">${translations[currentLang].carbs_label}</span></div>
    `;

    calorieResult.classList.remove('hidden');
    trackEvent('estimate_dish_calories', { calories: data.calories });

  } catch (err) {
    console.error('Ошибка оценки калорий:', err);
    calorieStatus.textContent = translations[currentLang].recognition_error;
    calorieStatus.className = 'analyze-status error';
  }
});

// ===== Дневной рацион =====
const MEAL_ICONS = ['🌅', '☀️', '🌤️', '🌇', '🌙'];
const MEAL_LABELS = {
  2: [
    { ru: 'Завтрак', az: 'Səhər yeməyi', en: 'Breakfast' },
    { ru: 'Ужин', az: 'Şam yeməyi', en: 'Dinner' }
  ],
  3: [
    { ru: 'Завтрак', az: 'Səhər yeməyi', en: 'Breakfast' },
    { ru: 'Обед', az: 'Nahar', en: 'Lunch' },
    { ru: 'Ужин', az: 'Şam yeməyi', en: 'Dinner' }
  ],
  4: [
    { ru: 'Завтрак', az: 'Səhər yeməyi', en: 'Breakfast' },
    { ru: 'Обед', az: 'Nahar', en: 'Lunch' },
    { ru: 'Полдник', az: 'İkindi', en: 'Snack' },
    { ru: 'Ужин', az: 'Şam yeməyi', en: 'Dinner' }
  ],
  5: [
    { ru: 'Завтрак', az: 'Səhər yeməyi', en: 'Breakfast' },
    { ru: 'Перекус', az: 'Qəlyanaltı', en: 'Snack' },
    { ru: 'Обед', az: 'Nahar', en: 'Lunch' },
    { ru: 'Полдник', az: 'İkindi', en: 'Afternoon snack' },
    { ru: 'Ужин', az: 'Şam yeməyi', en: 'Dinner' }
  ]
};

const MEAL_SHARES = {
  2: [0.45, 0.55],
  3: [0.30, 0.40, 0.30],
  4: [0.25, 0.35, 0.15, 0.25],
  5: [0.25, 0.10, 0.30, 0.10, 0.25]
};

let currentMealPlan = {};
let currentMealSlots = [];

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function buildMealSlots() {
  const count = Number(document.getElementById('mealplan-meals-count')?.value || 3);
  const fromStr = document.getElementById('mealplan-time-from')?.value || '08:00';
  const toStr = document.getElementById('mealplan-time-to')?.value || '20:00';

  let fromMin = timeToMinutes(fromStr);
  let toMin = timeToMinutes(toStr);

  if (toMin <= fromMin) toMin += 24 * 60;

  const step = count > 1 ? (toMin - fromMin) / (count - 1) : 0;
  const shares = MEAL_SHARES[count] || MEAL_SHARES[3];
  const labels = MEAL_LABELS[count] || MEAL_LABELS[3];

  const slots = [];
  for (let i = 0; i < count; i++) {
    const mins = Math.round(fromMin + step * i);
    slots.push({
      key: `meal_${i}`,
      share: shares[i] || (1 / count),
      time: minutesToTime(mins),
      icon: MEAL_ICONS[i] || '🍽️',
      label: labels[i] || { ru: `Приём ${i + 1}`, az: `Yemək ${i + 1}`, en: `Meal ${i + 1}` }
    });
  }

  currentMealSlots = slots;
  return slots;
}

document.getElementById('btn-go-mealplan')?.addEventListener('click', () => {
  showScreen('screen-mealplan');
  renderMealPlanScreen();
});

document.getElementById('btn-back-mealplan')?.addEventListener('click', () => {
  showScreen('screen-account');
});

document.getElementById('btn-regenerate-plan')?.addEventListener('click', () => {
  generateMealPlan();
  renderMealPlanList();
});

['mealplan-meals-count', 'mealplan-time-from', 'mealplan-time-to'].forEach(id => {
  document.getElementById(id)?.addEventListener('change', () => {
    generateMealPlan();
    renderMealPlanScreen();
  });
});

function getEligibleRecipes(excludeIds = []) {
  const dietary = currentProfileData.dietaryPreference;
  return recipes.filter(r => {
    if (excludeIds.includes(r.id)) return false;
    if (dietary === 'vegetarian') return r.tags && r.tags.includes('veggie');
    return true;
  });
}

function pickRecipeForSlot(targetCalories, excludeIds) {
  const candidates = getEligibleRecipes(excludeIds)
    .map(r => ({ recipe: r, diff: Math.abs(r.nutrition.calories - targetCalories) }))
    .sort((a, b) => a.diff - b.diff);

  if (candidates.length === 0) return null;

  const topPool = candidates.slice(0, Math.min(3, candidates.length));
  return topPool[Math.floor(Math.random() * topPool.length)].recipe;
}

function generateMealPlan() {
  const slots = buildMealSlots();
  const calc = calculateTargetCalories(currentProfileData);
  const dailyTarget = calc ? calc.target : 2000;

  const usedIds = [];
  const plan = {};

  slots.forEach(slot => {
    const slotTarget = Math.round(dailyTarget * slot.share);
    const recipe = pickRecipeForSlot(slotTarget, usedIds);
    if (recipe) {
      usedIds.push(recipe.id);
      plan[slot.key] = recipe;
    }
  });

  currentMealPlan = plan;
  trackEvent('mealplan_generated', {
    daily_target: dailyTarget,
    meals_count: slots.length
  });
}

function renderMealPlanScreen() {
  const summaryEl = document.getElementById('mealplan-summary');
  const t = translations[currentLang] || {};

  if (!currentProfileData || !currentProfileData.weight || !currentProfileData.height || !currentProfileData.age) {
    summaryEl.innerHTML = `<p class="mealplan-no-profile">${t.mealplan_no_profile || 'Заполните профиль (вес, рост, возраст), чтобы рассчитать рацион'}</p>`;
    document.getElementById('mealplan-list').innerHTML = '';
    const regenBtn = document.getElementById('btn-regenerate-plan');
    if (regenBtn) regenBtn.style.display = 'none';
    return;
  }

  const regenBtn = document.getElementById('btn-regenerate-plan');
  if (regenBtn) regenBtn.style.display = '';

  const calc = calculateTargetCalories(currentProfileData);
  const dailyTarget = calc ? calc.target : 2000;
  const slots = currentMealSlots.length ? currentMealSlots : buildMealSlots();

  summaryEl.innerHTML = `
    <div class="mealplan-summary-item">
      <span class="mealplan-summary-value">${dailyTarget}</span>
      <span class="mealplan-summary-label">${t.calories_label || 'ккал'}</span>
    </div>
    <div class="mealplan-summary-item">
      <span class="mealplan-summary-value">${slots.length}</span>
      <span class="mealplan-summary-label">${t.mealplan_meals_label || 'Приёмов'}</span>
    </div>
    <div class="mealplan-summary-item">
      <span class="mealplan-summary-value">${slots[0]?.time || '—'}–${slots[slots.length - 1]?.time || '—'}</span>
      <span class="mealplan-summary-label">${t.mealplan_timerange_label || 'Время'}</span>
    </div>
  `;

  if (Object.keys(currentMealPlan).length === 0) {
    generateMealPlan();
  }
  renderMealPlanList();
}

function renderMealPlanList() {
  const listEl = document.getElementById('mealplan-list');
  const t = translations[currentLang] || {};
  listEl.innerHTML = '';
  listEl.className = 'mealplan-timeline';

  const slots = currentMealSlots.length ? currentMealSlots : buildMealSlots();

  slots.forEach(slot => {
    const recipe = currentMealPlan[slot.key];
    if (!recipe) return;

    const row = document.createElement('div');
    row.className = 'timeline-row';
    row.innerHTML = `
      <div class="timeline-time-col">
        <span class="timeline-time">${slot.time}</span>
        <span class="timeline-dot">${slot.icon}</span>
        <span class="timeline-line"></span>
      </div>
      <div class="meal-card">
        <div class="meal-slot-label">${slot.label[currentLang] || slot.label.ru}</div>
        <h3>${recipe.name[currentLang]}</h3>
        <div class="meal-card-footer">
          <span class="meal-card-calories">${recipe.nutrition.calories} ${(t.calories_label || 'ккал').toLowerCase()}</span>
          <button class="btn-swap-meal" data-slot="${slot.key}">${t.btn_swap_meal || 'Заменить'}</button>
        </div>
      </div>
    `;
    listEl.appendChild(row);
  });

  listEl.querySelectorAll('.btn-swap-meal').forEach(btn => {
    btn.addEventListener('click', () => openSwapModal(btn.dataset.slot));
  });
}

const swapModal = document.getElementById('swap-modal');
const swapOptionsList = document.getElementById('swap-options-list');
let currentSwapSlot = null;

function openSwapModal(slotKey) {
  currentSwapSlot = slotKey;
  const slot = currentMealSlots.find(s => s.key === slotKey);
  if (!slot) return;

  const calc = calculateTargetCalories(currentProfileData);
  const dailyTarget = calc ? calc.target : 2000;
  const slotTarget = Math.round(dailyTarget * slot.share);

  const usedIds = Object.values(currentMealPlan)
    .filter(r => r.id !== currentMealPlan[slotKey]?.id)
    .map(r => r.id);

  const candidates = getEligibleRecipes(usedIds)
    .sort((a, b) => Math.abs(a.nutrition.calories - slotTarget) - Math.abs(b.nutrition.calories - slotTarget));

  swapOptionsList.innerHTML = '';
  candidates.forEach(recipe => {
    const option = document.createElement('div');
    option.className = 'swap-option-card';
    option.innerHTML = `
      <div class="swap-option-name">${recipe.name[currentLang]}</div>
      <div class="swap-option-cal">${recipe.nutrition.calories} ${(translations[currentLang]?.calories_label || 'ккал').toLowerCase()}</div>
    `;
    option.addEventListener('click', () => {
      currentMealPlan[slotKey] = recipe;
      swapModal.classList.add('hidden');
      renderMealPlanList();
      trackEvent('meal_swapped', { slot: slotKey, new_recipe: recipe.id });
    });
    swapOptionsList.appendChild(option);
  });

  swapModal.classList.remove('hidden');
}

document.getElementById('btn-close-swap-modal')?.addEventListener('click', () => {
  swapModal?.classList.add('hidden');
});
