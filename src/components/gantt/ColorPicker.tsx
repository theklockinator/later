'use client';

import { ACTIVITY_COLORS } from '@/lib/constants';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorPicker({ value, onChange, className = '' }: ColorPickerProps) {
  return (
    <div className={`flex gap-1 ${className}`}>
      {ACTIVITY_COLORS.map((color) => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className="h-5 w-5 rounded-full transition-transform hover:scale-110"
          style={{
            backgroundColor: color,
            boxShadow:
              value === color
                ? `0 0 0 2px var(--background), 0 0 0 3.5px ${color}`
                : undefined,
          }}
        />
      ))}
    </div>
  );
}
