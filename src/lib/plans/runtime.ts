import type { WeeklyWorkout } from "@/lib/plans/schema";

export function getTodayIsoDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getCurrentDayNumber(startDate: string | null, duration: number) {
  if (!startDate) {
    return 1;
  }

  const start = new Date(`${startDate}T00:00:00`);
  const today = new Date(`${getTodayIsoDate()}T00:00:00`);
  const diffInDays = Math.floor((today.getTime() - start.getTime()) / 86400000);

  return Math.min(Math.max(diffInDays + 1, 1), duration);
}

export function getWorkoutForDay(workouts: WeeklyWorkout[], dayNumber: number) {
  const workoutIndex = (Math.max(dayNumber, 1) - 1) % workouts.length;
  return workouts[workoutIndex] ?? null;
}
