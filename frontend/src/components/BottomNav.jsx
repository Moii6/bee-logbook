import { List, Calendar, BarChart2, Settings } from 'lucide-react';

const tabs = [
  { id: 'bitacora',     label: 'Registros',   Icon: List      },
  { id: 'explorar',     label: 'Explorar',     Icon: Calendar  },
  { id: 'estadisticas', label: 'Estadísticas', Icon: BarChart2 },
  { id: 'ajustes',      label: 'Ajustes',      Icon: Settings  },
];

export default function BottomNav({ activeTab, onTabChange, user }) {
  const initials = user?.name?.slice(0, 2).toUpperCase() || '?';

  return (
    <nav className="bottom-nav">
      {/* Logo — solo visible en la barra lateral de escritorio */}
      <div className="nav-logo">
        <img src="/icon.png" alt="Bee Logbook" />
        <span>Bee Logbook</span>
      </div>

      {/* Items de navegación */}
      <div className="nav-items">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`nav-item ${activeTab === id ? 'active' : ''}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Avatar de usuario — solo visible en escritorio */}
      <div className="nav-user">
        <div className="nav-avatar">{initials}</div>
        <span className="nav-username">{user?.name}</span>
      </div>
    </nav>
  );
}
