import React from 'react';

export const HeaderButton: React.FC<React.ComponentProps<'button'>> = (
  props
) => (
  <button
    type="button"
    className="flex h-[clamp(2.75rem,min(8.9vh,8vw),6rem)] w-[clamp(2.75rem,min(9.3vh,8.4vw),6.3rem)] items-center justify-center rounded-[clamp(0.75rem,1.9vh,1.25rem)] border-2 border-line text-ink transition duration-300 ease-out enabled:hover:bg-line/40 enabled:hover:text-gray-500 enabled:active:scale-95 disabled:opacity-40 aria-expanded:bg-line/40 aria-expanded:text-gray-500 sm:border-[3px] [&>svg]:h-[58%] [&>svg]:w-[58%] focus-ring"
    {...props}
  />
);
