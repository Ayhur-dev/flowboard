import { AppError } from "../utils/AppError";

export const POSITION_GAP = 1000;
const MIN_GAP = 1e-6;

interface Neighbors {
  prev: number | null;
  next: number | null;
}

export function endPosition(last?: number) {
  return last === undefined ? POSITION_GAP : last + POSITION_GAP;
}

function between({ prev, next }: Neighbors) {
  if (prev === null && next === null) return POSITION_GAP;
  if (prev === null) return (next as number) - POSITION_GAP;
  if (next === null) return prev + POSITION_GAP;
  return (prev + next) / 2;
}

function isCrowded({ prev, next }: Neighbors) {
  return prev !== null && next !== null && next - prev < MIN_GAP;
}

interface ResolveOptions {
  prevId?: string | null;
  nextId?: string | null;
  loadPosition: (id: string) => Promise<number | null>;
  rebalance: () => Promise<void>;
}

export async function resolvePosition({
  prevId,
  nextId,
  loadPosition,
  rebalance,
}: ResolveOptions) {
  const read = async (): Promise<Neighbors> => {
    const prev = prevId ? await loadPosition(prevId) : null;
    const next = nextId ? await loadPosition(nextId) : null;

    if ((prevId && prev === null) || (nextId && next === null)) {
      throw new AppError(400, "Neighbour not found in the destination");
    }

    if (prev !== null && next !== null && prev >= next) {
      throw new AppError(
        409,
        "The order changed, please refresh and try again",
      );
    }

    return { prev, next };
  };

  let neighbors = await read();

  if (isCrowded(neighbors)) {
    await rebalance();
    neighbors = await read();
  }

  return between(neighbors);
}
