// HOLO only interprets this bounded, read-only display contract.
export const MAX_PROJECTION_BYTES = 8192;
export const TASK_PHASES = [
  "pending", "working", "waiting", "paused", "completed", "stopped", "timed_out", "rejected", "failed",
] as const;
export type TaskPhase = typeof TASK_PHASES[number];
export interface SunProjection {
  readonly format: "sun-projection/0.1";
  readonly source: "synthetic_environment";
  readonly entity: "Sun";
  readonly tick: number;
  readonly stopped: boolean;
  readonly resting: boolean;
  readonly reserve: number;
  readonly hydration: number;
  readonly warmth: number | null;
  readonly task_phase: TaskPhase;
  readonly trace_sha256: string;
}
const KEYS = [
  "format", "source", "entity", "tick", "stopped", "resting", "reserve",
  "hydration", "warmth", "task_phase", "trace_sha256",
] as const;
const unit100 = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 100;

export function parseSunProjection(text: string): SunProjection {
  if (new TextEncoder().encode(text).byteLength > MAX_PROJECTION_BYTES) {
    throw new Error("Tệp vượt giới hạn 8 KiB.");
  }
  let input: unknown;
  try { input = JSON.parse(text); }
  catch { throw new Error("Tệp không phải JSON hợp lệ."); }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Yêu cầu một đối tượng sun-projection/0.1.");
  }
  const x = input as Record<string, unknown>;
  if (Object.keys(x).length !== KEYS.length || !KEYS.every((key) => Object.hasOwn(x, key))) {
    throw new Error("Các trường không đúng hợp đồng sun-projection/0.1.");
  }
  if (x.format !== "sun-projection/0.1" ||
      x.source !== "synthetic_environment" || x.entity !== "Sun") {
    throw new Error("Chỉ nhận bản chiếu tổng hợp của Sun.");
  }
  if (typeof x.tick !== "number" || !Number.isSafeInteger(x.tick) || x.tick < 0 ||
      typeof x.stopped !== "boolean" || typeof x.resting !== "boolean" ||
      !unit100(x.reserve) || !unit100(x.hydration) ||
      (x.warmth !== null && !unit100(x.warmth)) ||
      !TASK_PHASES.includes(x.task_phase as TaskPhase) ||
      typeof x.trace_sha256 !== "string" || !/^[0-9a-f]{64}$/.test(x.trace_sha256)) {
    throw new Error("Dữ liệu hoặc giới hạn trạng thái không hợp lệ.");
  }
  // Copy only explicit fields; never inject an imported value into renderer commands.
  return Object.freeze({
    format: x.format, source: x.source, entity: x.entity, tick: x.tick,
    stopped: x.stopped, resting: x.resting, reserve: x.reserve,
    hydration: x.hydration, warmth: x.warmth,
    task_phase: x.task_phase as TaskPhase, trace_sha256: x.trace_sha256,
  });
}

export async function readSunProjection(file: Pick<Blob, "size" | "arrayBuffer">): Promise<SunProjection> {
  if (file.size > MAX_PROJECTION_BYTES) throw new Error("Tệp vượt giới hạn 8 KiB.");
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > MAX_PROJECTION_BYTES) throw new Error("Tệp vượt giới hạn 8 KiB.");
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new Error("Tệp phải dùng UTF-8 hợp lệ."); }
  return parseSunProjection(text);
}
