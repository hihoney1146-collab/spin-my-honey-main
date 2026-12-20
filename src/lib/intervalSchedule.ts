export type Segment = {
  phase: "work" | "rest";
  /** The move being done (work) or coming up next (rest). */
  move: string;
  /** 1-based round number. */
  round: number;
  seconds: number;
};

export const SECONDS_MIN = 5;
export const SECONDS_MAX = 600;
export const ROUNDS_MIN = 1;
export const ROUNDS_MAX = 10;

export function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * Work on each move in order, with a rest between consecutive moves, for the
 * given number of rounds. A rest of 0 seconds is skipped. There is no rest
 * after the very last move.
 */
export function buildSchedule(
  moves: readonly string[],
  rounds: number,
  workSeconds: number,
  restSeconds: number,
): Segment[] {
  const out: Segment[] = [];
  if (moves.length === 0 || rounds < 1 || workSeconds < 1) return out;
  for (let r = 1; r <= rounds; r++) {
    moves.forEach((move, i) => {
      out.push({ phase: "work", move, round: r, seconds: workSeconds });
      const isLast = r === rounds && i === moves.length - 1;
      if (!isLast && restSeconds > 0) {
        const nextMove = i < moves.length - 1 ? moves[i + 1] : moves[0];
        out.push({ phase: "rest", move: nextMove, round: r, seconds: restSeconds });
      }
    });
  }
  return out;
}

export function totalSeconds(schedule: readonly Segment[]): number {
  return schedule.reduce((sum, s) => sum + s.seconds, 0);
}

export function formatClock(totalSecs: number): string {
  const s = Math.max(0, Math.round(totalSecs));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
