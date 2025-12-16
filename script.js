// Globale Zustandsvariablen
let currentDate = new Date();
let selectedDate = null;
let savedData = JSON.parse(localStorage.getItem('cycleData')) || {};

// =========================================================================
// 1. ICONS (SVG LIBRARY) - Aktualisiert
// =========================================================================

// Hauptfarben
const colorRed = "#ff8a80";
const colorBlue = "#90caf9";
const colorGray = "#cccccc";
const colorGreen = "#a5d6a7";
const colorEnergyFill = "#a5d6a7";
const colorYellow = "#ffeb3b";
const colorWater = "#90caf9";
const colorBlack = "#777777"; // NEU: Für die Bombe

// NEUE FARBEN FÜR SCHLAF
const colorSleepBad = "#ef9a9a"; // Hellrot/Rosa
const colorSleepOk = "#fff176"; // Hellgelb
const colorSleepGood = "#a5d6a7"; // Hellgrün

// Hilfsfunktion zur Erstellung von SVG-Strings
const createSVG = (pathContent, fill = "none", stroke = colorRed) =>
    `<svg viewBox="0 0 24 24" class="custom-icon" style="fill:${fill}; stroke:${stroke}; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round;">${pathContent}</svg>`;

// Spezial-Herz und Batterie (Unverändert)
const heartMedium = `<svg viewBox="0 0 24 24" class="custom-icon"><defs><linearGradient id="heartHalfGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="50%" stop-color="white"/><stop offset="50%" stop-color="${colorRed}"/></linearGradient></defs><path fill="url(#heartHalfGrad)" stroke="${colorRed}" stroke-width="1.5" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const batteryMedium = `<svg viewBox="0 0 24 24" class="custom-icon" style="stroke:${colorGray}; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round;"><defs><linearGradient id="batteryHalfGrad" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="${colorEnergyFill}"/><stop offset="50%" stop-color="white"/></linearGradient></defs><rect x="3" y="7" width="18" height="10" rx="2" ry="2" fill="url(#batteryHalfGrad)"/><line x1="21" y1="10" x2="23" y2="10"/></svg>`;
const femaleSymbol = createSVG(`<circle cx="12" cy="8" r="5"/><path d="M12 13v7M9 17h6"/>`, "none", colorRed);

// NEU: Hilfsfunktion für die neuen Schlaf-Icons (Mond/Sterne)
const createSleepIcon = (quality) => {
    let fill, stars;
    if (quality === 'Schlecht') {
        fill = colorSleepBad;
        stars = 1; // Nur ein kleiner Stern
    } else if (quality === 'Okay') {
        fill = colorSleepOk;
        stars = 2; // Zwei mittlere Sterne
    } else { // Gut
        fill = colorSleepGood;
        stars = 3; // Drei große Sterne
    }

    // Basis ist ein gefüllter Mond
    let icon = `<svg viewBox="0 0 24 24" class="sleep-icon" style="fill:${fill}; stroke:none;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    // Sterne hinzufügen
    if (stars >= 1) icon += `<svg viewBox="0 0 24 24" class="sleep-star" style="position:absolute; top:2px; left:2px; fill:${fill}; stroke:none; width:5px; height:5px;"><polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" transform="translate(14, 5) scale(0.3)"/></svg>`;
    if (stars >= 2) icon += `<svg viewBox="0 0 24 24" class="sleep-star" style="position:absolute; top:2px; left:2px; fill:${fill}; stroke:none; width:5px; height:5px;"><polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" transform="translate(1, 12) scale(0.35)"/></svg>`;
    if (stars >= 3) icon += `<svg viewBox="0 0 24 24" class="sleep-star" style="position:absolute; top:2px; left:2px; fill:${fill}; stroke:none; width:5px; height:5px;"><polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" transform="translate(10, 10) scale(0.4)"/></svg>`;

    return `<span style="position:relative; width:14px; height:14px; display:inline-block;">${icon}</span>`;
};

// NEU: Notiz Icon (Kleiner Stift/Papier)
const noteIcon = createSVG(`<path d="M12 20h9"/><path d="M16.5 3.5l-2 2L19 8.5l2-2c.6-.6.6-1.5 0-2l-2-2c-.6-.6-1.5-.6-2 0z M15 6L3 18v3h3L17 9"/>`, "none", colorGray);

