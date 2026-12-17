import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/** "Friday, December 18, 2026". An unset or invalid date gives "soon". */
export function formatEndDate(endTime?: string): string {
    const date = new Date(endTime ?? '');
    if (Number.isNaN(date.getTime())) return 'soon';
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
