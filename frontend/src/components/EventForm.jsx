import { useState, useEffect } from 'react';
import { TAGS } from '../utils/tags';

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const emptyForm = () => ({
  name:        '',
  description: '',
  startDate:   todayStr(),
  endDate:     todayStr(),
  tag:         '',
});

export default function EventForm({ onSubmit, initialData, onCancel }) {
  const [form,     setForm]     = useState(emptyForm());
  const [multiDay, setMultiDay] = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    if (initialData) {
      const start = initialData.startDate ? initialData.startDate.slice(0, 10) : '';
      const end   = initialData.endDate   ? initialData.endDate.slice(0, 10)   : '';
      setForm({
        name:        initialData.name        || '',
        description: initialData.description || '',
        startDate:   start,
        endDate:     end,
        tag:         initialData.tag         || '',
      });
      // Si las fechas son distintas, activa el modo multi-día automáticamente
      setMultiDay(!!start && !!end && start !== end);
    } else {
      setForm(emptyForm());
      setMultiDay(false);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      // Si cambia la fecha de inicio en modo de un solo día, sincroniza la fin
      ...(name === 'startDate' && !multiDay ? { endDate: value } : {}),
    }));
  };

  const toggleMultiDay = () => {
    setMultiDay((prev) => {
      if (prev) {
        // Al desactivar, iguala la fecha de fin a la de inicio
        setForm((f) => ({ ...f, endDate: f.startDate }));
      }
      return !prev;
    });
  };

  const toggleTag = (id) => setForm((f) => ({ ...f, tag: f.tag === id ? '' : id }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim())  return setError('El nombre es requerido.');
    if (!form.startDate)    return setError('La fecha es requerida.');
    if (multiDay && !form.endDate)              return setError('La fecha de fin es requerida.');
    if (multiDay && form.endDate < form.startDate) return setError('La fecha de fin debe ser posterior o igual a la de inicio.');
    setError('');
    onSubmit({ ...form, tag: form.tag || null });
  };

  return (
    <form className="event-form" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}

      <div className="form-group">
        <label>Nombre *</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Nombre del registro"
        />
      </div>

      <div className="form-group">
        <label>Descripción</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="Descripción opcional"
        />
      </div>

      {/* Fecha — simple o rango */}
      {multiDay ? (
        <div className="form-row">
          <div className="form-group">
            <label>Fecha de inicio *</label>
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Fecha de fin *</label>
            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} />
          </div>
        </div>
      ) : (
        <div className="form-group">
          <label>Fecha *</label>
          <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
        </div>
      )}

      {/* Toggle multi-día */}
      <label className="multiday-toggle">
        <input
          type="checkbox"
          checked={multiDay}
          onChange={toggleMultiDay}
        />
        Dura más de un día
      </label>

      <div className="form-group">
        <label>Categoría</label>
        <div className="tag-selector">
          {TAGS.map((t) => {
            const active = form.tag === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className="tag-option"
                style={{
                  background:  active ? t.color : 'transparent',
                  color:       active ? '#fff'   : t.color,
                  borderColor: t.color,
                }}
                onClick={() => toggleTag(t.id)}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {initialData ? 'Guardar cambios' : 'Crear registro'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
