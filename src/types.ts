export interface StepRecord {
  [dateStr: string]: number; // Date string: "YYYY-MM-DD" -> Steps: number
}

export type ActiveTab = 'calendar' | 'chart' | 'list';

export interface CalendarDay {
  day?: number;
  dateStr?: string;
  steps?: number;
  empty?: boolean;
}

export interface ModalState {
  isOpen: boolean;
  type: 'alert' | 'confirm' | 'warning';
  title: string;
  message: string;
  onConfirm?: (() => void) | null;
}
