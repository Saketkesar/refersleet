import React, { useState } from 'react';

export const CodeCoupon: React.FC<{ code: string; name: string; className?: string }> = ({ code, name, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the code stays selectable */
    }
  };

  return (
    <button type="button" onClick={copy} className={`coupon ${className}`} aria-label={`Copy ${name} code ${code}`}>
      <span className="select-all">{code}</span>
      <small aria-live="polite">{copied ? 'Copied' : 'Copy'}</small>
    </button>
  );
};
