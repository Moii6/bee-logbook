export const TAGS = [
  { id: 'trabajo',  label: 'Trabajo',  color: '#ef4444' },
  { id: 'personal', label: 'Personal', color: '#3b82f6' },
  { id: 'salud',    label: 'Salud',    color: '#8b5cf6' },
  { id: 'finanzas', label: 'Finanzas', color: '#22c55e' },
  { id: 'eventos',  label: 'Eventos',  color: '#f97316' },
];

export const getTag = (id) => TAGS.find((t) => t.id === id) || null;
