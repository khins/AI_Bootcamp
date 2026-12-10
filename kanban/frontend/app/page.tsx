"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCenter, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { ArrowUpRight, Check, Columns3, GripVertical, LayoutGrid, Pencil, Plus, Trash2, X } from "lucide-react";
import { boardReducer, createBoard, type Card, type Column, type Action } from "../lib/board";

function CardView({ card, overlay = false, onDelete }: { card: Card; overlay?: boolean; onDelete?: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: overlay ? `overlay-${card.id}` : card.id, disabled: overlay });
  return <article ref={setNodeRef} aria-hidden={overlay || undefined} inert={overlay} className={`card ${isDragging ? "dragging" : ""} ${overlay ? "overlay" : ""}`} data-testid={`card-${card.id}`}>
    <div className="card-actions">
      <button ref={setActivatorNodeRef} className="icon-button drag-handle" {...attributes} {...listeners} aria-label={`Move ${card.title}`}><GripVertical size={16} /></button>
      {!overlay && <button className="icon-button delete-button" onClick={onDelete} aria-label={`Delete ${card.title}`}><Trash2 size={15} /></button>}
    </div>
    <h3>{card.title}</h3>
    {card.details && <p>{card.details}</p>}
  </article>;
}

function BoardColumn({ column, index, dispatch, onAdd }: { column: Column; index: number; dispatch: React.Dispatch<Action>; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.name);
  const renameButton = useRef<HTMLButtonElement>(null);
  function finishRename(save: boolean) {
    if (save) dispatch({ type: "rename", columnId: column.id, name });
    setEditing(false);
    requestAnimationFrame(() => renameButton.current?.focus());
  }
  return <section ref={setNodeRef} className={`column column-${index} ${isOver ? "drop-target" : ""}`} aria-label={`${column.name} column`} data-testid={`column-${column.id}`}>
    <header className="column-heading">
      <span className="status-mark">{index === 4 ? <Check size={12} strokeWidth={3} /> : null}</span>
      {editing ? <input className="rename-input" aria-label="Column name" autoFocus maxLength={40} value={name} onChange={event => setName(event.target.value)} onFocus={event => event.target.select()} onBlur={() => finishRename(true)} onKeyDown={event => {
        if (event.key === "Enter") { event.preventDefault(); finishRename(true); }
        if (event.key === "Escape") finishRename(false);
      }} /> : <button ref={renameButton} className="column-name" aria-label={`Rename ${column.name}`} onClick={() => { setName(column.name); setEditing(true); }}>{column.name}<Pencil size={12} /></button>}
      <span className="count">{column.cards.length}</span>
      <button className="icon-button column-add" onClick={onAdd} aria-label={`Add card to ${column.name}`}><Plus size={17} /></button>
    </header>
    <div className="card-list">
      {column.cards.map(card => <CardView key={card.id} card={card} onDelete={() => dispatch({ type: "delete", cardId: card.id })} />)}
      {!column.cards.length && <div className="empty-column">Room for your next idea.<br /><span>Drop a card here or add one below.</span></div>}
    </div>
    <button className="add-card" onClick={onAdd}><Plus size={16} /> Add card</button>
  </section>;
}

function AddCardDialog({ column, onClose, onAdd }: { column: Column; onClose: () => void; onAdd: (card: Card) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="card-dialog" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }} aria-labelledby="dialog-title">
    <form onSubmit={event => { event.preventDefault(); if (!title.trim()) return; onAdd({ id: crypto.randomUUID(), title, details }); }}>
      <div className="dialog-header"><div><p className="eyebrow">A LITTLE MOMENTUM</p><h2 id="dialog-title">Add to {column.name}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>
      <label htmlFor="card-title">Title</label><input id="card-title" autoFocus required maxLength={160} placeholder="What would you like to work on?" value={title} onChange={event => setTitle(event.target.value)} />
      <label htmlFor="card-details">Details <span>(optional)</span></label><textarea id="card-details" rows={4} maxLength={2000} placeholder="Give your idea a little context..." value={details} onChange={event => setDetails(event.target.value)} />
      <div className="dialog-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={!title.trim()}><Plus size={17} /> Add card</button></div>
    </form>
  </dialog>;
}

export default function Home() {
  const [board, dispatch] = useReducer(boardReducer, undefined, createBoard);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const dndId = useId();
  const total = board.reduce((sum, column) => sum + column.cards.length, 0);
  const done = board[4].cards.length;
  function onDragEnd(event: DragEndEvent) {
    setActiveCard(null);
    if (!event.over) return;
    const target = board.find(column => column.id === event.over?.id);
    if (target) {
      dispatch({ type: "move", cardId: String(event.active.id), columnId: target.id });
      setAnnouncement(`Card moved to ${target.name}.`);
    }
  }
  const addingColumn = board.find(column => column.id === addingTo);
  return <>
    <header className="topbar"><a href="/" className="brand" aria-label="Forma home"><span className="brand-symbol"><span /><span /><span /></span>forma<span className="brand-period">.</span></a><span className="topbar-divider" /><span className="workspace-label">Your creative workspace</span><span className="session-note"><span /> A fresh space, every visit</span></header>
    <main>
      <div className="breadcrumb"><LayoutGrid size={15} /><span>Workspace</span><span className="breadcrumb-slash">/</span><span>Project board</span></div>
      <section className="board-intro"><div><p className="eyebrow">LESS NOISE. MORE MOMENTUM.</p><h1>Good things take shape.</h1><p className="intro-description">A little clarity for your next big idea. Make it happen, one card at a time.</p></div><button className="primary-button new-card" onClick={() => setAddingTo(board[0].id)}><Plus size={18} /> New card</button></section>
      <div className="board-toolbar"><div className="board-tab"><Columns3 size={17} /> Project board <span>{total}</span></div><div className="board-summary"><span>{done} of {total} complete</span><span className="progress-track"><span style={{ width: `${total ? done / total * 100 : 0}%` }} /></span></div></div>
      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragStart={event => setActiveCard(board.flatMap(column => column.cards).find(card => card.id === event.active.id) ?? null)} onDragCancel={() => setActiveCard(null)} onDragEnd={onDragEnd}>
        <div className="board-scroll" role="region" aria-label="Project board columns" tabIndex={0}><div className="board">{board.map((column, index) => <BoardColumn key={column.id} column={column} index={index} dispatch={dispatch} onAdd={() => setAddingTo(column.id)} />)}</div></div>
        <DragOverlay>{activeCard ? <CardView card={activeCard} overlay /> : null}</DragOverlay>
      </DndContext>
      <footer className="board-footer"><p><GripVertical size={15} /> Drag cards to move them. Click a column name to make it yours.</p><span>Small steps. Real progress.<ArrowUpRight size={15} /></span></footer>
      <div className="sr-only" role="status">{announcement}</div>
    </main>
    {addingColumn && <AddCardDialog column={addingColumn} onClose={() => setAddingTo(null)} onAdd={card => { dispatch({ type: "add", columnId: addingColumn.id, card }); setAddingTo(null); setAnnouncement(`${card.title} added to ${addingColumn.name}.`); }} />}
  </>;
}
