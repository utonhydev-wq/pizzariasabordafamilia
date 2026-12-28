import { BRAND } from '../data/brand';

export interface StoreStatus {
  isOpen: boolean;
  compactLabel: 'Aberto' | 'Fechado';
  fullLabel: string;
  currentHour: number;
  currentMinute: number;
}

/**
 * Computes whether Pizzaria Sabor da Família is currently open in America/Sao_Paulo timezone.
 * Operating hours: every day (Monday to Sunday), 18:00 to 00:00 (18 <= hour < 24).
 */
export function getStoreStatus(now: Date = new Date()): StoreStatus {
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    timeZone: BRAND.hours.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const minutePart = parts.find((p) => p.type === 'minute')?.value ?? '0';

  const currentHour = Number.parseInt(hourPart, 10) % 24;
  const currentMinute = Number.parseInt(minutePart, 10);

  const isOpen = currentHour >= BRAND.hours.openHour && currentHour < BRAND.hours.closeHour;

  return {
    isOpen,
    compactLabel: isOpen ? 'Aberto' : 'Fechado',
    fullLabel: isOpen ? 'Aberto agora • Fecha às 00:00' : 'Fechado agora • Abre hoje às 18:00',
    currentHour,
    currentMinute,
  };
}
