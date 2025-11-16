const { request } = require('playwright');

(async () => {
  const apiRequest = await request.newContext();
  
  const response = await apiRequest.post('https://medvidi.com/api/patient', {
    data: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      diagnosis: 'Depression',
    }
  });

  console.log(response.status()); // Проверка HTTP статус кода
  const data = await response.json();
  console.log(data); // Печать данных ответа от API

  // Проверка успешного создания записи
  if (data.id) {
    console.log('Patient created successfully with ID:', data.id);
  }

  await apiRequest.dispose();
})();
