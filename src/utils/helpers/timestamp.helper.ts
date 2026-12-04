export const extractTimeFromTimestamp = (timestamp: string | null): string => {
    if (!timestamp) return '--:--:--';

    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return '--:--:--';

    const formatter = new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'America/Sao_Paulo',
    });

    return formatter.format(date);
};

export const extractHourMinuteFromTimestamp = (
    timestamp: string | null,
): string => {
    if (!timestamp) return '--:--';

    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return '--:--';

    const formatter = new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'America/Sao_Paulo',
    });

    return formatter.format(date);
};

export const formatTimestamp = (timestamp: string | null): string => {
    if (!timestamp) return '--/--/---- --:--:--';

    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return '--/--/---- --:--:--';

    return date
        .toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })
        .replace(',', '');
};

export const parseTimestamp = (timestamp: string | null): Date | null => {
    if (!timestamp) return null;

    const date = new Date(timestamp);

    return isNaN(date.getTime()) ? null : date;
};

export const getUTCHours = (timestamp: string | null): number => {
    if (!timestamp) return 0;
    const match = timestamp.match(/(\d{2}):(\d{2}):(\d{2})/);
    if (match) {
        return parseInt(match[1]);
    }
    return 0;
};

export const isValidTimestamp = (timestamp: string | null): boolean => {
    if (!timestamp) return false;
    const date = new Date(timestamp);
    return !isNaN(date.getTime());
};

export const getSecondsUntilTimestamp = (timestamp: string | null): number => {
    if (!timestamp) return 0;
    const date = parseTimestamp(timestamp);
    if (!date) return 0;
    return Math.floor((date.getTime() - Date.now()) / 1000);
};

export const formatSecondsToTime = (seconds: number): string => {
    if (seconds <= 0) return '00:00:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};
