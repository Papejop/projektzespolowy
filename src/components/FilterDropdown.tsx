import type { ReactNode } from 'react';
import { useLayoutEffect, useRef } from 'react';

interface FilterDropdownProps {
  label: string;
  type?: 'dropdown' | 'slider';
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  selectedValue: string | number | null;
  onChange: (value: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  children?: ReactNode;
}

export default function FilterDropdown({ 
  label, 
  type = 'dropdown', 
  options = [], 
  min = 0, 
  max = 100, 
  step = 1, 
  unit = '', 
  selectedValue,
  onChange,
  isOpen, 
  onToggle,
  children,
}: FilterDropdownProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const control = menu?.parentElement;
    if (!menu || !control) return;

    const alignMenu = () => {
      const viewportRight = document.documentElement.clientWidth - 12;
      const menuRight = control.getBoundingClientRect().left + menu.offsetWidth;
      menu.style.setProperty('--filter-menu-offset', `${Math.min(0, viewportRight - menuRight)}px`);
    };

    alignMenu();
    window.addEventListener('resize', alignMenu);
    return () => window.removeEventListener('resize', alignMenu);
  }, [isOpen, selectedValue]);

  const handleSelect = (option: string) => {
    onChange(option);
    onToggle();
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    onChange(val);
  };

  const getButtonLabel = () => {
    if (selectedValue === null) return label;
    return `${label}: ${selectedValue}${unit}`;
  };

  return (
    <div className="filter-control">
      <button
        onClick={onToggle}
        className="filter-trigger"
        aria-expanded={isOpen}
        data-selected={selectedValue !== null}
      >
        <span>{getButtonLabel()}</span>
        <span className="filter-chevron" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="filter-menu" ref={menuRef}>
          
          {selectedValue !== null && (
            <button
              onClick={() => { onChange(null); onToggle(); }}
              className="w-full text-left px-2 py-1 mb-2 text-xs text-zinc-400 hover:text-white hover:bg-[#252525] rounded border-b border-zinc-800 cursor-pointer"
            >
              Clear filter
            </button>
          )}

          {children ?? (type === 'slider' ? (
            <div className="space-y-3 py-2">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>{min}{unit}</span>
                <span className="text-white font-medium">
                  {selectedValue !== null ? selectedValue : min}{unit}
                </span>
                <span>{max}{unit}</span>
              </div>
              <input
                type="range"
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={selectedValue !== null ? selectedValue : min}
                onChange={handleSliderChange}
                className="w-full accent-white cursor-pointer bg-zinc-700 h-1.5 rounded-lg"
              />
            </div>
          ) : (
            <div className="py-1">
              {options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleSelect(option)}
                  className={`w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-[#252525] hover:text-white transition-colors rounded cursor-pointer ${
                    selectedValue === option ? 'bg-[#252525] text-white font-medium' : ''
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          ))}

        </div>
      )}
    </div>
  );
}
