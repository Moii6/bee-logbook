import { useState, useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';
import { TAGS } from '../utils/tags';
import EventCard from './EventCard';

export default function SearchPanel({ events, onClose, onEdit, onDelete }) {
  const [query, setQuery]     = useState('');
  const [activeTag, setActiveTag] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const hasFilter = query.trim() !== '' || activeTag !== '';

  const results = hasFilter
    ? events.filter((e) => {
        const q = query.toLowerCase();
        const matchesText =
          q === '' ||
          e.name.toLowerCase().includes(q) ||
          (e.description || '').toLowerCase().includes(q);
        const matchesTag = activeTag === '' || e.tag === activeTag;
        return matchesText && matchesTag;
      })
    : [];

  const toggleTag = (id) => setActiveTag((prev) => (prev === id ? '' : id));

  const handleEdit = (event) => { onEdit(event); onClose(); };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>

        {/* Barra de búsqueda */}
        <div className="search-bar">
          <Search size={17} className="search-icon-inner" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Buscar registros..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="search-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Filtros de categoría */}
        <div className="search-tag-filters">
          {TAGS.map((t) => (
            <button
              key={t.id}
              className="tag-filter-btn"
              style={{
                background:  activeTag === t.id ? t.color : 'transparent',
                color:       activeTag === t.id ? '#fff'  : t.color,
                borderColor: t.color,
              }}
              onClick={() => toggleTag(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Resultados */}
        <div className="search-results">
          {!hasFilter ? (
            <p className="search-hint">Escribe un nombre o selecciona una categoría</p>
          ) : results.length === 0 ? (
            <p className="search-hint">Sin resultados</p>
          ) : (
            <div className="search-results-list">
              {results.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onEdit={handleEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
