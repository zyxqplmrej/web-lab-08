const form = document.querySelector('#form');
const titleInput = document.querySelector('#title');
const minutesInput = document.querySelector('#minutes');
const status = document.querySelector('#status');
const list = document.querySelector('#recipes');

async function api(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw Object.assign(new Error(String(response.status)),
      { status: response.status, code: body.error });
  }
  return response.json();
}

const json = (method, data) => ({ method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data) });

function markInvalid(field) {
  titleInput.removeAttribute('aria-invalid');
  minutesInput.removeAttribute('aria-invalid');
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

async function render() {
  const recipes = await api('/api/recipes');
  list.replaceChildren();
  for (const recipe of recipes) {
    const li = document.createElement('li');
    li.textContent = `${recipe.title} — ${recipe.minutes} хв`
      + (recipe.cooked ? ' — приготовано' : '');
    if (!recipe.cooked) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Відзначити приготованим: ' + recipe.title;
      btn.onclick = async () => {
        try {
          await api('/api/recipes/' + recipe.id, json('PATCH', { cooked: true }));
          await render();
          status.textContent = 'Рецепт відзначено приготованим';
        } catch { status.textContent = 'Помилка оновлення'; }
      };
      li.append(' ', btn);
    }
    list.append(li);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await api('/api/recipes', json('POST', {
      title: titleInput.value,
      minutes: minutesInput.value === '' ? null : Number(minutesInput.value)
    }));
    titleInput.value = '';
    minutesInput.value = '';
    markInvalid(null);
    await render();
    status.textContent = 'Рецепт додано';
  } catch (error) {
    if (error.code === 'invalid_title') {
      status.textContent = 'Некоректна назва';
      markInvalid(titleInput);
    } else if (error.code === 'invalid_minutes') {
      status.textContent = 'Некоректний час';
      markInvalid(minutesInput);
    } else {
      status.textContent = 'Помилка сервера';
    }
  }
});

render().catch(() => { status.textContent = 'Помилка завантаження'; });
