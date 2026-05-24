import React, { useState } from 'react';

const PALETTE = ['#6366F1','#8B5CF6','#EC4899','#10B981','#F59E0B','#3B82F6','#EF4444','#14B8A6'];

const colorFor = (name) => {
  if (!name) return PALETTE[0];
  return PALETTE[name.charCodeAt(0) % PALETTE.length];
};

/**
 * AdminAvatar — shows image if src loads, otherwise a colored circle with the initial.
 *
 * Props:
 *  src       — image URL (optional)
 *  name      — fallback name for initial + color seed
 *  size      — pixel size (default 40)
 *  radius    — Tailwind rounded class (default "rounded-full")
 *  className — extra classes
 */
const AdminAvatar = ({ src, name = '', size = 40, radius = 'rounded-full', className = '' }) => {
  const [broken, setBroken] = useState(false);
  const initial = (name || '?').trim()[0]?.toUpperCase() ?? '?';
  const bg      = colorFor(name);
  const font    = Math.max(10, Math.round(size * 0.38));

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setBroken(true)}
        className={`object-cover flex-shrink-0 ${radius} ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`flex-shrink-0 flex items-center justify-center font-black text-white select-none ${radius} ${className}`}
      style={{ width: size, height: size, background: bg, fontSize: font }}
    >
      {initial}
    </div>
  );
};

export default AdminAvatar;
