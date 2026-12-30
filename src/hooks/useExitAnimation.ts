import { useState } from 'react';

/**
 * Keeps an element rendered after it closes, until its exit animation ends.
 * Put `onAnimationEnd` on the element that plays the animation.
 */
export const useExitAnimation = (isOpen: boolean) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  if (isOpen && !isRendered) setIsRendered(true);

  const onAnimationEnd = (event: React.AnimationEvent) => {
    // Animations inside the element bubble up here too.
    if (!isOpen && event.target === event.currentTarget) setIsRendered(false);
  };

  return { isRendered, onAnimationEnd };
};
