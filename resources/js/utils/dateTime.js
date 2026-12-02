export const APP_TIMEZONE = 'Asia/Jakarta';

/**
 * Mengurai berbagai format tanggal/waktu dari Laravel (ISO 8601 dengan zona,
 * string MySQL/SQLite tanpa zona wall-clock WIB, maupun YYYY-MM-DD) secara
 * konsisten terhadap zona waktu Asia/Jakarta (WIB, UTC+07:00).
 */
export function parseAppDate(value) {
    if (!value) {
        return null;
    }

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }

    const raw = String(value).trim();
    if (!raw) {
        return null;
    }

    // Tanggal murni YYYY-MM-DD → anggap 00:00:00 WIB
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const parsed = new Date(`${raw}T00:00:00+07:00`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    // Datetime wall-clock WIB tanpa suffix zona ("YYYY-MM-DD HH:mm(:ss)" / "YYYY-MM-DDTHH:mm(:ss)")
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?(\.\d+)?$/.test(raw)) {
        const normalized = raw.replace(' ', 'T');
        const withSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)
            ? `${normalized}:00`
            : normalized;
        const parsed = new Date(`${withSeconds}+07:00`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    // ISO 8601 lengkap yang sudah menyertakan zona (Z atau ±HH:MM)
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format tanggal (default: "02 Desember 2026"; opsi month: 'short' → "02 Des 2026").
 */
export function formatTanggal(value, { month = 'long' } = {}) {
    if (!value) {
        return '-';
    }

    const parsed = parseAppDate(value);
    if (!parsed) {
        return String(value);
    }

    return new Intl.DateTimeFormat('id-ID', {
        timeZone: APP_TIMEZONE,
        day: '2-digit',
        month,
        year: 'numeric',
    }).format(parsed);
}

/**
 * Format tanggal & jam (default: "02 Des 2026, 17.15"; opsi month: 'long').
 */
export function formatWaktu(value, { month = 'short' } = {}) {
    if (!value) {
        return '-';
    }

    const parsed = parseAppDate(value);
    if (!parsed) {
        return String(value);
    }

    return new Intl.DateTimeFormat('id-ID', {
        timeZone: APP_TIMEZONE,
        day: '2-digit',
        month,
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(parsed);
}

/**
 * Format tanggal & jam lengkap dengan nama hari dalam WIB.
 */
export function formatWaktuLengkap(value) {
    if (!value) {
        return '-';
    }

    const parsed = parseAppDate(value);
    if (!parsed) {
        return String(value);
    }

    return new Intl.DateTimeFormat('id-ID', {
        timeZone: APP_TIMEZONE,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(parsed);
}

function extractWibParts(date) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(date);

    const map = {};
    for (const part of parts) {
        if (part.type !== 'literal') {
            map[part.type] = part.value;
        }
    }

    return map;
}

/**
 * Mengembalikan tanggal hari ini dalam format YYYY-MM-DD (WIB) untuk atribut max <input type="date">.
 */
export function getTodayDateWib() {
    const p = extractWibParts(new Date());
    return `${p.year}-${p.month}-${p.day}`;
}

/**
 * Mengembalikan waktu saat ini dalam format YYYY-MM-DDTHH:mm (WIB) untuk <input type="datetime-local">.
 */
export function getNowDateTimeLocalWib() {
    const p = extractWibParts(new Date());
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/**
 * Mengonversi nilai datetime ke format YYYY-MM-DDTHH:mm (WIB) untuk <input type="datetime-local">.
 */
export function toDateTimeLocalWib(value) {
    if (!value) {
        return '';
    }

    const raw = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
        return raw;
    }

    const parsed = parseAppDate(raw);
    if (!parsed) {
        return '';
    }

    const p = extractWibParts(parsed);
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/**
 * Mengonversi nilai date ke format YYYY-MM-DD (WIB) untuk <input type="date">.
 */
export function toDateInputWib(value) {
    if (!value) {
        return '';
    }

    const raw = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return raw;
    }

    const parsed = parseAppDate(raw);
    if (!parsed) {
        return '';
    }

    const p = extractWibParts(parsed);
    return `${p.year}-${p.month}-${p.day}`;
}
