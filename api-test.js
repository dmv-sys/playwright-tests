const { request } = require('playwright');           // Импортируем объект request из Playwright для выполнения HTTP-запросов (API-запросов).
const fs = require('fs');                            // Импортируем модуль fs (file system) из Node.js для записи и чтения файлов.

(async () => {                                       // Создаём асинхронную анонимную функцию (IIFE), которая будет запускаться сразу.
  try {                                              // Открываем блок try для обработки возможных ошибок.
    const apiRequest = await request.newContext();   // Создаём новый контекст для API-запросов. Контекст включает куки, заголовки и другие параметры.

    // Отправляем GET-запрос для получения списка пользователей с тестового API.
    const response = await apiRequest.get(           // Отправляем HTTP GET-запрос.
      'https://jsonplaceholder.typicode.com/users'   // URL публичного API, который возвращает список пользователей в формате JSON.
    );

    console.log('HTTP status:', response.status());  // Логируем статус ответа от сервера (например, 200 — успешный запрос).

    if (!response.ok()) {                            // Проверяем, что запрос был успешным (статус ответа 200–299).
      console.error('Request failed');               // Если запрос неуспешен, выводим ошибку.
      console.error('Status code:', response.status()); // Логируем код статуса ошибки.
      await apiRequest.dispose();                    // Освобождаем ресурсы контекста API, так как больше не будем его использовать.
      return;                                        // Прерываем выполнение функции, так как ответ с ошибкой.
    }

    const contentType = response.headers()['content-type']; // Получаем значение заголовка Content-Type из ответа.
    console.log('Content-Type:', contentType);       // Логируем тип контента, чтобы убедиться, что это JSON.

    if (!contentType || !contentType.includes('application/json')) { // Проверяем, что контент — это JSON.
      console.error('Expected JSON response but got:', contentType); // Если это не JSON, выводим ошибку.
      const textBody = await response.text();        // Читаем тело ответа как текст (например, если это HTML).
      console.error('Response body (text):', textBody); // Логируем текстовую версию ответа для отладки.
      await apiRequest.dispose();                    // Освобождаем ресурсы контекста API.
      return;                                        // Прерываем выполнение, так как ожидаем был JSON.
    }

    const users = await response.json();             // Парсим тело ответа как JSON, получаем массив пользователей.

    console.log('Total users received:', users.length); // Логируем количество пользователей, чтобы убедиться, что данные получены.

    const simplifiedUsers = users.map((user) => {    // Преобразуем список пользователей, оставив только нужные поля.
      return {                                       // Возвращаем объект с id, name и email каждого пользователя.
        id: user.id,                                 // id пользователя.
        name: user.name,                             // имя пользователя.
        email: user.email                            // email пользователя.
      };                                             // Завершаем объект для каждого пользователя.
    });                                              // Возвращаем новый массив объектов с нужными полями (id, name, email).

    simplifiedUsers.sort((a, b) => {                 // Сортируем массив пользователей по имени (name).
      return a.name.localeCompare(b.name);           // Используем localeCompare для сортировки строк в алфавитном порядке.
    });                                              // Завершаем сортировку.

    const jsonOutput = JSON.stringify(               // Преобразуем массив пользователей в строку JSON с красивым форматированием.
      simplifiedUsers,                               // Массив пользователей, который нужно сериализовать в JSON.
      null,                                          // null — не фильтруем поля (оставляем все).
      2                                              // 2 пробела для отступов при форматировании JSON (для удобства чтения).
    );                                               // Завершаем сериализацию объекта в строку JSON.

    const outputFileName = 'users.json';             // Задаём имя файла, в который будем записывать данные.

    fs.writeFileSync(                                // Синхронно записываем строку JSON в файл.
      outputFileName,                                // Имя файла, который нужно создать или перезаписать.
      jsonOutput,                                    // Строка с отформатированным JSON.
      'utf8'                                         // Кодировка для записи в файл (utf8 — стандартная кодировка).
    );                                               // Завершаем запись в файл.

    console.log(`JSON with users has been written to ${outputFileName}`); // Логируем сообщение об успешной записи в файл.

    console.log('JSON preview:\n', jsonOutput);      // Дополнительно выводим содержимое JSON в консоль, чтобы увидеть результат.

    await apiRequest.dispose();                      // Освобождаем ресурсы API-контекста, так как мы завершили работу с запросом.

  } catch (error) {                                  // Блок catch для перехвата и обработки ошибок.
    console.error('Unexpected error occurred:', error); // Логируем ошибку, если она произошла.
  }                                                  // Завершаем блок catch.
})();                                                // Немедленно вызываем асинхронную функцию (IIFE), чтобы начать выполнение кода.
