import { useState, useEffect } from "react";
import { Search, Plus } from "lucide-react";
import EventCard from "./components/EventCard";
import EventDetail from "./components/EventDetail";
import EventForm from "./components/EventForm";
import BottomNav from "./components/BottomNav";
import Calendar from "./components/Calendar";
import SearchPanel from "./components/SearchPanel";
import AuthScreen from "./components/AuthScreen";
import { getEvents, createEvent, updateEvent, deleteEvent, setUnauthorizedHandler } from "./api/events";
import { getTag, TAGS as TAGS_LIST } from "./utils/tags";
import {
  AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import "./App.css";

// ── Helpers ──────────────────────────────────────────────
const toLocal = (dateStr) => {
  const d = new Date(dateStr);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth()    === b.getMonth()    &&
  a.getDate()     === b.getDate();

// ── Racha de días consecutivos ────────────────────────────
function computeStreak(events) {
  let d = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  let streak = 0;
  while (events.some((e) => sameDay(toLocal(e.startDate), d))) {
    streak++;
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  }
  return streak;
}

// ── Loading ───────────────────────────────────────────────
// Spinner inmediato; el aviso del plan gratuito aparece si la carga tarda
function LoadingState() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>Cargando registros...</p>
      {slow && (
        <p className="loading-note">
          El servidor usa un plan gratuito y puede tardar unos minutos en
          responder la primera vez. Gracias por tu paciencia.
        </p>
      )}
    </div>
  );
}

// ── Views ─────────────────────────────────────────────────
function BitacoraView({ events, loading, onEdit, onDelete, onSelect, selectedId }) {
  if (loading) return <LoadingState />;
  if (events.length === 0)
    return (
      <div className="empty-state">
        <p>No hay registros aún.</p>
        <p>Toca el <strong>+</strong> para crear uno.</p>
      </div>
    );

  // Más reciente primero (por fecha; empates por fecha de creación)
  const sorted = [...events].sort(
    (a, b) =>
      new Date(b.startDate) - new Date(a.startDate) ||
      new Date(b.createdAt) - new Date(a.createdAt),
  );

  return (
    <div className="events-list">
      {sorted.map((event) => (
        <EventCard
          key={event._id}
          event={event}
          onEdit={onEdit}
          onDelete={onDelete}
          onSelect={onSelect}
          isSelected={event._id === selectedId}
        />
      ))}
    </div>
  );
}

