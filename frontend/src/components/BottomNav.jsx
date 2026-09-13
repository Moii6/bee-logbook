import { List, Calendar, BarChart2, Settings } from 'lucide-react';

const tabs = [
  { id: 'bitacora',      label: 'Registros',    Icon: List      },
  { id: 'explorar',      label: 'Explorar',      Icon: Calendar  },
  { id: 'estadisticas',  label: 'Estadísticas',  Icon: BarChart2 },
  { id: 'ajustes',       label: 'Ajustes',       Icon: Settings  },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="bottom-nav">
      {tabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`nav-item ${activeTab === id ? 'active' : ''}`}
          onClick={() => onTabChange(id)}
        >
          <Icon size={22} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
