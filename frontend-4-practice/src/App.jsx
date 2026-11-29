import React, { useState, useEffect } from 'react';
import { fetchToday, fetchSlots } from './api';

const MONTHS = ['ЯНВАРЬ', 'ФЕВРАЛЬ', 'МАРТ', 'АПРЕЛЬ', 'МАЙ', 'ИЮНЬ', 'ИЮЛЬ', 'АВГУСТ', 'СЕНТЯБРЬ', 'ОКТЯБРЬ', 'НОЯБРЬ', 'ДЕКАБРЬ'];
const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

export default function App() {
  // Состояния для данных с сервера
  const [todayDate, setTodayDate] = useState(null); 
  const [selectedDate, setSelectedDate] = useState(null); 
  const [slots, setSlots] = useState([]); 
  const [selectedTime, setSelectedTime] = useState(null);

  // Состояния загрузки и ошибок
  const [isLoadingToday, setIsLoadingToday] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [error, setError] = useState(null);

  // Состояние для листания календаря
  const [viewDate, setViewDate] = useState(new Date());

  // 1. Загрузка "Сегодня" при открытии страницы
  useEffect(() => {
    async function loadToday() {
      try {
        setIsLoadingToday(true);
        const todayData = await fetchToday(); 
        
        const actualToday = new Date(todayData.year, todayData.month, todayData.day);
        
        setTodayDate(actualToday);
        setSelectedDate(actualToday); 
        setViewDate(new Date(actualToday.getFullYear(), actualToday.getMonth(), 1)); 
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoadingToday(false);
      }
    }
    loadToday();
  }, []);

  // 2. Загрузка слотов при смене выбранной даты
  useEffect(() => {
    if (!selectedDate) return;

    async function loadSlots() {
      try {
        setIsLoadingSlots(true);
        setError(null);
        const slotsData = await fetchSlots(selectedDate);
        setSlots(slotsData);
        setSelectedTime(null); // Сбрасываем время!
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoadingSlots(false);
      }
    }
    loadSlots();
  }, [selectedDate]);

  // Обработчик клика по дню
  const handleDayClick = (date) => {
    setSelectedDate(date);
  };

  // Листание месяцев
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));

  // Генерация сетки календаря
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  let firstDayIndex = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) calendarCells.push(null);
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), i));
  }

  // Форматирование выбранной даты
  const formatSelectedDate = () => {
    if (!selectedDate) return 'Загрузка...';
    const day = selectedDate.getDate();
    const month = MONTHS[selectedDate.getMonth()].toLowerCase();
    return selectedTime ? `${day} ${month}, ${selectedTime}` : `${day} ${month} (время не выбрано)`;
  };

  // Если идет первая загрузка
  if (isLoadingToday) {
    return <div className="loader">Загрузка приложения...</div>;
  }

  // Если произошла ошибка сервера
  if (error) {
    return (
      <div className="error-screen">
        <h2>Произошла ошибка</h2>
        <p>{error}</p>
        <p>Проверьте, запущен ли сервер (npm run dev).</p>
      </div>
    );
  }return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <strong className="logo-title">BARBER SHOP</strong>
          <span className="logo-subtitle">МУЖСКОЙ СТИЛЬ И УХОД</span>
        </div>
        <nav className="nav">
          <a href="#" className="nav-link active">ЗАПИСЬ</a>
        </nav>
      </header>

      <main className="main-content">
        <div className="booking-container">
          
          {/* КАЛЕНДАРЬ */}
          <section className="calendar-section">
            <h2 className="section-title">ВЫБЕРИТЕ ДАТУ
И ВРЕМЯ ЗАПИСИ</h2>
            
            <div className="month-selector">
              <button onClick={prevMonth} className="nav-btn">&lt;</button>
              <span className="current-month">{MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
              <button onClick={nextMonth} className="nav-btn">&gt;</button>
            </div>

            <div className="calendar-grid">
              {WEEKDAYS.map(day => <div key={day} className="weekday">{day}</div>)}

              {calendarCells.map((date, index) => {
                if (!date) return <div key={`empty-${index}`} className="day-cell empty"></div>;

                const isPast = date < todayDate; 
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
            
            {isLoadingSlots ? (
              <div className="slots-loader">Загрузка слотов...</div>
            ) : (
              <div className="time-slots">
                {slots.map(slot => {
                  const isUnavailable = !slot.available;
                  const isSelected = selectedTime === slot.time;

                  return (
                    <button
                      key={slot.time}
                      className={`time-btn ${isUnavailable ? 'unavailable' : ''} ${isSelected ? 'selected' : ''}`}
                      onClick={() => !isUnavailable && setSelectedTime(slot.time)}
                      disabled={isUnavailable}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            )}

            {/* НИЖНЯЯ ПАНЕЛЬ */}
            <aside className="summary-panel">
              <div className="summary-info">
                <span className="summary-label">Вы выбрали:</span>
                <span className="summary-value">{formatSelectedDate()}</span>
              </div>
              <button className="submit-btn" disabled={!selectedTime}>
                ДАЛЕЕ
              </button>
            </aside>
          </section>

        </div>
      </main>
    </div>
  );
}