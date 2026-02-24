
import { useEffect, useRef } from 'react';

export function useFocusTrap(isActive: boolean) {
    const containerRef = useRef<HTMLDivElement>(null);
    const lastFocusedFunction = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (isActive) {
            // Save currently focused element
            lastFocusedFunction.current = document.activeElement as HTMLElement;

            // Find focusable elements
            const focusableElements = containerRef.current?.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );

            if (focusableElements && focusableElements.length > 0) {
                (focusableElements[0] as HTMLElement).focus();
            }

            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Tab') {
                    if (!containerRef.current) return;

                    const focusable = containerRef.current.querySelectorAll(
                        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                    );

                    if (focusable.length === 0) return;

                    const firstElement = focusable[0] as HTMLElement;
                    const lastElement = focusable[focusable.length - 1] as HTMLElement;

                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            lastElement.focus();
                            e.preventDefault();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            firstElement.focus();
                            e.preventDefault();
                        }
                    }
                }
            };

            document.addEventListener('keydown', handleKeyDown);

            return () => {
                document.removeEventListener('keydown', handleKeyDown);
                // Restore focus
                if (lastFocusedFunction.current) {
                    lastFocusedFunction.current.focus();
                }
            };
        }
    }, [isActive]);

    return containerRef;
}
