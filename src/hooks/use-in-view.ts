import { useState, useEffect, useRef } from 'react';

/**
 * Hook to determine if a referenced element is currently visible in the viewport.
 * @param options IntersectionObserver options (e.g., threshold).
 * @returns [ref, inView] where ref is the element ref and inView is a boolean.
 */
export function useInView(options?: IntersectionObserverInit): [React.RefObject<HTMLElement>, boolean] {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      // Only set inView to true once it has intersected (we don't reset it on scroll out)
      if (entry.isIntersecting) {
        setInView(true);
        // Optionally stop observing once it's in view
        observer.unobserve(entry.target);
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);

  return [ref, inView];
}