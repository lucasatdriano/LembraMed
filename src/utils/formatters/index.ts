import {
    extractHourMinuteFromTimestamp,
    extractTimeFromTimestamp,
    formatTimestamp,
    parseTimestamp,
} from '../helpers/timestamp.helper';

const Formatters = {
    extractTime: extractTimeFromTimestamp,
    extractHourMinute: extractHourMinuteFromTimestamp,
    formatTimestamp: formatTimestamp,
    parseTimestamp: parseTimestamp,
    toSaoPauloDate: (date: Date) => {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Sao_Paulo',
        }).format(date);
    },
    splitPeriod: (period: string) => {
        if (
            !period ||
            period.trim() === '' ||
            period === 'Período indefinido'
        ) {
            return { start: undefined, end: undefined };
        }
        const [start, end] = period.split(' - ');
        return { start, end };
    },
    formatPeriod: (periodstart: string | null, periodend: string | null) => {
        const hasPeriodStart =
            periodstart && periodstart !== 'null' && periodstart.trim() !== '';

        const hasPeriodEnd =
            periodend && periodend !== 'null' && periodend.trim() !== '';

        if (!hasPeriodStart && !hasPeriodEnd) {
            return 'Período indefinido';
        }

        const startDate = hasPeriodStart
            ? Formatters.formatDate(periodstart!)
            : 'Data indefinida';
        const endDate = hasPeriodEnd
            ? Formatters.formatDate(periodend!)
            : 'Data indefinida';

        return `${startDate} - ${endDate}`;
    },
    formatHour: (input: string) => {
        const numbers = input.replace(/\D/g, '');

        if (numbers.length <= 2) {
            return numbers;
        } else {
            return `${numbers.slice(0, 2)}:${numbers.slice(2, 4)}`;
        }
    },
    formatPhoneNumber: (phoneNumber: string) => {
        const cleaned = phoneNumber.replace(/\D/g, '');

        if (cleaned.length <= 3) {
            return cleaned;
        } else if (cleaned.length <= 6) {
            return cleaned.replace(/(\d{2})(\d{0,4})/, '($1) $2');
        } else if (cleaned.length <= 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        } else {
            return cleaned.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
        }
    },
    formatDate: (date: Date | string | null) => {
        if (!date) return '';

        if (typeof date === 'string') {
            const dateOnly = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (dateOnly) {
                return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`;
            }

            const parsed = new Date(date);
            if (!isNaN(parsed.getTime())) {
                return new Intl.DateTimeFormat('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    timeZone: 'America/Sao_Paulo',
                }).format(parsed);
            }
        }

        const dateObj = typeof date === 'string' ? new Date(date) : date;
        const year = dateObj.getFullYear();
        const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        const day = dateObj.getDate().toString().padStart(2, '0');

        return `${day}/${month}/${year}`;
    },
    formatDateTime: (date: Date | string | null) => {
        if (!date) return '';

        if (typeof date === 'string' && date.includes('T')) {
            return formatTimestamp(date);
        }

        if (typeof date === 'string' && date.includes('-')) {
            const [year, month, day] = date.split('-');
            return `${day}/${month}/${year}`;
        }

        const dateObj = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(dateObj.getTime())) return '';

        const year = dateObj.getFullYear();
        const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        const day = dateObj.getDate().toString().padStart(2, '0');
        const hours = dateObj.getHours().toString().padStart(2, '0');
        const minutes = dateObj.getMinutes().toString().padStart(2, '0');

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    },
    formatToISO: (dateString: string | undefined) => {
        if (!dateString) return undefined;

        const [day, month, year] = dateString.split('/');
        return `${year}-${month}-${day}`;
    },
    formatName: (name: string) => {
        if (!name || name.trim() === '') return '';

        const words = name.split(' ');

        return words
            .map((word, index) => {
                if (word.length <= 2) {
                    return word.toLowerCase();
                }

                if (index === 0) {
                    return (
                        word.charAt(0).toUpperCase() +
                        word.slice(1).toLowerCase()
                    );
                }

                return (
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                );
            })
            .join(' ');
    },
};

export default Formatters;
