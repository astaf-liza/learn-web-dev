// Фейковая база данных
export const database = {
  // Сегодняшняя дата (её запрашивает клиент при загрузке)
  today: { day: 5, month: 10, year: 2026 }, // Ноябрь (месяц 10 в JS)

  // Функция генерации слотов на день (для примера генерируем случайные)
  getSlots: (dateString) => {
    // В реальности тут был бы запрос к БД. 
    // Мы просто возвращаем массив слотов.
    return [
      { time: '10:00', available: true },
      { time: '10:30', available: false }, // занято
      { time: '11:00', available: true },
      { time: '11:30', available: true },
      { time: '12:00', available: true },
      { time: '12:30', available: false },
      { time: '13:00', available: true },
      { time: '13:30', available: true },
      { time: '14:00', available: true },
      { time: '14:30', available: true },
      { time: '15:00', available: true },
      { time: '15:30', available: true }
    ];
  }
};