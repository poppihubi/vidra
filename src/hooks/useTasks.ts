import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Task, Quadrant, TaskArea } from '../types/task';
import { toDateKey } from '../utils/dates';

// Tarefas ficam no Supabase (tabela public.tasks, protegida por RLS: cada
// usuário só enxerga as próprias). O estado local é atualizado na hora
// (otimista) e a gravação acontece em seguida.

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  quadrant: Quadrant;
  area: TaskArea;
  due_date: string | null;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
}

function fromRow(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? undefined,
    quadrant: r.quadrant,
    area: r.area,
    dueDate: r.due_date ?? undefined,
    completed: r.completed,
    createdAt: r.created_at,
    completedAt: r.completed_at ?? undefined,
  };
}

interface TasksContextValue {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  addTask: (title: string, quadrant: Quadrant, area?: TaskArea, dueDate?: string, description?: string) => void;
  rescheduleTask: (id: string, dueDate: string) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  stats: {
    completedThisWeekCount: number;
    points: number;
    streakDays: number;
    level: number;
  };
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError('Could not load your tasks.');
    } else {
      setTasks((data as TaskRow[]).map(fromRow));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addTask(
    title: string,
    quadrant: Quadrant,
    area: TaskArea = 'personal',
    dueDate?: string,
    description?: string,
  ) {
    const { data, error: err } = await supabase
      .from('tasks')
      .insert({
        title,
        quadrant,
        area,
        due_date: dueDate ?? toDateKey(new Date()),
        description: description ?? null,
      })
      .select()
      .single();
    if (err || !data) {
      setError('Could not save the task.');
      return;
    }
    setTasks((prev) => [fromRow(data as TaskRow), ...prev]);
  }

  async function toggleTask(id: string) {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;
    const completed = !current.completed;
    const completedAt = completed ? new Date().toISOString() : undefined;

    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed, completedAt } : t)));

    const { error: err } = await supabase
      .from('tasks')
      .update({ completed, completed_at: completedAt ?? null })
      .eq('id', id);
    if (err) {
      setError('Could not update the task.');
      load();
    }
  }

  async function rescheduleTask(id: string, dueDate: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, dueDate } : t)));
    const { error: err } = await supabase.from('tasks').update({ due_date: dueDate }).eq('id', id);
    if (err) {
      setError('Could not reschedule the task.');
      load();
    }
  }

  async function removeTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    const { error: err } = await supabase.from('tasks').delete().eq('id', id);
    if (err) {
      setError('Could not remove the task.');
      load();
    }
  }

  // Gamificação básica: pontos = tarefas concluídas, com peso maior pra
  // quadrante "urgente+importante" (mais valor por resolver o que importa).
  const stats = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const completedThisWeek = tasks.filter(
      (t) => t.completed && t.completedAt && new Date(t.completedAt) >= weekAgo,
    );

    const pointsFor = (t: Task) => (t.quadrant === 'urgent-important' ? 15 : 10);
    const points = completedThisWeek.reduce((sum, t) => sum + pointsFor(t), 0);

    const daysActive = new Set(
      completedThisWeek.map((t) => (t.completedAt as string).slice(0, 10)),
    ).size;

    const level = Math.floor(points / 100) + 1;

    return {
      completedThisWeekCount: completedThisWeek.length,
      points,
      streakDays: daysActive,
      level,
    };
  }, [tasks]);

  const value: TasksContextValue = {
    tasks,
    loading,
    error,
    clearError: () => setError(null),
    addTask,
    toggleTask,
    rescheduleTask,
    removeTask,
    stats,
  };

  return React.createElement(TasksContext.Provider, { value }, children);
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return ctx;
}
