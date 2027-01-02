import React, { useState } from 'react';

export const Logo: React.FC<{ name: string; src?: string; size?: number }> = ({ name, src, size = 44 }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="shrink-0 grid place-items-center overflow-hidden rounded-lg border border-line font-display font-bold text-[#171410] bg-[#f1efea]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {src && !failed ? (
        <img src={src} alt="" width={size - 12} height={size - 12} loading="lazy" className="object-contain max-h-[75%] max-w-[75%]" onError={() => setFailed(true)} />
      ) : (
        name.slice(0, 2)
      )}
    </span>
  );
};
