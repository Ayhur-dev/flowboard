export function toCard(card: {
  id: string;
  board: unknown;
  list: unknown;
  title: string;
  description?: string | null;
  position: number;
  assignees: unknown[];
  labels: string[];
  dueDate?: Date | null;
}) {
  return {
    id: card.id,
    board: String(card.board),
    list: String(card.list),
    title: card.title,
    description: card.description ?? "",
    position: card.position,
    assignees: card.assignees.map(String),
    labels: [...card.labels],
    dueDate: card.dueDate ?? null,
  };
}

export function toList(list: {
  id: string;
  board: unknown;
  title: string;
  position: number;
}) {
  return {
    id: list.id,
    board: String(list.board),
    title: list.title,
    position: list.position,
  };
}
