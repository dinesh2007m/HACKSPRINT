import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to conditionally merge Tailwind CSS classes cleanly
 * without specificity conflicts.
 * 
 * @param  {...any} inputs - Classnames or conditional class objects
 * @returns {string} Merged classname string
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
