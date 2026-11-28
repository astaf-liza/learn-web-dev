// ==========================================
// 1. ДАННЫЕ
// ==========================================

// Слоты времени для разных дней недели
const slotsByDay = {
    0: [
        { time: "10:00", available: true },
        { time: "11:30", available: true },
        { time: "13:00", available: false },
        { time: "14:30", available: true },
        { time: "16:00", available: false },
        { time: "17:30", available: true }
    ],
    1: [
        { time: "09:00", available: true },
        { time: "10:30", available: false },
        { time: "12:00", available: true },
        { time: "14:00", available: true },
        { time: "16:00", available: true }
    ],
    2: [
        { time: "10:00", available: true },
        { time: "11:30", available: true },
        { time: "13:00", available: false },
        { time: "15:00", available: true },
        { time: "17:00", available: true }
    ],
    3: [
        { time: "09:30", available: true },
        { time: "11:00", available: true },
        { time: "13:30", available: false },
        { time: "15:00", available: true },
        { time: "17:30", available: true }
    ],
    4: [
        { time: "10:00", available: true },
        { time: "12:00", available: true },
        { time: "14:00", available: false },
        { time: "16:00", available: true }
    ],
    5: [
        { time: "09:00", available: true },
        { time: "11:30", available: true },
        { time: "13:00", available: true },
        { time: "15:30", available: false }
    ],
    6: [
        { time: "10:00", available: true },
        { time: "12:00", available: false },
        { time: "14:30", available: true },
        { time: "16:30", available: true }
    ]
};

// Сегодняшняя дата
const today = new Date();
today.setHours(0, 0, 0, 0);

// ==========================================
// 2. СОСТОЯНИЕ
// ==========================================

const state = {
    currentYear: today.getFullYear(),
    currentMonth: today.getMonth(),
    selectedDate: new Date(today),
    selectedTime: null
};

// ==========================================
// 3. ЧИСТЫЕ ФУНКЦИИ
// ==========================================

