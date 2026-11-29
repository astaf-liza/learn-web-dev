// --- СОСТОЯНИЕ ---
const state = {
    currentYear: 2026,
    currentMonth: 10, // Ноябрь (в JS месяцы с 0)
    selectedDate: new Date(2026, 10, 5), // Выбрано 5 ноября 2026
    selectedTime: null,
};

const monthsNames = ['ЯНВАРЬ', 'ФЕВРАЛЬ', 'МАРТ', 'АПРЕЛЬ', 'МАЙ', 'ИЮНЬ', 'ИЮЛЬ', 'АВГУСТ', 'СЕНТЯБРЬ', 'ОКТЯБРЬ', 'НОЯБРЬ', 'ДЕКАБРЬ'];

// Хардкод слотов (какие-то доступны, какие-то нет)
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

// DOM Элементы
const calendarGrid = document.getElementById('calendar-grid');
const currentMonthDisplay = document.getElementById('current-month-display');
const timeSlotsContainer = document.getElementById('time-slots');
const summaryValue = document.getElementById('summary-value');
const submitBtn = document.getElementById('submit-btn');

// Получаем сегодняшнюю дату для блокировки прошлого
const today = new Date();
today.setHours(0, 0, 0, 0); // Обнуляем время для точного сравнения

// --- ФУНКЦИИ ---

// 1. Отрисовка календаря
function renderCalendar() {
    // Обновляем заголовок
    currentMonthDisplay.textContent = `${monthsNames[state.currentMonth]} ${state.currentYear}`;

    // Очищаем старые дни (оставляем первые 7 элементов - дни недели)
    const dayCells = calendarGrid.querySelectorAll('.day-cell');
    dayCells.forEach(cell => cell.remove());

    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    let firstDayIndex = new Date(state.currentYear, state.currentMonth, 1).getDay();
    firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Пн = 0, Вс = 6

    // Добавляем пустые ячейки в начале
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'day-cell empty';
        calendarGrid.appendChild(emptyCell);
    }

    // Отрисовываем дни
    for (let i = 1; i <= daysInMonth; i++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'day-cell';
        dayCell.textContent = i;

        const cellDate = new Date(state.currentYear, state.currentMonth, i);
        
        // Проверка, совпадает ли дата с выбранной
        const isSelected = state.selectedDate && 
                           cellDate.getDate() === state.selectedDate.getDate() && 
                           cellDate.getMonth() === state.selectedDate.getMonth() && 
                           cellDate.getFullYear() === state.selectedDate.getFullYear();

        if (isSelected) {
            dayCell.classList.add('selected');
        }

        // Проверка на прошлое
        if (cellDate < today) {
            dayCell.classList.add('disabled');
        } else {
            // Если день не прошел, вешаем обработчик клика
            dayCell.addEventListener('click', () => onDayClick(cellDate));
        }

        calendarGrid.appendChild(dayCell);
    }
}

// 2. Клик по дню
function onDayClick(date) {
    state.selectedDate = date;
    state.selectedTime = null; // ОБЯЗАТЕЛЬНО сбрасываем время при смене дня!
    
    renderCalendar(); // Перерисовываем, чтобы обновить выделение
    renderTimeSlots(); // Перерисовываем слоты (время сбросилось)
    updateSummary();   // Обновляем нижнюю панель
}

// 3. Отрисовка слотов времени
function renderTimeSlots() {
    timeSlotsContainer.innerHTML = ''; // Очищаем

    timeSlotsData.forEach(slot => {
        const btn = document.createElement('button');
        btn.className = 'time-btn';
        btn.textContent = slot.time;
        btn.type = 'button';

        if (!slot.available) {
            btn.classList.add('unavailable');
            btn.disabled = true;
        } else {
            if (state.selectedTime === slot.time) {
                btn.classList.add('selected');
            }
            
            //клика по свободному времени
            btn.addEventListener('click', () => {
                state.selectedTime = slot.time;
                renderTimeSlots(); // Перерисовать для обновления класса selected
                updateSummary();
            });
        }

        timeSlotsContainer.appendChild(btn);
    });
}

// 4. Обновление нижней панели
function updateSummary() {
    if (!state.selectedDate) {
        summaryValue.textContent = 'Дата не выбрана';
        submitBtn.disabled = true;
        return;
    }

    const day = state.selectedDate.getDate();
    const month = monthsNames[state.selectedDate.getMonth()].toLowerCase();
    
    if (state.selectedTime) {
        summaryValue.textContent = `${day} ${month}, ${state.selectedTime}`;
        submitBtn.disabled = false; // Разрешено нажать "Далее"
    } else {
        summaryValue.textContent = `${day} ${month} (время не выбрано)`;
        submitBtn.disabled = true;  // Запрещено, пока не выбрано время
    }
}

// 5. Листание месяцев
document.getElementById('prev-month').addEventListener('click', () => {
    state.currentMonth--;
    if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
    }
    renderCalendar();
});

document.getElementById('next-month').addEventListener('click', () => {
    state.currentMonth++;
    if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
    }
    renderCalendar();
});

// --- ИНИЦИАЛИЗАЦИЯ ---
// Запускаем всё при загрузке страницы
renderCalendar();
renderTimeSlots();
updateSummary(); Обработчик