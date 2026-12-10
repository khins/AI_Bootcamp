import { describe, expect, it } from "vitest";
import { boardReducer, createBoard } from "./board";

describe("board state", () => {
  it("starts with five columns and unique sample cards", () => {
    const board = createBoard();
    expect(board).toHaveLength(5);
    const ids = board.flatMap(column => column.cards.map(card => card.id));
    expect(ids.length).toBe(8);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("creates independent initial state", () => {
    const first = createBoard(); first[0].cards.pop();
    expect(createBoard()[0].cards).toHaveLength(2);
  });
  it("renames only the selected column and trims whitespace", () => {
    const board = createBoard();
    const next = boardReducer(board, { type: "rename", columnId: "ideas", name: "  Backlog  " });
    expect(next[0].name).toBe("Backlog"); expect(board[0].name).toBe("Ideas");
    expect(next[1]).toBe(board[1]); expect(next).toHaveLength(5);
  });
  it("rejects a blank column name", () => {
    const board = createBoard();
    expect(boardReducer(board, { type: "rename", columnId: "ideas", name: "   " })).toBe(board);
  });
  it("adds a trimmed card to the selected column without mutating state", () => {
    const board = createBoard();
    const next = boardReducer(board, { type: "add", columnId: "review", card: { id: "new", title: "  Test  ", details: "  Context  " } });
    expect(next[3].cards.at(-1)).toEqual({ id: "new", title: "Test", details: "Context" });
    expect(board[3].cards).toHaveLength(1);
  });
  it("accepts a title with no details", () => {
    const next = boardReducer(createBoard(), { type: "add", columnId: "ideas", card: { id: "new", title: "Test", details: "" } });
    expect(next[0].cards.at(-1)?.details).toBe("");
  });
  it("rejects a whitespace-only title", () => {
    const board = createBoard();
    expect(boardReducer(board, { type: "add", columnId: "ideas", card: { id: "new", title: "  ", details: "x" } })).toBe(board);
  });
  it("deletes only the specified card", () => {
    const board = createBoard();
    const next = boardReducer(board, { type: "delete", cardId: "c1" });
    expect(next.flatMap(column => column.cards)).toHaveLength(7);
    expect(next[0].cards.map(card => card.id)).toEqual(["c2"]);
    expect(board[0].cards).toHaveLength(2);
  });
  it("moves a card with its details, exactly once, without mutating the input", () => {
    const board = createBoard();
    const next = boardReducer(board, { type: "move", cardId: "c1", columnId: "done" });
    expect(next[4].cards.at(-1)).toEqual(board[0].cards[0]);
    expect(next[0].cards).toHaveLength(1);
    expect(next.flatMap(column => column.cards).filter(card => card.id === "c1")).toHaveLength(1);
    expect(board[0].cards).toHaveLength(2);
  });
  it("moves into an empty column", () => {
    const board = boardReducer(createBoard(), { type: "delete", cardId: "c8" });
    expect(boardReducer(board, { type: "move", cardId: "c1", columnId: "done" })[4].cards[0].id).toBe("c1");
  });
  it.each([{ cardId: "missing", columnId: "done" }, { cardId: "c1", columnId: "missing" }, { cardId: "c1", columnId: "ideas" }])("ignores invalid or same-column moves: %o", action => {
    const board = createBoard(); expect(boardReducer(board, { type: "move", ...action })).toBe(board);
  });
});
