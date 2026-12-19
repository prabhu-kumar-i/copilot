export type Card = {
  id: string;
  title: string;
  details: string;
};

export type Column = {
  id: string;
  title: string;
  cards: Card[];
};

export const initialColumns: Column[] = [
  {
    id: "backlog",
    title: "Backlog",
    cards: [
      { id: "card-1", title: "Landing page refresh", details: "Update the hero, social proof, and primary conversion section." },
      { id: "card-2", title: "Customer research", details: "Summarize feedback from the latest interviews." },
      { id: "card-3", title: "Analytics plan", details: "Define the events needed for the next release." },
    ],
  },
  {
    id: "todo",
    title: "To Do",
    cards: [
      { id: "card-4", title: "Design handoff", details: "Review final components with the product team." },
      { id: "card-5", title: "Write launch copy", details: "Prepare announcement copy and release notes." },
    ],
  },
  {
    id: "progress",
    title: "In Progress",
    cards: [
      { id: "card-6", title: "Mobile navigation", details: "Build and test the responsive menu states." },
      { id: "card-7", title: "Account settings", details: "Complete profile editing and validation states." },
    ],
  },
  {
    id: "review",
    title: "Review",
    cards: [
      { id: "card-8", title: "Billing checkout", details: "Final QA for plan selection and payment confirmation." },
      { id: "card-9", title: "Empty states", details: "Check copy and illustrations across the dashboard." },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      { id: "card-10", title: "Brand audit", details: "Aligned typography, color, and component usage." },
      { id: "card-11", title: "Sprint kickoff", details: "Goals and owners shared with the full team." },
    ],
  },
];

export function renameColumn(columns: Column[], columnId: string, title: string): Column[] {
  return columns.map((column) => (column.id === columnId ? { ...column, title } : column));
}

export function addCard(columns: Column[], columnId: string, card: Card): Column[] {
  return columns.map((column) =>
    column.id === columnId ? { ...column, cards: [...column.cards, card] } : column,
  );
}

export function deleteCard(columns: Column[], cardId: string): Column[] {
  return columns.map((column) => ({
    ...column,
    cards: column.cards.filter((card) => card.id !== cardId),
  }));
}

export function moveCard(
  columns: Column[],
  activeId: string,
  targetId: string,
): Column[] {
  const sourceColumnIndex = columns.findIndex((column) =>
    column.cards.some((card) => card.id === activeId),
  );
  if (sourceColumnIndex === -1) return columns;

  const sourceColumn = columns[sourceColumnIndex];
  const cardIndex = sourceColumn.cards.findIndex((card) => card.id === activeId);
  const card = sourceColumn.cards[cardIndex];

  const targetColumnIndex = columns.findIndex((column) =>
    column.id === targetId || column.cards.some((item) => item.id === targetId),
  );
  if (targetColumnIndex === -1) return columns;

  const targetColumn = columns[targetColumnIndex];
  if (sourceColumnIndex === targetColumnIndex) {
    if (targetId === sourceColumn.id) return columns;
    const targetIndex = targetColumn.cards.findIndex((item) => item.id === targetId);
    if (targetIndex === -1 || targetIndex === cardIndex) return columns;
    const cards = [...sourceColumn.cards];
    cards.splice(cardIndex, 1);
    cards.splice(targetIndex, 0, card);
    return columns.map((column, index) => (index === sourceColumnIndex ? { ...column, cards } : column));
  }

  const sourceCards = sourceColumn.cards.filter((item) => item.id !== activeId);
  const targetCards = [...targetColumn.cards];
  const targetIndex = targetColumn.cards.findIndex((item) => item.id === targetId);
  targetCards.splice(targetIndex >= 0 ? targetIndex : targetCards.length, 0, card);

  return columns.map((column, index) => {
    if (index === sourceColumnIndex) return { ...column, cards: sourceCards };
    if (index === targetColumnIndex) return { ...column, cards: targetCards };
    return column;
  });
}
