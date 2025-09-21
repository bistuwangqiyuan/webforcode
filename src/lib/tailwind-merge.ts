// Simple implementation of tailwind-merge
export function twMerge(...inputs: string[]): string {
  return inputs.filter(Boolean).join(' ');
}

