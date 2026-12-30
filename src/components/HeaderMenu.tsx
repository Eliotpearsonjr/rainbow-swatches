import React, { useEffect, useRef } from 'react';
import { HeaderButton } from './HeaderButton';

interface HeaderMenuProps {
  label: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: React.ReactNode;
}

/** A header button with a popup, placed under the nearest positioned parent. */
export const HeaderMenu: React.FC<HeaderMenuProps> = ({
  label,
  icon,
  isOpen,
  onOpenChange,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onOpenChange(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div ref={ref}>
      <HeaderButton
        aria-label={label}
        title={label}
        aria-expanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
      >
        {icon}
      </HeaderButton>
      {isOpen && (
        <div
          role="group"
          aria-label={label}
          className="absolute right-0 top-full mt-3 animate-panel-in rounded-3xl border-[3px] border-line bg-white p-3 text-gray-500 shadow-xl shadow-[#32327C]/10"
        >
          {children}
        </div>
      )}
    </div>
  );
};
