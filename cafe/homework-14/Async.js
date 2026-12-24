const USERS_KEY = 'users';
const TOTAL_KEY = 'usersTotal';
const DELAY_MS = 1500;

const list = document.getElementById('users');
const statusText = document.getElementById('status');
const getAllButton = document.getElementById('get-all');
const deleteAllButton = document.getElementById('delete-all');

let users = [];

const REQUIRED_FIELDS = ['id', 'name', 'surname', 'email', 'age'];


const isValidUsers = (data) =>
  Array.isArray(data) &&
  data.every((user) =>
    REQUIRED_FIELDS.every((field) => user?.[field] !== undefined && user[field] !== '')
  );

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function showStatus(text, type = 'info') {
  statusText.textContent = text;
  statusText.className = type;
}

function readStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(USERS_KEY));
    return isValidUsers(data) ? data : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

function saveUsers() {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function fetchUsers() {
  await delay(DELAY_MS); 

  const response = await fetch('users.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!isValidUsers(data.users)) {
    throw new Error('Неверный формат данных в users.json');
  }
  return data.users;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createCard(user) {
  const card = createElement('li', 'card', '');
  const removeButton = createElement('button', 'danger', 'Удалить');
  removeButton.type = 'button';
  removeButton.addEventListener('click', () => deleteUser(user.id));

  card.append(
    createElement('span', 'avatar', `${user.name[0]}${user.surname[0]}`),
    createElement('h2', '', `${user.name} ${user.surname}`),
    createElement('p', 'email', user.email),
    createElement('p', '', `Возраст: ${user.age}`),
    createElement('p', '', user.city ? `Город: ${user.city}` : ''),
    removeButton
  );
  return card;
}

function render() {
  list.replaceChildren(...users.map(createCard));
  deleteAllButton.disabled = users.length === 0;
  showStatus(users.length ? '' : 'Список пуст. Нажмите «Получить всех».');
}

function deleteUser(id) {
  users = users.filter((user) => user.id !== id);
  saveUsers();
  render();
}

async function loadUsers() {
  getAllButton.disabled = true;
  deleteAllButton.disabled = true;
  list.replaceChildren();
  showStatus('Данные загружаются', 'loading');

  try {
    const loaded = await fetchUsers();
    localStorage.setItem(TOTAL_KEY, loaded.length);
    users = loaded;
    saveUsers();
    render();
  } catch (error) {
    console.error(error);
    render(); 
    showStatus('Ошибка при загрузке данных', 'error');
  } finally {
    getAllButton.disabled = false;
  }
}

getAllButton.addEventListener('click', () => {
  if (users.length > 0 && users.length === Number(localStorage.getItem(TOTAL_KEY))) {
    showStatus('Все пользователи уже отображены');
    return;
  }
  loadUsers();
});

deleteAllButton.addEventListener('click', () => {
  users = [];
  saveUsers();
  render();
});

const stored = readStorage();
if (stored) {
  users = stored;
  render();
} else {
  loadUsers();
}