// NEU: Gereizt-Icon (Kugelbombe)
const irritatedBomb = `<svg viewBox="0 0 24 24" class="custom-icon" style="fill:${colorBlack}; stroke:none;"><circle cx="12" cy="15" r="7"/><path d="M12 8l-1.5-6h3L12 8z M12 8v2" fill="${colorYellow}" stroke="${colorYellow}" stroke-width="2"/></svg>`;


const svgs = {
    // BLUTUNG
    dropEmpty: createSVG(`<path d="M12 21.5c-3.5 0-6.5-3-6.5-7 0-2.5 2-5 6.5-12 4.5 7 6.5 9.5 6.5 12 0 4-3 7-6.5 7z"/>`),
    dropMedium: `<svg viewBox="0 0 24 24" class="custom-icon"><defs><linearGradient id="halfGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="50%" stop-color="white"/><stop offset="50%" stop-color="${colorRed}"/></linearGradient></defs><path fill="url(#halfGrad)" stroke="${colorRed}" stroke-width:1.5" d="M12 21.5c-3.5 0-6.5-3-6.5-7 0-2.5 2-5 6.5-12 4.5 7 6.5 9.5 6.5 12 0 4-3 7-6.5 7z"/></svg>`,
    dropFull: createSVG(`<path d="M12 21.5c-3.5 0-6.5-3-6.5-7 0-2.5 2-5 6.5-12 4.5 7 6.5 9.5 6.5 12 0 4-3 7-6.5 7z"/>`, colorRed, colorRed),
    spotting: createSVG(`<circle cx="8" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/>`),
    check: createSVG(`<polyline points="20 6 9 17 4 12"/>`),

    // LIBIDO, ENERGIE, STIMMUNG
    heartSnow: `<svg viewBox="0 0 24 24" class="custom-icon" style="fill:none; stroke:${colorBlue}; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/><path d="M12 8v8M9 11l6 2M9 13l6-2"/></svg>`,
    heartBlueEmpty: createSVG(`<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`, "none", colorBlue),
    heartRedEmpty: createSVG(`<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`),
    heartHalf: heartMedium,
    heartFull: createSVG(`<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`, colorRed, colorRed),
    energyDrained: createSVG(`<path d="M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20z M9 12h6M12 9v6"/>`, "none", colorGray),
    batteryEmpty: createSVG(`<rect x="3" y="7" width="18" height="10" rx="2" ry="2"/><line x1="21" y1="10" x2="23" y2="10"/>`, "none", colorGray),
    batteryMedium: batteryMedium,
    batteryFull: createSVG(`<rect x="3" y="7" width="18" height="10" rx="2" ry="2"/> <line x1="21" y1="10" x2="23" y2="10"/>`, colorEnergyFill, colorGray),
    bolt: createSVG(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`, colorYellow, colorGray),
    sun: createSVG(`<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>`),
    raincloud: `<svg viewBox="0 0 24 24" class="custom-icon" style="fill:none; stroke:${colorGray}; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round;"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M10 20v2.5M14 20v2.5M12 20v2.5" stroke="${colorWater}"/></svg>`,
    stressed: `<svg viewBox="0 0 24 24" class="custom-icon" style="fill:none; stroke:${colorGray}; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round;"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><polygon points="13 14 9 20 12 20 11 22 15 16 12 16 13 14" fill="${colorYellow}" stroke="${colorYellow}"/></svg>`,
    irritated: irritatedBomb, // GEÄNDERT: Kugelbombe
    calm: createSVG(`<path d="M2 12s4-4 10-4 10 4 10 4 M3 16s4-3 9-3 9 3 9 3"/>`, "none", colorGreen),
    femaleSymbol: femaleSymbol,

    // NEUE ICONS (Mond/Sterne)
    sleepBad: createSleepIcon('Schlecht'),
    sleepOk: createSleepIcon('Okay'),
    sleepGood: createSleepIcon('Gut'),
    noteIcon: noteIcon,
};

const iconMap = {
    period: {
        spotting: svgs.spotting,
        light: svgs.dropEmpty,
        medium: svgs.dropMedium,
        heavy: svgs.dropFull,
        end: svgs.check
    },
    libido: {
        '1': svgs.heartSnow,
        '2': svgs.heartBlueEmpty,
        '3': svgs.heartRedEmpty,
        '4': svgs.heartHalf,
        '5': svgs.heartFull
    },
    energy: {
        '1': svgs.energyDrained,
        '2': svgs.batteryEmpty,
        '3': svgs.batteryMedium,
        '4': svgs.batteryFull,
        '5': svgs.bolt
    },
    mood: {
        happy: svgs.sun,
        sad: svgs.raincloud,
        stressed: svgs.stressed,
        irritated: svgs.irritated, // GEÄNDERT
        calm: svgs.calm,
    },
    // NEUE ICON MAPPING
    sleep: {
        'Schlecht': svgs.sleepBad,
        'Okay': svgs.sleepOk,
        'Gut': svgs.sleepGood
    }
};

// =========================================================================
// 2. HAUPTFUNKTIONEN (Unverändert)
// =========================================================================

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById('current-month').textContent =
        currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });

    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    // Wochentage (Unverändert)
    const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    weekdays.forEach(day => {
        const header = document.createElement('div');
        header.classList.add('weekday-header');
        header.textContent = day;
        grid.appendChild(header);
    });

    // Padding Days (Unverändert)
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const startDayIndex = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1;

    for (let i = 0; i < startDayIndex; i++) {
        const emptyCell = document.createElement('div');
        grid.appendChild(emptyCell);
    }

    // Tage rendern (Unverändert)
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const cell = document.createElement('div');
        const dateString = formatDate(date);

        cell.classList.add('day-cell');
        cell.onclick = () => openModal(date);

        // Tagesnummer
        const dayNumber = document.createElement('div');
        dayNumber.classList.add('day-number');
        dayNumber.textContent = day;
        cell.appendChild(dayNumber);

        // Markiere heute
        if (date.toDateString() === today.toDateString()) {
            cell.classList.add('today');
        }

        const fertilityInfo = calculateFertility(date);

        // Hintergrundfarben Fruchtbarkeit (wird von Periode überschrieben falls nötig)
        if (fertilityInfo.isFertile) {
            if (fertilityInfo.intensity === 3) cell.classList.add('fertile-3');
            else if (fertilityInfo.intensity === 2) cell.classList.add('fertile-2');
            else cell.classList.add('fertile-1');
        }

        displayData(cell, dateString, fertilityInfo);

        grid.appendChild(cell);
    }
}

