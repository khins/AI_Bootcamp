export type Card = { id: string; title: string; details: string };
export type Column = { id: string; name: string; cards: Card[] };
export type Action =
  | { type: "rename"; columnId: string; name: string }
  | { type: "add"; columnId: string; card: Card }
  | { type: "delete"; cardId: string }
  | { type: "move"; cardId: string; columnId: string };

export function createBoard(): Column[] {
  return [
    { id: "ideas", name: "Ideas", cards: [
      { id: "c1", title: "Start with the bigger picture", details: "Collect the ideas, questions, and little sparks that could become something great." },
      { id: "c2", title: "Explore a fresh visual direction", details: "A few references. A clear point of view. Something that feels unmistakably us." },
    ] },
    { id: "planned", name: "Planned", cards: [
      { id: "c3", title: "Map the first-time experience", details: "Sketch the journey from a blank canvas to that first small win." },
      { id: "c4", title: "Define our essentials", details: "Choose the few things we need to do beautifully for the first release." },
    ] },
    { id: "progress", name: "In progress", cards: [
      { id: "c5", title: "Bring the board to life", details: "Make room for ideas to move. Keep every interaction simple and intentional." },
      { id: "c6", title: "Find the right words", details: "Write clear, helpful copy that makes the next step feel effortless." },
    ] },
    { id: "review", name: "In review", cards: [
      { id: "c7", title: "Walk through the prototype", details: "Try the full flow, notice the rough edges, and polish the little details." },
    ] },
    { id: "done", name: "Done", cards: [
      { id: "c8", title: "Make a little space for good work", details: "One board. Five stages. A clear place to begin." },
    ] },
  ];
}

export function boardReducer(board: Column[], action: Action): Column[] {
  switch (action.type) {
    case "rename":
      if (!action.name.trim()) return board;
      return board.map(column => column.id === action.columnId ? { ...column, name: action.name.trim() } : column);
    case "add":
      if (!action.card.title.trim()) return board;
      return board.map(column => column.id === action.columnId ? {
        ...column, cards: [...column.cards, { ...action.card, title: action.card.title.trim(), details: action.card.details.trim() }],
      } : column);
    case "delete":
      return board.map(column => ({ ...column, cards: column.cards.filter(card => card.id !== action.cardId) }));
    case "move": {
      const source = board.find(column => column.cards.some(card => card.id === action.cardId));
      const target = board.find(column => column.id === action.columnId);
      const card = source?.cards.find(card => card.id === action.cardId);
      if (!card || !target || source === target) return board;
      return board.map(column => column === source
        ? { ...column, cards: column.cards.filter(item => item.id !== card.id) }
        : column === target ? { ...column, cards: [...column.cards, card] } : column);
    }
  }
}
