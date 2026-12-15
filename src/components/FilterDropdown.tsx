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
  onToggle 
}: FilterDropdownProps) {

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
        aria-expanded={isOpen}
        className={`filter-button${selectedValue !== null ? ' is-active' : ''}`}
      >
        <span>{getButtonLabel()}</span>
        <span className="filter-chevron" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="filter-popover">
          
          {selectedValue !== null && (
            <button
              onClick={() => { onChange(null); onToggle(); }}
              className="filter-clear mb-2"
            >
              Wyczyść filtr
            </button>
          )}

          {type === 'slider' ? (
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
                min={min}
                max={max}
                step={step}
                value={selectedValue !== null ? selectedValue : min}
                onChange={handleSliderChange}
                className="filter-slider"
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
          )}

        </div>
      )}
    </div>
  );
}