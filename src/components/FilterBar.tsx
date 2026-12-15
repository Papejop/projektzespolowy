import { useState } from 'react';
import FilterDropdown from './FilterDropdown';

interface FilterBarProps {
  activeFilters: Record<string, any>;
  setActiveFilters: React.Dispatch<React.SetStateAction<Record<string, any>>>;
}

const LENGTH_VALUES = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10];

export default function FilterBar({ activeFilters, setActiveFilters }: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const bpmFilter = {
    label: 'BPM',
    key: 'bpm',
    type: 'slider' as const,
    min: 60,
    max: 180,
    step: 1,
    unit: ' BPM',
  };

  const minLength: number | null =
    activeFilters.minLength !== undefined && activeFilters.minLength !== null
      ? Number(activeFilters.minLength)
      : null;
  const maxLength: number | null =
    activeFilters.maxLength !== undefined && activeFilters.maxLength !== null
      ? Number(activeFilters.maxLength)
      : null;

  const handleFilterChange = (key: string, value: any) => {
    setActiveFilters((prev) => {
      if (value === null || value === '') {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      }
      return { ...prev, [key]: value };
    });
  };

  const handleLengthChange = (nextMin: number | null, nextMax: number | null) => {
    setActiveFilters((prev) => {
      const updated = { ...prev };
      if (nextMin === null) {
        delete updated.minLength;
      } else {
        updated.minLength = nextMin;
      }

      if (nextMax === null) {
        delete updated.maxLength;
      } else {
        updated.maxLength = nextMax;
      }

      return updated;
    });
  };

  const getLengthLabel = () => {
    if (minLength !== null && maxLength !== null) {
      return `Length: ${minLength} – ${maxLength} min`;
    }
    if (minLength !== null) {
      return `Length: ≥ ${minLength} min`;
    }
    if (maxLength !== null) {
      return `Length: ≤ ${maxLength} min`;
    }
    return 'Length';
  };

  const isLengthActive = minLength !== null || maxLength !== null;
  const isLengthOpen = openDropdown === 'Length';

  return (
    <div className="search-filters">
      <FilterDropdown
        label={bpmFilter.label}
        type={bpmFilter.type}
        min={bpmFilter.min}
        max={bpmFilter.max}
        step={bpmFilter.step}
        unit={bpmFilter.unit}
        selectedValue={activeFilters[bpmFilter.key] ?? null}
        onChange={(val) => handleFilterChange(bpmFilter.key, val)}
        isOpen={openDropdown === bpmFilter.label}
        onToggle={() => {
          setOpenDropdown(openDropdown === bpmFilter.label ? null : bpmFilter.label);
        }}
      />

      <div className="filter-control length-filter">
        <button
          type="button"
          onClick={() => setOpenDropdown(isLengthOpen ? null : 'Length')}
          aria-expanded={isLengthOpen}
          className={`filter-button${isLengthActive ? ' is-active' : ''}`}
        >
          <span>{getLengthLabel()}</span>
          <span className="filter-chevron" aria-hidden="true" />
        </button>

        {isLengthOpen && (
          <div className="filter-popover filter-popover-length">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold">
                Length (min)
              </span>
              {isLengthActive && (
                <button
                  type="button"
                  onClick={() => handleLengthChange(null, null)}
                  className="filter-clear"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs text-zinc-300">
                <span>Min</span>
                <select
                  value={minLength ?? ''}
                  onChange={(e) =>
                    handleLengthChange(
                      e.target.value === '' ? null : Number(e.target.value),
                      maxLength
                    )
                  }
                  className="filter-select"
                >
                  <option value="">Any</option>
                  {LENGTH_VALUES.map((val) => (
                    <option key={`min-${val}`} value={val}>
                      {val} min
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-zinc-300">
                <span>Max</span>
                <select
                  value={maxLength ?? ''}
                  onChange={(e) =>
                    handleLengthChange(
                      minLength,
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  className="filter-select"
                >
                  <option value="">Any</option>
                  {LENGTH_VALUES.map((val) => (
                    <option key={`max-${val}`} value={val}>
                      {val} min
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}