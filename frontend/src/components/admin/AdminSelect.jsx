import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { ADMIN_BRAND as P } from './adminTheme';
import { useAdminT } from '../../utils/adminI18n';

/**
 * Styled dropdown replacement for native <select>.
 * Props: value, onChange(val), options [{value, label}], placeholder
 */
const AdminSelect = ({ value, onChange, options = [], placeholder, className = '' }) => {
  const { ta } = useAdminT();
  const resolvedPlaceholder = placeholder ?? ta('select.placeholder');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between gap-3 border rounded-xl px-4 py-2.5 bg-white text-sm font-semibold text-gray-700 hover:border-indigo-300 transition-all min-w-[180px]"
        style={open
          ? { borderColor: P, boxShadow: `0 0 0 3px ${P}18`, color: P }
          : { borderColor: '#E5E7EB' }
        }
      >
        <span className={selected && selected.value !== '' ? 'text-gray-900' : 'text-gray-400'}>
          {selected?.label || resolvedPlaceholder}
        </span>
        <ChevronDown
          size={15}
          className="flex-shrink-0 transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', color: open ? P : '#9CA3AF' }}
        />
      </button>

      {open && (
        <div className="absolute top-full start-0 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 z-40 overflow-hidden py-1.5"
          style={{ minWidth: 180 }}>
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium transition-colors text-left"
                style={active
                  ? { background: P, color: '#fff' }
                  : { color: '#374151' }
                }
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.color = active ? '#fff' : P; }}
                onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = ''; e.currentTarget.style.color = '#374151'; } }}
              >
                {opt.label}
                {active && <Check size={13} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminSelect;
