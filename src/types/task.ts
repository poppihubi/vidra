import { toDateKey } from '../utils/dates';

export type Quadrant =
  | 'urgent-important' // Fazer agora
  | 'important-not-urgent' // Planejar
  | 'urgent-not-important' // Delegar
  | 'neither'; // Eliminar

// Área da vida: o Vidra junta trabalho e vida pessoal no mesmo lugar.
export type TaskArea = 'work' | 'personal';

export interface Task {
  id: string;
  title: string;
  description?: string;
  quadrant: Quadrant;
  area?: TaskArea; // tarefas antigas não têm; contam como 'personal'
  dueDate?: string; // 'YYYY-MM-DD' — dia planejado; sem data = hoje
  completed: boolean;
  createdAt: string; // ISO date
  completedAt?: string; // ISO date
}

export const AREA_LABELS: Record<TaskArea, string> = {
  work: 'Work',
  personal: 'Personal life',
};

export function areaOf(task: Task): TaskArea {
  return task.area ?? 'personal';
}

// Dia em que a tarefa está planejada. Tarefas sem data contam como "hoje".
export function dueKeyOf(task: Task): string {
  return task.dueDate ?? toDateKey(new Date());
}

export const QUADRANT_LABELS: Record<Quadrant, { title: string; hint: string }> = {
  'urgent-important': { title: 'Urgent + Important', hint: 'Do now' },
  'important-not-urgent': { title: 'Important, not urgent', hint: 'Plan' },
  'urgent-not-important': { title: 'Urgent, not important', hint: 'Delegate' },
  neither: { title: 'Not urgent, not important', hint: 'Eliminate' },
};

export const QUADRANT_ORDER: Quadrant[] = [
  'urgent-important',
  'important-not-urgent',
  'urgent-not-important',
  'neither',
];

// Mesmos 4 quadrantes de sempre, com outra roupagem: em vez de falar de
// "prioridade", o Painel de Energia fala de onde o combustível do dia está
// indo. Usado só pela EnergyDashboardScreen — a Matriz "clássica" continua
// usando QUADRANT_LABELS.
export const ENERGY_ZONE_LABELS: Record<Quadrant, { emoji: string; title: string; description: string }> = {
  'important-not-urgent': {
    emoji: '⚡',
    title: 'Power Zone',
    description: 'What builds your future — business, training, personal growth.',
  },
  'urgent-important': {
    emoji: '🎯',
    title: 'Focus Mode',
    description: "Today's fires. Solve them and free up mental space.",
  },
  'urgent-not-important': {
    emoji: '⏳',
    title: 'Distraction Zone',
    description: 'Boring tasks that steal your time. Knock them out fast.',
  },
  neither: {
    emoji: '🗑',
    title: 'Daily Trash',
    description: 'Only steals time and energy. Swipe to remove.',
  },
};
