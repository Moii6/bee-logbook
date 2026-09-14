import { Edit2, Trash2 } from 'lucide-react';
import { getTag } from '../utils/tags';

export default function EventDetail({ event, onEdit, onDelete }) {
  if (!event) {
    return (
      <div className="detail-empty">
        <p>Selecciona un registro<br />para ver los detalles</p>
      </div>
    );
  }

  const tag = getTag(event.tag);

  const fmtDate = (d) =>
    new Date(d).toLocaleDateString('es-MX', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    });

  const startFmt = fmtDate(event.startDate);
  const endFmt   = fmtDate(event.endDate);
  const sameDate = startFmt === endFmt;

  return (
    <div className="event-detail">
      <p className="detail-date">
        {startFmt}{!sameDate && <> – {endFmt}</>}
      </p>

      {tag && (
        <span
          className="event-tag detail-tag-badge"
          style={{ background: tag.color + '22', color: tag.color, borderColor: tag.color + '55' }}
        >
          {tag.label}
        </span>
      )}

      <h2 className="detail-name">{event.name}</h2>

      {event.description && (
        <p className="detail-description">{event.description}</p>
      )}

      <div className="detail-actions">
        <button
          className="btn btn-secondary detail-btn"
          onClick={() => onEdit(event)}
        >
          <Edit2 size={15} />
          Editar
        </button>
        <button
          className="btn detail-btn detail-delete-btn"
          onClick={() => onDelete(event._id)}
        >
          <Trash2 size={15} />
          Eliminar
        </button>
      </div>
    </div>
  );
}
