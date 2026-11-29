// Функция для получения текущей даты с сервера
export async function fetchToday() {
  const response = await fetch('/api/booking/today');
  if (!response.ok) throw new Error('Ошибка сети при получении сегодняшней даты');
  return response.json();
}

// Функция для получения слотов на конкретную дату
export async function fetchSlots(date) {
  // Форматируем дату в строку для запроса (например, 2026-11-05)
  const dateString = date.toISOString().split('T')[0]; 
  const response = await fetch(`/api/slots?date=${dateString}`);
  if (!response.ok) throw new Error('Ошибка сети при получении слотов');
  return response.json();
}