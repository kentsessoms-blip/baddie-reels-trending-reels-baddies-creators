import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ArrowUp, ArrowDown, Eye, EyeOff, GripVertical } from "lucide-react";
import { Image } from "@/components/ui/image";

// Reorder and quick-edit the creator's own link blocks. Drag the grip to move a
// block (the arrows stay for keyboard and precise moves), and order is the only
// thing this list writes on a move; the text fields save on blur.
export default function LinkOrderList({ links, onReorder, onMove, onEdit, onToggle }) {
  if (!links.length) {
    return <p className="text-sm text-white/40">No link blocks yet. Add them from your dashboard link manager.</p>;
  }
  return (
    <DragDropContext
      onDragEnd={(result) => {
        const to = result.destination?.index;
        if (to == null || to === result.source.index) return;
        onReorder(result.source.index, to);
      }}
    >
      <Droppable droppableId="links-page-blocks">
        {(provided) => (
          <ul ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
            {links.map((link, index) => (
              <Draggable key={link.id} draggableId={link.id} index={index}>
                {(drag, snapshot) => (
                  <li
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    className={`rounded-xl border p-2.5 ${snapshot.isDragging ? "border-fuchsia-400/60 bg-[#17131c] shadow-lg shadow-black/40" : "border-white/10 bg-white/[0.03]"}`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        {...drag.dragHandleProps}
                        aria-label={`Reorder ${link.label || "link"}`}
                        className="grid h-9 w-5 shrink-0 cursor-grab place-items-center rounded text-white/35 hover:text-white/70 active:cursor-grabbing"
                      >
                        <GripVertical size={16} />
                      </span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/10 text-base">
                        {link.custom_image ? (
                          <Image src={link.custom_image} alt="" className="h-full w-full object-cover" fittingType="fill" />
                        ) : (
                          link.icon || "🔗"
                        )}
                      </span>
                      <input
                        defaultValue={link.label || ""}
                        onBlur={(event) => onEdit(link, { label: event.target.value })}
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-transparent px-2 py-1.5 text-sm font-semibold text-white focus:border-fuchsia-400 focus:outline-none"
                        aria-label="Link title"
                      />
                      <div className="flex shrink-0 items-center gap-1">
                        <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 disabled:opacity-25">
                          <ArrowUp size={14} />
                        </button>
                        <button type="button" onClick={() => onMove(index, 1)} disabled={index === links.length - 1} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 disabled:opacity-25">
                          <ArrowDown size={14} />
                        </button>
                        <button type="button" onClick={() => onToggle(link)} aria-label={link.enabled === false ? "Show link" : "Hide link"} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70">
                          {link.enabled === false ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                    <input
                      defaultValue={link.subtitle || ""}
                      placeholder="Subtitle"
                      onBlur={(event) => onEdit(link, { subtitle: event.target.value })}
                      className="mt-2 w-full rounded-lg border border-white/10 bg-transparent px-2 py-1.5 text-xs text-white/70 placeholder:text-white/25 focus:border-fuchsia-400 focus:outline-none"
                      aria-label="Link subtitle"
                    />
                  </li>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
    </DragDropContext>
  );
}