// Импортируем тест-раннер и expect из @playwright/test
const { test, expect } = require('@playwright/test');
const fs = require('fs'); // Для записи файла (как и раньше)

// Описываем тестовый сценарий
test('users API returns valid users and writes JSON file', async ({ request }) => {
  // Делаем GET-запрос к публичному API
  const response = await request.get('https://jsonplaceholder.typicode.com/users');

  // Проверяем, что ответ успешный (статус 200–299)
  expect(response.ok()).toBeTruthy();

  // Проверяем, что тип контента — JSON
  const contentType = response.headers()['content-type'];
  expect(contentType).toBeTruthy();
  expect(contentType.includes('application/json')).toBeTruthy();

  // Парсим тело ответа как JSON
  const users = await response.json();

  // Проверяем, что вернулся непустой массив
  expect(Array.isArray(users)).toBe(true);
  expect(users.length).toBeGreaterThan(0);

  // Проверяем, что у каждого пользователя есть name и email
  for (const user of users) {
    expect(user).toHaveProperty('name');
    expect(user).toHaveProperty('email');
    expect(typeof user.name).toBe('string');
    expect(typeof user.email).toBe('string');
  }

  // Делаем упрощённый массив только с нужными полями
  const simplifiedUsers = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
  }));

  // Сортируем по имени
  simplifiedUsers.sort((a, b) => a.name.localeCompare(b.name));

  // Готовим красивый JSON для файла
  const jsonOutput = JSON.stringify(simplifiedUsers, null, 2);

  // Пишем в файл (users.json в корне проекта)
  fs.writeFileSync('users.json', jsonOutput, 'utf8');

  // Дополнительная проверка: файл реально создался и не пустой
  const fileContent = fs.readFileSync('users.json', 'utf8');
  expect(fileContent.length).toBeGreaterThan(0);
});