function ExplorarView({ events }) {
  const today = new Date();
  // Mes visible en el calendario (día 1 del mes)
  const [viewMonth, setViewMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  // Sin día seleccionado → se muestran los registros de todo el mes
  const [selectedDate, setSelectedDate] = useState(null);

  const handleMonthChange = (d) => {
    setViewMonth(d);
    setSelectedDate(null);
  };

  const monthStart = viewMonth;
  const monthEnd   = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0);

  // Rango a mostrar: el día seleccionado o el mes completo
  const rangeStart = selectedDate ?? monthStart;
  const rangeEnd   = selectedDate ?? monthEnd;

  const visibleEvents = events
    .filter((e) => toLocal(e.startDate) <= rangeEnd && toLocal(e.endDate) >= rangeStart)
    .sort((a, b) => toLocal(b.startDate) - toLocal(a.startDate));

  // Agrupa por día (en el mes, un evento que empezó antes cuenta desde el día 1)
  const groups = [];
  for (const e of visibleEvents) {
    const start = toLocal(e.startDate);
    const day   = selectedDate ?? (start < monthStart ? monthStart : start);
    const last  = groups[groups.length - 1];
    if (last && sameDay(last.day, day)) last.events.push(e);
    else groups.push({ day, events: [e] });
  }

  const fmtMonth      = (d) => d.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const fmtShortMonth = (d) => d.toLocaleDateString("es-MX", { month: "short" });

  return (
    <div className="explorar-view">
      <Calendar
        events={events}
        selectedDate={selectedDate}
        onSelectDay={setSelectedDate}
        onMonthChange={handleMonthChange}
      />

      <div className="explorar-results">
        <div className="explorar-results-header">
          <p className="explorar-month-label">{fmtMonth(viewMonth)}</p>
          {selectedDate && (
            <button className="explorar-show-month" onClick={() => setSelectedDate(null)}>
              Ver todo el mes
            </button>
          )}
        </div>

        {groups.length === 0 ? (
          <p className="explorar-empty">
            {selectedDate ? "Sin registros este día." : "Sin registros este mes."}
          </p>
        ) : (
          groups.map((g) => (
            <div key={g.day.toISOString()} className="explorar-day-group">
              <div className="explorar-day-header">
                <span className="explorar-day-num">{g.day.getDate()}</span>
                <span className="explorar-month-sm">{fmtShortMonth(g.day)}</span>
              </div>
              <div className="explorar-events-list">
                {g.events.map((e) => {
                  const tag = getTag(e.tag);
                  const borderColor = tag ? tag.color : "var(--text-4)";
                  return (
                    <div key={e._id} className="explorar-event-card" style={{ borderLeftColor: borderColor }}>
                      <p className="explorar-event-name">{e.name}</p>
                      {e.description && (
                        <p className="explorar-event-desc">{e.description}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── Estadísticas — panel central ──────────────────────────
function EstadisticasView({ events, darkMode }) {
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  });

  const data = last7.map((day) => ({
    label: String(day.getDate()),
    eventos: events.filter((e) => sameDay(toLocal(e.startDate), day)).length,
  }));

  const fmtDay   = (d) => d.getDate();
  const fmtMonth = (d) => d.toLocaleDateString("es-MX", { month: "short" });
  const first = last7[0], last = last7[6];
  const rangeLabel = first.getMonth() === last.getMonth()
    ? `${fmtDay(first)} – ${fmtDay(last)} ${fmtMonth(last)}`
    : `${fmtDay(first)} ${fmtMonth(first)} – ${fmtDay(last)} ${fmtMonth(last)}`;

  const total      = events.length;
  const enUltimos7 = data.reduce((s, d) => s + d.eventos, 0);
  const conTag     = events.filter((e) => e.tag).length;

  const axisColor     = darkMode ? "#475569" : "#94a3b8";
  const tooltipBg     = darkMode ? "#1e293b" : "#ffffff";
  const tooltipBorder = darkMode ? "#334155" : "#e2e8f0";

  const categoryData = [
    ...TAGS_LIST.map((t) => ({
      label: t.label,
      color: t.color,
      count: events.filter((e) => e.tag === t.id).length,
    })),
    { label: "Sin categoría", color: axisColor, count: events.filter((e) => !e.tag).length },
  ].filter((d) => d.count > 0);

  return (
    <div className="estadisticas-view">
      {/* Gráfica de área — siempre visible */}
      <div className="stat-card">
        <p className="stat-card-title">Récord de Registros</p>
        <p className="stat-card-subtitle">{rangeLabel}</p>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={data} margin={{ top: 10, right: 4, left: -28, bottom: 0 }}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#FFBE00" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#FFBE00" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#443500" : "#f0df80"} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} interval={0} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: 10, fontSize: 13 }}
              labelStyle={{ color: darkMode ? "#cbd5e1" : "#374151", fontWeight: 600 }}
              itemStyle={{ color: "#FFBE00" }}
              formatter={(v) => [v, "Registros"]}
            />
            <Area type="monotone" dataKey="eventos" stroke="#FFBE00" strokeWidth={2.5}
              fill="url(#areaGradient)" dot={{ fill: "#FFBE00", r: 3 }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfica por categoría — oculta en escritorio (va al panel derecho) */}
      {categoryData.length > 0 && (
        <div className="stat-card stat-cat-card">
          <p className="stat-card-title">Por Categoría</p>
          <p className="stat-card-subtitle">Registros según su etiqueta</p>
          <ResponsiveContainer width="100%" height={categoryData.length * 44 + 16}>
            <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="label" width={90} tick={{ fontSize: 12, fill: darkMode ? "#cbd5e1" : "#374151" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: 10, fontSize: 13 }}
                labelStyle={{ color: darkMode ? "#cbd5e1" : "#374151", fontWeight: 600 }}
                formatter={(v) => [v, "Registros"]}
                cursor={{ fill: darkMode ? "#1e293b" : "#f1f5f9" }}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Resumen — oculto en escritorio (va al panel derecho) */}
      <div className="stat-grid">
        <div className="stat-pill">
          <span className="stat-pill-value">{total}</span>
          <span className="stat-pill-label">Total registros</span>
        </div>
        <div className="stat-pill">
          <span className="stat-pill-value">{enUltimos7}</span>
          <span className="stat-pill-label">Últimos 7 días</span>
        </div>
        <div className="stat-pill">
          <span className="stat-pill-value">{conTag}</span>
          <span className="stat-pill-label">Con categoría</span>
        </div>
      </div>
    </div>
  );
}

// ── Panel derecho de Estadísticas (escritorio) ────────────
function EstadisticasRight({ events, darkMode }) {
  const streak = computeStreak(events);
  const axisColor = darkMode ? "#475569" : "#94a3b8";

  const categoryData = [
    ...TAGS_LIST.map((t) => ({
      label: t.label,
      color: t.color,
      count: events.filter((e) => e.tag === t.id).length,
    })),
    { label: "Sin categoría", color: axisColor, count: events.filter((e) => !e.tag).length },
  ].filter((d) => d.count > 0);

  // Círculo de progreso SVG (streak de 7 días = 100 %)
  const r = 38, circ = 2 * Math.PI * r;
  const progress = Math.min(streak / 7, 1) * circ;

  return (
    <div className="stats-right">
      <div className="stat-card">
        <p className="stat-card-title">Racha Actual</p>
        <div className="streak-row">
          <div className="streak-text">
            <span className="streak-number">{streak}</span>
            <span className="streak-label">días{"\n"}consecutivos</span>
          </div>
          <svg className="streak-circle" width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
            <circle cx="45" cy="45" r={r} fill="none" stroke="var(--accent)" strokeWidth="6"
              strokeDasharray={`${progress} ${circ}`}
              strokeLinecap="round"
              transform="rotate(-90 45 45)" />
          </svg>
        </div>
      </div>

      <div className="stat-card">
        <p className="stat-card-title">Temas Recurrentes</p>
        <div className="recurrentes-list">
          {categoryData.map((cat) => (
            <div key={cat.label} className="recurrente-row">
              <span
                className="event-tag"
                style={{ background: cat.color + "22", color: cat.color, borderColor: cat.color + "55" }}
              >
                {cat.label}
              </span>
              <span className="recurrente-count">{cat.count}</span>
            </div>
          ))}
        </div>
        <p className="recurrentes-total">
          Total registros: <strong>{events.length}</strong>
        </p>
      </div>
    </div>
  );
}

// ── Ajustes view ──────────────────────────────────────────
function AjustesView({ darkMode, onToggleDark, user, onLogout }) {
  return (
    <div className="ajustes-view">
      <div>
        <p className="settings-section-title">Cuenta</p>
        <div className="settings-card">
          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-label">{user?.name}</span>
              <span className="setting-desc">{user?.email}</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p className="settings-section-title">Apariencia</p>
        <div className="settings-card">
          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-label">Modo oscuro</span>
              <span className="setting-desc">Cambia la apariencia de la app</span>
            </div>
            <button
              className={`toggle-switch ${darkMode ? "on" : ""}`}
              onClick={onToggleDark}
              aria-label="Activar modo oscuro"
            />
          </div>
        </div>
      </div>

      <div>
        <p className="settings-section-title">Sesión</p>
        <button className="btn-danger-outline" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>

      <p className="settings-version">Bee Logbook v{__APP_VERSION__}</p>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    // Sin token no hay sesión válida, aunque exista "user" guardado
    if (!localStorage.getItem("token")) return null;
    return JSON.parse(localStorage.getItem("user") || "null");
  });
  const [authNotice, setAuthNotice] = useState("");
  const [events,       setEvents]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [apiError,     setApiError]     = useState("");
  const [activeTab,    setActiveTab]    = useState("bitacora");
  const [showForm,     setShowForm]     = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showSearch,   setShowSearch]   = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [createFormKey, setCreateFormKey] = useState(0);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const fetchEvents = async () => {
    try {
      const res = await getEvents();
      setEvents(res.data);
      setApiError("");
    } catch (err) {
      if (err.response?.status === 401) return; // el interceptor cierra la sesión
      setApiError("No se pudo conectar al servidor. Asegúrate de que el backend esté corriendo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchEvents();
  }, [user]);

  const handleAuth = (userData) => {
    setAuthNotice("");
    setApiError("");
    setLoading(true);
    setUser(userData);
    setActiveTab("bitacora");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setEvents([]);
    setSelectedEvent(null);
    setShowForm(false);
    setEditingEvent(null);
    setActiveTab("bitacora");
  };

  // Token expirado o inválido (401) → cerrar sesión y volver al login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      handleLogout();
      setAuthNotice("Tu sesión expiró. Inicia sesión de nuevo.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  if (!user) {
    return <AuthScreen onAuth={handleAuth} notice={authNotice} />;
  }

  // ── CRUD handlers ──
  const handleCreate = async (data) => {
    try {
      await createEvent(data);
      handleClose();
      fetchEvents();
    } catch (err) {
      setApiError(err.response?.data?.message || "Error al crear el registro.");
    }
  };

  // Crear desde el panel derecho de escritorio (Bitácora y Explorar)
  const handleRightCreate = async (data) => {
    try {
      await createEvent(data);
      setCreateFormKey((k) => k + 1); // resetea el formulario
      setSelectedEvent(null);          // vuelve al formulario en Bitácora
      fetchEvents();
    } catch (err) {
      setApiError(err.response?.data?.message || "Error al crear el registro.");
    }
  };

  const handleUpdate = async (data) => {
    try {
      await updateEvent(editingEvent._id, data);
      // Actualiza el evento seleccionado si estaba en el panel derecho
      if (selectedEvent?._id === editingEvent._id) {
        setSelectedEvent({ ...editingEvent, ...data });
      }
      handleClose();
      fetchEvents();
    } catch (err) {
      setApiError(err.response?.data?.message || "Error al actualizar el registro.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este registro?")) return;
    try {
      await deleteEvent(id);
      if (selectedEvent?._id === id) setSelectedEvent(null);
      fetchEvents();
    } catch {
      setApiError("Error al eliminar el registro.");
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setShowForm(false);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingEvent(null);
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent((prev) => (prev?._id === event._id ? null : event));
  };

  const modalOpen = showForm || !!editingEvent;

  const ajustesProps = {
    darkMode,
    onToggleDark: () => setDarkMode((d) => !d),
    user,
    onLogout: handleLogout,
  };

  return (
    <div className="app">

      {/* Barra lateral en escritorio / Bottom nav en móvil */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} user={user} />

      {/* Header — solo móvil */}
      <header className="app-header">
        <div className="header-title">
          {activeTab === "bitacora" && (
            <img src="/icon.png" alt="" className="header-logo" />
          )}
          <h1>{{ bitacora: "Bee Logbook", explorar: "Explorar", estadisticas: "Estadísticas", ajustes: "Ajustes" }[activeTab]}</h1>
        </div>
        {activeTab === "bitacora" && (
          <div className="header-icons">
            <button className="icon-btn" onClick={() => setShowSearch(true)}>
              <Search size={20} />
            </button>
          </div>
        )}
      </header>

      {/* Panel central */}
      <main className="app-main">
        {apiError && <div className="api-error">{apiError}</div>}

        {activeTab === "bitacora" && (
          <BitacoraView
            events={events}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={handleSelectEvent}
            selectedId={selectedEvent?._id}
          />
        )}

        {activeTab === "explorar" && <ExplorarView events={events} />}

        {activeTab === "estadisticas" && (
          <EstadisticasView events={events} darkMode={darkMode} />
        )}

        {/* Ajustes: solo en móvil (en escritorio va al panel derecho) */}
        {activeTab === "ajustes" && (
          <div className="mobile-only">
            <AjustesView {...ajustesProps} />
          </div>
        )}
      </main>

      {/* Panel derecho — solo escritorio */}
      <aside className="right-panel">
        {activeTab === "bitacora" && (
          <div className="right-panel-inner">
            <div className="right-panel-header">
              <p className="right-panel-title">
                {selectedEvent ? "Entrada Detallada" : "Nuevo registro"}
              </p>
              <div className="header-icons">
                {/* Botón + para volver al formulario cuando hay un registro seleccionado */}
                {selectedEvent && (
                  <button
                    className="icon-btn"
                    onClick={() => setSelectedEvent(null)}
                    title="Nuevo registro"
                  >
                    <Plus size={18} />
                  </button>
                )}
                <button className="icon-btn" onClick={() => setShowSearch(true)}>
                  <Search size={18} />
                </button>
              </div>
            </div>

            {/* Sin selección → formulario de creación. Con selección → detalle */}
            {selectedEvent ? (
              <EventDetail
                event={selectedEvent}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : (
              <div className="right-panel-form">
                <EventForm
                  key={createFormKey}
                  initialData={null}
                  onSubmit={handleRightCreate}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === "explorar" && (
          <div className="right-panel-inner">
            <div className="right-panel-header">
              <p className="right-panel-title">Nuevo registro</p>
            </div>
            <div className="right-panel-form">
              <EventForm
                key={createFormKey}
                initialData={null}
                onSubmit={handleRightCreate}
              />
            </div>
          </div>
        )}

        {activeTab === "estadisticas" && (
          <EstadisticasRight events={events} darkMode={darkMode} />
        )}

        {activeTab === "ajustes" && (
          <div className="right-panel-inner">
            <div className="right-panel-header">
              <p className="right-panel-title">Ajustes</p>
            </div>
            <AjustesView {...ajustesProps} />
          </div>
        )}
      </aside>

      {/* Search panel */}
      {showSearch && (
        <SearchPanel
          events={events}
          onClose={() => setShowSearch(false)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Modal de formulario */}
      {modalOpen && (
        <div className="modal-overlay" onClick={handleClose}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEvent ? "Editar registro" : "Nuevo registro"}</h2>
              <button className="modal-close" onClick={handleClose}>✕</button>
            </div>
            <EventForm
              initialData={editingEvent || null}
              onSubmit={editingEvent ? handleUpdate : handleCreate}
              onCancel={handleClose}
            />
          </div>
        </div>
      )}

      {/* FAB — solo móvil, solo en Bitácora */}
      {activeTab === "bitacora" && (
        <button className="fab" onClick={() => setShowForm(true)}>+</button>
      )}
    </div>
  );
}
