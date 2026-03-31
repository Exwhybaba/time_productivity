import axios from 'axios';
import type { ScheduleEntry, WeekPlan, NewWeekPlanTask, UpdateWeekPlan } from './types';

// ✅ Use env variable so it works in both dev and production
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3500/api';

// ── Schedule ──────────────────────────────────────────────────────────
export const getSchedule = () => 
  axios.get<ScheduleEntry[]>(`${API_URL}/schedule`);

export const getScheduleByDay = (day: string) => 
  axios.get<ScheduleEntry[]>(`${API_URL}/schedule?day=${day}`);

export const createScheduleEntry = (data: Omit<ScheduleEntry, '_id' | 'createdAt' | 'updatedAt'>) => 
  axios.post<ScheduleEntry>(`${API_URL}/schedule`, data);

export const updateScheduleEntry = (id: string, data: Partial<Omit<ScheduleEntry, '_id'>>) => 
  axios.put<ScheduleEntry>(`${API_URL}/schedule/${id}`, data);

export const deleteScheduleEntry = (id: string) => 
  axios.delete(`${API_URL}/schedule/${id}`);

// ── Programming Plan ──────────────────────────────────────────────────
export const getProgrammingPlans = () => 
  axios.get<WeekPlan[]>(`${API_URL}/programming-plan`);

export const createProgrammingPlan = (data: Omit<WeekPlan, '_id' | 'createdAt' | 'updatedAt'> & { tasks: NewWeekPlanTask[] }) => 
  axios.post<WeekPlan>(`${API_URL}/programming-plan`, data);

export const updateProgrammingPlan = (id: string, data: UpdateWeekPlan) => 
  axios.put<WeekPlan>(`${API_URL}/programming-plan/${id}`, data);

// Toggle a single task's completed status — avoids sending the full plan
export const togglePlanTask = (planId: string, taskId: string, completed: boolean) =>
  axios.patch<WeekPlan>(`${API_URL}/programming-plan/${planId}/tasks/${taskId}`, { completed });

export const deleteProgrammingPlan = (id: string) => 
  axios.delete(`${API_URL}/programming-plan/${id}`);

export const getProgress = (date: string) =>
  axios.get(`${API_URL}/progress/${date}`);

export const getAllProgress = () =>
  axios.get(`${API_URL}/progress`);

export const toggleProgressEntry = (date: string, entryId: string) =>
  axios.patch(`${API_URL}/progress/${date}/toggle/${entryId}`);