function displayData(cell, dateString, fertilityInfo) {
    const data = savedData[dateString];

    // Hintergrundfarbe Periode (Überschreibt Fruchtbarkeit)
    if (data && data.period) {
        cell.classList.remove('fertile-1', 'fertile-2', 'fertile-3');

        if (data.period === 'light') cell.classList.add('period-light');
        else if (data.period === 'medium') cell.classList.add('period-medium');
        else if (data.period === 'heavy') cell.classList.add('period-heavy');
        else if (data.period === 'spotting') cell.classList.add('period-spotting');
        else if (data.period === 'end') cell.classList.add('period-end');
    }

    // ICON Raster (2x3 Raster)
    const emojiContainer = document.createElement('div');
    emojiContainer.classList.add('day-emojis-container');
    let icons = [];

    if (data) {
        // Slot 1 (Links Oben): Periode/Fruchtbarkeit
        if (data.period && iconMap.period[data.period]) {
            icons.push(iconMap.period[data.period]);
        } else if (fertilityInfo && fertilityInfo.isOvulation) {
            icons.push(svgs.femaleSymbol);
        } else {
            icons.push(null);
        }

        // Slot 2 (Rechts Oben): Libido
        if (data.libido && iconMap.libido[data.libido]) icons.push(iconMap.libido[data.libido]);
        else icons.push(null);

        // Slot 3 (Links Mitte): Energie
        if (data.energy && iconMap.energy[data.energy]) icons.push(iconMap.energy[data.energy]);
        else icons.push(null);

        // Slot 4 (Rechts Mitte): Stimmung
        if (data.mood && iconMap.mood[data.mood]) icons.push(iconMap.mood[data.mood]);
        else icons.push(null);

        // Slot 5 (Links Unten): Schlafqualität **VERTAUSCHT**
        if (data.sleep && iconMap.sleep[data.sleep]) icons.push(iconMap.sleep[data.sleep]);
        else icons.push(null);

        // Slot 6 (Rechts Unten): Notizen **VERTAUSCHT**
        if (data.note) icons.push(svgs.noteIcon);
        else icons.push(null);

    } else {
        // Anzeige nur des Eisprungs, falls keine Daten eingetragen
        if (fertilityInfo && fertilityInfo.isOvulation) {
            // [Period/Ovulation, Libido, Energy, Mood, Sleep, Note]
            icons = [svgs.femaleSymbol, null, null, null, null, null]; // Reihenfolge angepasst
        }
    }

    if (icons.some(i => i !== null)) {
        icons.forEach(icon => {
            const span = document.createElement('span');
            span.innerHTML = icon || '';
            emojiContainer.appendChild(span);
        });
        cell.appendChild(emojiContainer);
    }
}

