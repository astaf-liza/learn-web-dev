import React, { useState } from "react";

const timeSlots = [
    "09:00", "10:00",
    "11:00", "12:00",
    "13:00", "14:00",
    "15:00", "16:00",
    "17:00", "18:00"
];

const busySlots = ["10:00", "13:00", "16:00"];

const weekdays = [
    "Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"
];

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function App() {
    const today = new Date();

    const [selectedDate, setSelectedDate] = useState(today);
    const [selectedTime, setSelectedTime] = useState(null);
    const [currentMonth, setCurrentMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startOffset = (firstDay.getDay() + 6) % 7;
    const totalDays = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const calendarDays = Array.from(
        { length: totalDays },
        (_, index) => {
            const day = index - startOffset + 1;
            return new Date(year, month, day);
        }
    );

    const monthName = currentMonth.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
    });

    const changeMonth = (direction) => {
        setCurrentMonth(
            new Date(year, month + direction, 1)
        );
    };

    const selectDate = (date) => {
        setSelectedDate(date);
        setSelectedTime(null);
    };

    const isPastDate = (date) => {
        return dateKey(date) < dateKey(today);
    };

    const selectedDateText = selectedDate.toLocaleDateString(
        "ru-RU",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    const handleNext = () => {
        if (!selectedDate || !selectedTime) return;

        alert(
            `Вы выбрали дату: ${selectedDateText}\nВремя: ${selectedTime}`
        );
    };

    return (
        <div className="app">

            <header className="header">
                <div className="logo">Booking</div>

                <nav className="nav">
                    <a href="#calendar">Главная</a>
                    <a href="#calendar">Запись</a>
                    <a href="#footer">Контакты</a>
                </nav>

                <button className="login-btn">
                    Войти
                </button>
            </header>

            <main className="main-content">

                <div className="steps">
                    <div className="step active">
                        1. Дата и время
                    </div>
                    <div className="step">
                        2. Подтверждение
                    </div>
                    <div className="step">
                        3. Готово
                    </div>
                </div>

                <div className="booking-container" id="calendar">

                    <section className="calendar-section">

                        <h2 className="section-title">
                            Выберите дату
                        </h2>

                        <div className="calendar-header">

                            <button
                                className="month-btn"
                                onClick={() => changeMonth(-1)}
                                aria-label="Предыдущий месяц"
                            >
                                ‹
                            </button>

                            <div className="month-title">
                                {monthName}
                            </div>

                            <button
                                className="month-btn"
                                onClick={() => changeMonth(1)}
                                aria-label="Следующий месяц">
                                ›
                            </button>

                        </div>

                        <div className="calendar-grid">

                            {weekdays.map((day) => (
                                <div
                                    className="weekday"
                                    key={day}
                                >
                                    {day}
                                </div>
                            ))}

                            {calendarDays.map((date, index) => {
                                const otherMonth =
                                    date.getMonth() !== month;

                                const disabled =
                                    otherMonth || isPastDate(date);

                                const selected =
                                    dateKey(date) === dateKey(selectedDate);

                                return (
                                    <button
                                        key={index}
                                        className={[
                                            "day-cell",
                                            otherMonth ? "other-month" : "",
                                            disabled && !otherMonth ? "disabled" : "",
                                            selected ? "selected" : ""
                                        ].filter(Boolean).join(" ")}
                                        disabled={disabled}
                                        onClick={() => selectDate(date)}
                                    >
                                        {date.getDate()}
                                    </button>
                                );
                            })}

                        </div>
                    </section>

                    <section className="slots-section">

                        <h2 className="section-title">
                            Выберите время
                        </h2>

                        <p className="selection-info">
                            {selectedDateText}
                        </p>

                        <div className="slots-list">

                            {timeSlots.map((time) => {
                                const busy = busySlots.includes(time);

                                return (
                                    <button
                                        key={time}
                                        disabled={busy}
                                        className={[
                                            "slot-btn",
                                            busy ? "busy" : "",
                                            selectedTime === time ? "selected" : ""
                                        ].filter(Boolean).join(" ")}
                                        onClick={() => setSelectedTime(time)}
                                    >
                                        {time}
                                    </button>
                                );
                            })}

                        </div>
                    </section>

                </div>
            </main>

            <footer className="footer" id="footer">

                <div className="selection-info">
                    {selectedTime
                        ? `Выбрано: ${selectedDateText}, ${selectedTime}`
                        : "Выберите дату и свободное время"}
                </div>

                <button
                    className="next-btn"
                    disabled={!selectedTime}
                    onClick={handleNext}
                >
                    Далее
                </button>

            </footer>

        </div>
    );
}

export default App;