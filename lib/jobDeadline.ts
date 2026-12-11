export function jobDeadlineEnd(deadline: string): number {
  return new Date(`${deadline}T23:59:59.999+06:00`).getTime();
}

export function isJobClosed(deadline: string): boolean {
  return Date.now() > jobDeadlineEnd(deadline);
}

export function todayInBangladesh(): string {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