// Построение сетки календаря
function buildCalendarGrid(year, month) {
    const firstDay = new Date(year, month, 1);
    
    // Понедельник — первый день недели
    const startDay = (firstDay.getDay() + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPreviousMonth = new Date(year, month, 0).getDate();

    const weeks = [];
    let week = [];

    for (let i = 0; i < 42; i++) {
        let day;
        let otherMonth = false;

        if (i < startDay) {
            day = daysInPreviousMonth - startDay + i + 1;
            otherMonth = true;
        } else if (i >= startDay + daysInMonth) {
            day = i - startDay - daysInMonth + 1;
            otherMonth = true;
        } else {
            day = i - startDay + 1;
        }

        week.push({
            day: day,
            otherMonth: otherMonth
        });

        if (week.length === 7) {
            weeks.push(week);
            week = [];
        }
    }

    return weeks;
}

// Сравнение двух дат
function compareDates(a, b) {
    const d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const d2 = new Date(b.getFullYear(), b.getMonth(), b.getDate());

    if (d1 < d2) return -1;
    if (d1 > d2) return 1;

    return 0;
}

// Проверка, можно ли выбрать дату
function isSelectable(date) {
    return compareDates(date, today) >= 0;
}

// Проверка, является ли дата выбранной
function isSelected(date) {
    return state.selectedDate &&
        date.getFullYear() === state.selectedDate.getFullYear() &&
        date.getMonth() === state.selectedDate.getMonth() &&
        date.getDate() === state.selectedDate.getDate();
}

// Форматирование даты на русском языке
function formatDate(date) {
    return new Intl.DateTimeFormat("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}

// ==========================================
// 4. ОТРИСОВКА И ОБРАБОТЧИКИ
// ==========================================

// Элементы страницы
const calendarGrid = document.querySelector(".calendar-grid");
const monthTitle = document.querySelector(".month-title");
const slotsList = document.querySelector(".slots-list");
const selectionInfo = document.querySelector(".selection-info");

const monthButtons = document.querySelectorAll(".month-btn");

// Отрисовка календаря
function renderCalendar() {
    const monthDate = new Date(
        state.currentYear,
        state.currentMonth,
        1
    );

    monthTitle.textContent = new Intl.DateTimeFormat("ru-RU", {
        month: "long",
        year: "numeric"
    }).format(monthDate);

    const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    let html = "";

    // Названия дней недели
    weekdays.forEach(day => {
        html += `<div class="weekday">${day}</div>`;
    });

    // Числа календаря
    const weeks = buildCalendarGrid(
        state.currentYear,
        state.currentMonth
    );

    weeks.forEach(week => {
        week.forEach(cell => {
            const date = new Date(
                state.currentYear,
                state.currentMonth,
                cell.day
            );

            let classes = "day-cell";

            if (cell.otherMonth) {
                classes += " other-month";
                classes += " disabled";
            } else if (!isSelectable(date)) {
                classes += " disabled";
            }

            if (!cell.otherMonth && isSelected(date)) {
                classes += " selected";
            }

            html += `
                <div
                    class="${classes}"
                    data-day="${cell.day}"
                >
                    ${cell.day}
                </div>
            `;
        });
    });

    calendarGrid.innerHTML = html;

    // Обработчики кликов по датам
    document.querySelectorAll(".day-cell:not(.disabled)")
        .forEach(cell => {
            cell.addEventListener("click", onDayClick);
        });
}

// Выбор дня
function onDayClick(event) {
    const day = Number(event.currentTarget.dataset.day);

    state.selectedDate = new Date(
        state.currentYear,
        state.currentMonth,
        day
    );

    // При смене дня время сбрасывается
    state.selectedTime = null;

    renderCalendar();
    renderSlots();
    updateSelectionInfo();
}

// Отрисовка доступного времени
function renderSlots() {
    if (!state.selectedDate) {
        slotsList.innerHTML = "<p>Сначала выберите дату</p>";
        return;
    }

    const weekday = state.selectedDate.getDay();
    const slots = slotsByDay[weekday];

    let html = "";

    slots.forEach(slot => {
        let classes = "slot-btn";

        if (!slot.available) {
            classes += " busy";
        }

        if (slot.time === state.selectedTime) {
            classes += " selected";
        }

        html += `
            <button
                class="${classes}"
                data-time="${slot.time}"
                ${!slot.available ? "disabled" : ""}
            >
                ${slot.time}
            </button>
        `;
    });

    slotsList.innerHTML = html;

    // Обработчики выбора времени
    document.querySelectorAll(".slot-btn:not(.busy)")
        .forEach(button => {
            button.addEventListener("click", onSlotClick);
        });
}

// Выбор времени
function onSlotClick(event) {
    state.selectedTime = event.currentTarget.dataset.time;

    renderSlots();
    updateSelectionInfo();
}

// Обновление нижней панели
function updateSelectionInfo() {
    if (!state.selectedDate) {
        selectionInfo.innerHTML = "Выберите дату";
        return;
    }

    let text = `Выбрано: <strong>${formatDate(state.selectedDate)}`;

    if (state.selectedTime) {
        text += ` • ${state.selectedTime}`;
    } else {
        text += " • время не выбрано";
    }

    text += "</strong>";

    selectionInfo.innerHTML = text;
}

// Переключение месяцев
function changeMonth(direction) {
    state.currentMonth += direction;

    if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
    }

    if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
    }

    renderCalendar();
}

// Обработчики кнопок месяцев
monthButtons[0].addEventListener("click", () => {
    changeMonth(-1);
});

monthButtons[1].addEventListener("click", () => {
    changeMonth(1);
});

// ==========================================
// 5. ИНИЦИАЛИЗАЦИЯ
// ==========================================

function init() {
    renderCalendar();
    renderSlots();
    updateSelectionInfo();
}

// Запуск программы
init();