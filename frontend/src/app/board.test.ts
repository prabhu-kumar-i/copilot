import { describe, expect, it } from "vitest";
import {
  addCard,
  deleteCard,
  initialColumns,
  moveCard,
  renameColumn,
} from "./board";

describe("board state", () => {
  it("starts with exactly five fixed columns", () => {
    expect(initialColumns).toHaveLength(5);
  });

  it("renames a column without changing cards", () => {
    const result = renameColumn(initialColumns, "backlog", "Ideas");
    expect(result[0].title).toBe("Ideas");
    expect(result[0].cards).toEqual(initialColumns[0].cards);
  });

  it("adds and deletes a card", () => {
    const withCard = addCard(initialColumns, "todo", {
      id: "test-card",
      title: "Test task",
      details: "Test details",
    });
    expect(withCard[1].cards.at(-1)?.title).toBe("Test task");

    const removed = deleteCard(withCard, "test-card");
    expect(removed[1].cards.some((card) => card.id === "test-card")).toBe(false);
  });

  it("moves a card to another column", () => {
    const result = moveCard(initialColumns, "card-1", "done");
    expect(result[0].cards.some((card) => card.id === "card-1")).toBe(false);
    expect(result[4].cards.some((card) => card.id === "card-1")).toBe(true);
  });

  it("reorders cards within a column", () => {
    const result = moveCard(initialColumns, "card-1", "card-3");
    expect(result[0].cards.map((card) => card.id)).toEqual([
      "card-2",
      "card-3",
      "card-1",
    ]);
  });
});
