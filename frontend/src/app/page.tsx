"use client";

import { useState, type FormEvent } from "react";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, X } from "lucide-react";
import {
  addCard,
  Card,
  Column,
  deleteCard,
  initialColumns,
  moveCard,
  renameColumn,
} from "./board";

function SortableCard({ card, onDelete }: { card: Card; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card${isDragging ? " cardDragging" : ""}`}
      {...attributes}
      {...listeners}
    >
      <div className="cardTop">
        <button className="dragHandle" aria-label={`Drag ${card.title}`} type="button" tabIndex={-1}>
          <GripVertical size={15} />
        </button>
        <button
          className="deleteButton"
          aria-label={`Delete ${card.title}`}
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => onDelete(card.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
      <h3>{card.title}</h3>
      <p>{card.details}</p>
    </article>
  );
}

function KanbanColumn({
  column,
  onRename,
  onAdd,
  onDelete,
}: {
  column: Column;
  onRename: (id: string, title: string) => void;
  onAdd: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(column.title);

  function saveTitle() {
    const nextTitle = title.trim();
    if (nextTitle) onRename(column.id, nextTitle);
    else setTitle(column.title);
    setEditing(false);
  }

  return (
    <section ref={setNodeRef} className={`column${isOver ? " columnOver" : ""}`}>
      <header className="columnHeader">
        {editing ? (
          <input
            className="columnTitleInput"
            aria-label="Column title"
            value={title}
            autoFocus
            onChange={(event) => setTitle(event.target.value)}
            onBlur={saveTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") saveTitle();
              if (event.key === "Escape") {
                setTitle(column.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <button className="columnTitle" onClick={() => setEditing(true)} title="Rename column">
            {column.title}
          </button>
        )}
        <span className="cardCount">{column.cards.length}</span>
      </header>
      <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className="cardList">
          {column.cards.map((card) => (
            <SortableCard key={card.id} card={card} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
      <button className="addCardButton" onClick={() => onAdd(column.id)}>
        <Plus size={16} /> Add card
      </button>
    </section>
  );
}

export default function Home() {
  const [columns, setColumns] = useState(initialColumns);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    setActiveCard(null);
    if (!event.over) return;
    setColumns((current) => moveCard(current, String(event.active.id), String(event.over?.id)));
  }

  function submitCard(event: FormEvent) {
    event.preventDefault();
    if (!addingTo || !title.trim()) return;
    const card: Card = {
      id: `card-${crypto.randomUUID()}`,
      title: title.trim(),
      details: details.trim(),
    };
    setColumns((current) => addCard(current, addingTo, card));
    setAddingTo(null);
    setTitle("");
    setDetails("");
  }

  return (
    <main className="appShell">
      <header className="topBar">
        <div>
          <span className="eyebrow">Workspace</span>
          <h1>Product Launch</h1>
        </div>
        <div className="avatar" aria-label="Current user">PK</div>
      </header>

      <DndContext
        id="kanban-board"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={({ active }) => {
          const card = columns.flatMap((column) => column.cards).find((item) => item.id === active.id);
          setActiveCard(card ?? null);
        }}
        onDragCancel={() => setActiveCard(null)}
        onDragEnd={handleDragEnd}
      >
        <div className="board" aria-label="Kanban board">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              onRename={(id, nextTitle) =>
                setColumns((current) => renameColumn(current, id, nextTitle))
              }
              onAdd={setAddingTo}
              onDelete={(id) => setColumns((current) => deleteCard(current, id))}
            />
          ))}
        </div>
        <DragOverlay>
          {activeCard ? (
            <article className="card dragOverlay">
              <h3>{activeCard.title}</h3>
              <p>{activeCard.details}</p>
            </article>
          ) : null}
        </DragOverlay>
      </DndContext>

      {addingTo ? (
        <div className="modalBackdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setAddingTo(null);
        }}>
          <form className="cardModal" onSubmit={submitCard}>
            <div className="modalHeader">
              <div>
                <span className="eyebrow">New task</span>
                <h2>Add a card</h2>
              </div>
              <button type="button" className="closeButton" aria-label="Close" onClick={() => setAddingTo(null)}>
                <X size={18} />
              </button>
            </div>
            <label>
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What needs to be done?"
                autoFocus
                required
              />
            </label>
            <label>
              Details
              <textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Add a short description"
                rows={4}
              />
            </label>
            <button className="submitButton" type="submit">Add card</button>
          </form>
        </div>
      ) : null}
    </main>
  );
}
