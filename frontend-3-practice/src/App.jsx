import React, { useState } from 'react';

// Данные слотов (перенесли из нативной версии)
const timeSlotsData = [
  { time: '12:00', available: false },
  { time: '12:30', available: false },
  { time: '13:00', available: true },
  { time: '13:30', available: true },
  { time: '14:00', available: true },
  { time: '14:30', available: true },
  { time: '15:00', available: true },
  { time: '15:30', available: true }
];

const MONTHS = ['ЯНВАРЬ', 'ФЕВРАЛЬ', 'МАРТ', 'АПРЕЛЬ', 'МАЙ', 'ИЮНЬ', 'ИЮЛЬ', 'АВГУСТ', 'СЕНТЯБРЬ', 'ОКТЯБРЬ', 'НОЯБРЬ', 'ДЕКАБРЬ'];
const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

export default function App() {
  // 1. Состояния (вместо глобальных переменных)
  // Выбранная дата (по умолчанию 5 ноября 2026)
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 10, 5)); 
  // Выбранное время (по умолчанию null)
  const [selectedTime, setSelectedTime] = useState(null);
  
  // Состояние для отображаемого месяца (чтобы можно было листать)
  const [viewDate, setViewDate] = useState(new Date(2026, 10, 1));

  // Получаем "сегодня" для блокировки прошлых дней
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 2. Обработчики (вместо addEventListener)
  
  // Клик по дню
  const handleDayClick = (date) => {
    setSelectedDate(date);
    setSelectedTime(null); // Обязательно сбрасываем время при смене дня!
  };

  // Клик по времени
  const handleTimeClick = (time) => {
    setSelectedTime(time);
  };

  // Листание месяцев
  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  // 3. Генерация сетки календаря для текущего отображаемого месяца
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  let firstDayIndex = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Пн = 0

  // Создаем массив ячеек (пустые + дни)
  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) calendarCells.push(null);
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), i));
  }

  // Форматирование даты для нижней панели
  const formatSelectedDate = () => {
    if (!selectedDate) return 'Дата не выбрана';
    const day = selectedDate.getDate();
    const month = MONTHS[selectedDate.getMonth()].toLowerCase();
    return selectedTime ? `${day} ${month}, ${selectedTime}` : `${day} ${month} (время не выбрано)`;
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <strong className="logo-title">BARBER SHOP</strong>
          <span className="logo-subtitle">МУЖСКОЙ СТИЛЬ И УХОД</span>
        </div>
        <nav className="nav">
          <a href="#" className="nav-link">ГЛАВНАЯ</a>
          <a href="#" className="nav-link">МАСТЕРА</a>
          <a href="#" className="nav-link">УСЛУГИ</a>
          <a href="#" className="nav-link active">ЗАПИСЬ</a>
          <a href="#" className="nav-link">ОТЗЫВЫ</a>
        </nav>
      </header>

      <main className="main-content">
        <section className="steps-indicator">
          <div className="step completed"><span className="step-circle"></span><span className="step-text">Услуга</span></div>
          <div className="step active"><span className="step-circle"></span><span className="step-text">Дата и время</span></div>
          <div className="step"><span className="step-circle"></span><span className="step-text">Подтверждение</span></div>
        </section>

        <div className="booking-container">
          
          {/* КАЛЕНДАРЬ */}
          <section className="calendar-section">
            <h2 className="section-title">ВЫБЕРИТЕ ДАТУ
И ВРЕМЯ ЗАПИСИ</h2>
            
            <div className="month-selector">
              <button onClick={prevMonth} className="nav-btn" type="button">&lt;</button><span className="current-month">{MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
              <button onClick={nextMonth} className="nav-btn" type="button">&gt;</button>
            </div>

            <div className="calendar-grid">
              {/* Дни недели */}
              {WEEKDAYS.map(day => (
                <div key={day} className="weekday">{day}</div>
              ))}

              {/* Дни месяца через .map() */}
              {calendarCells.map((date, index) => {
                if (!date) return <div key={`empty-${index}`} className="day-cell empty"></div>;

                const isPast = date < today;
                const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

                return (
                  <div 
                    key={date.toISOString()} 
                    className={`day-cell ${isPast ? 'disabled' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick={() => !isPast && handleDayClick(date)}
                  >
                    {date.getDate()}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ВРЕМЯ */}
          <section className="time-section">
            <h3 className="subsection-title">ДОСТУПНОЕ ВРЕМЯ</h3>
            
            <div className="time-slots">
              {/* Слоты времени через .map() */}
              {timeSlotsData.map(slot => {
                const isUnavailable = !slot.available;
                const isSelected = selectedTime === slot.time;

                return (
                  <button
                    key={slot.time} // Уникальный ключ
                    className={`time-btn ${isUnavailable ? 'unavailable' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick={() => !isUnavailable && handleTimeClick(slot.time)}
                    disabled={isUnavailable}
                    type="button"
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>

            {/* НИЖНЯЯ ПАНЕЛЬ */}
            <aside className="summary-panel">
              <div className="summary-info">
                <span className="summary-label">Вы выбрали:</span>
                <span className="summary-value">{formatSelectedDate()}</span>
              </div>
              <button 
                className="submit-btn" 
                type="button" 
                disabled={!selectedTime}
              >
                ДАЛЕЕ
              </button>
            </aside>
          </section>

        </div>
      </main>

      <footer className="footer">
        <div className="footer-logo">
          <strong>BARBER SHOP</strong>

          <span>Стиль.Качество</span>
        </div>
        <div className="footer-contacts">
          <p>+7 (900) 123-45-67</p>
          <p>Ул.Центральная, 10</p>
        </div>
      </footer>
    </div>
  );
}