// =========================================================================
// 3. LOGIK: Fruchtbarkeit (Basierend auf End-Tag - Unverändert)
// =========================================================================

function getRelevantPeriodEnd(calendarDate) {
    const dates = Object.keys(savedData).sort();
    let relevantEnd = null;

    for (const dateStr of dates) {
        if (new Date(dateStr) > calendarDate) break;

        if (savedData[dateStr].period === 'end') {
            relevantEnd = new Date(dateStr);
        }
    }
    return relevantEnd;
}

function calculateFertility(calendarDate) {
    let result = { isFertile: false, intensity: 0, isOvulation: false };

    const relevantEnd = getRelevantPeriodEnd(calendarDate);

    if (relevantEnd) {
        const diffTime = calendarDate - relevantEnd;
        const daysSinceEnd = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (daysSinceEnd >= 5 && daysSinceEnd <= 11) {
            result.isFertile = true;

            if (daysSinceEnd === 9) {
                result.intensity = 3;
                result.isOvulation = true;
            }
            else if (daysSinceEnd >= 7 && daysSinceEnd <= 10) {
                result.intensity = 2;
            }
            else {
                result.intensity = 1;
            }
        }
    }

    return result;
}

// =========================================================================
// 4. HILFSFUNKTIONEN & EVENT LISTENERS (Unverändert)
// =========================================================================

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function openModal(date) {
    selectedDate = formatDate(date);
    document.getElementById('modal-date').textContent = date.toLocaleDateString('de-DE');
    const data = savedData[selectedDate] || {};

    // Daten aus localStorage in das Modal laden
    document.getElementById('period-flow').value = data.period || '';
    document.getElementById('libido').value = data.libido || '';
    document.getElementById('energy').value = data.energy || '';
    document.getElementById('mood').value = data.mood || '';

    // Daten für Schlaf und Notizen laden
    document.getElementById('sleep').value = data.sleep || '';
    document.getElementById('note').value = data.note || '';


    document.getElementById('dataModal').style.display = 'block';
}

function saveData() {
    if (!selectedDate) return;

    const period = document.getElementById('period-flow').value;
    const libido = document.getElementById('libido').value;
    const energy = document.getElementById('energy').value;
    const mood = document.getElementById('mood').value;

    // Werte für Schlaf und Notizen holen
    const sleep = document.getElementById('sleep').value;
    const note = document.getElementById('note').value.trim();


    // Nur speichern, wenn mindestens ein Wert eingetragen ist
    if (period || libido || energy || mood || sleep || note) {
        savedData[selectedDate] = { period, libido, energy, mood, sleep, note };
    } else {
        delete savedData[selectedDate];
    }

    localStorage.setItem('cycleData', JSON.stringify(savedData));
    document.getElementById('dataModal').style.display = 'none';
    renderCalendar();
}

function goToToday() {
    currentDate = new Date();
    renderCalendar();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    renderCalendar();

    document.getElementById('prev-month').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('next-month').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // Event Listener für den Heute-Button
    document.getElementById('today-button').addEventListener('click', goToToday);


    document.getElementById('save-data').addEventListener('click', saveData);
    document.querySelector('.close-button').addEventListener('click', () => {
        document.getElementById('dataModal').style.display = 'none';
    });

    window.onclick = function (event) {
        if (event.target == document.getElementById('dataModal')) {
            document.getElementById('dataModal').style.display = 'none';
        }
    };

    document.getElementById('clear-data-button').addEventListener('click', () => {
        if (confirm('Wirklich alles löschen?')) {
            localStorage.removeItem('cycleData');
            savedData = {};
            renderCalendar();
        }
    });
});