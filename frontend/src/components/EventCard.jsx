import { useState, useRef, useEffect } from 'react';
import { getTag } from '../utils/tags';

export default function EventCard({ event, onEdit, onDelete, onSelect, isSelected }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const tag = getTag(event.tag);

  const fmtShort = (dateStr) =>
    new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const startFmt = fmtShort(event.startDate);
  const endFmt   = fmtShort(event.endDate);
  const sameDate = startFmt === endFmt;

  return (
    <div
      className={`event-card ${isSelected ? 'is-selected' : ''}`}
      onClick={() => onSelect?.(event)}
      style={{ cursor: onSelect ? 'pointer' : 'default' }}
    >
      <div className="event-card-top">
        <span className="event-meta">
          {startFmt}{!sameDate && ` – ${endFmt}`}
          <span className="meta-sep"> | </span>
          {event.name}
        </span>
        {/* El menú detiene la propagación para no activar onSelect */}
        <div className="event-menu" ref={menuRef} onClick={(e) => e.stopPropagation()}>
          <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)}>⋮</button>
          {menuOpen && (
            <div className="menu-dropdown">
              <button onClick={() => { onEdit(event); setMenuOpen(false); }}>Editar</button>
              <button className="menu-delete" onClick={() => { onDelete(event._id); setMenuOpen(false); }}>
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>

      {event.description && <p className="event-description">{event.description}</p>}

      {tag && (
        <span
          className="event-tag"
          style={{ background: tag.color + '22', color: tag.color, borderColor: tag.color + '55' }}
        >
          {tag.label}
        </span>
      )}
    </div>
  );
}
