import { useState } from 'react';
import FilterDropdown from './FilterDropdown';

interface FilterBarProps {
  activeFilters: Record<string, string | number>;
  setActiveFilters: React.Dispatch<React.SetStateAction<Record<string, string | number>>>;
}

const lengthLimit = 10;
const lengthStep = 0.5;
const genres = ['Pop', 'Rock', 'Electronic', 'Hip-Hop', 'Acoustic'];

function formatLength(minutes: number) {
  const seconds = Math.round(minutes * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function FilterBar({ activeFilters, setActiveFilters }: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const minLength = Number(activeFilters.minLength ?? 0);
  const maxLength = Number(activeFilters.maxLength ?? lengthLimit);
  const lengthLabel = `${formatLength(minLength)}–${formatLength(maxLength)}`;
  const lengthSelected = minLength > 0 || maxLength < lengthLimit;

  const toggleDropdown = (label: string) => {
    setOpenDropdown((current) => current === label ? null : label);
  };

  const updateFilter = (key: string, value: string | number | null) => {
    setActiveFilters((previous) => {
      const updated = { ...previous };
      if (value === null) delete updated[key];
      else updated[key] = value;
      return updated;
    });
  };

  const clearLength = () => {
    setActiveFilters(({ minLength: _min, maxLength: _max, ...otherFilters }) => otherFilters);
  };

  return (
    <div className="filter-bar" role="group" aria-label="Filters">
      <FilterDropdown
        label="Genre"
        options={genres}
        selectedValue={activeFilters.genre ?? null}
        onChange={(value) => updateFilter('genre', value)}
        isOpen={openDropdown === 'Genre'}
        onToggle={() => toggleDropdown('Genre')}
      />
      <FilterDropdown
        label="BPM"
        type="slider"
        min={60}
        max={180}
        unit=" BPM"
        selectedValue={activeFilters.bpm ?? null}
        onChange={(value) => updateFilter('bpm', value)}
        isOpen={openDropdown === 'BPM'}
        onToggle={() => toggleDropdown('BPM')}
      />
      <FilterDropdown
        label="Length"
        selectedValue={lengthSelected ? lengthLabel : null}
        onChange={clearLength}
        isOpen={openDropdown === 'Length'}
        onToggle={() => toggleDropdown('Length')}
      >
        <fieldset className="length-picker">
          <legend className="sr-only">Track duration</legend>
          <div className="length-values" aria-hidden="true">
            <span>{formatLength(minLength)}</span>
            <span>{formatLength(maxLength)}</span>
          </div>
          <div className="length-slider" data-overlap={minLength === maxLength}>
            <div className="length-rail" aria-hidden="true">
              <div
                className="length-selection"
                style={{
                  left: `${minLength / lengthLimit * 100}%`,
                  right: `${(1 - maxLength / lengthLimit) * 100}%`,
                }}
              />
            </div>
            <input
              type="range"
              aria-label="Minimum track length"
              aria-valuetext={formatLength(minLength)}
              min={0}
              max={lengthLimit}
              step={lengthStep}
              value={minLength}
              onChange={(event) => {
                const value = Math.min(Number(event.target.value), maxLength);
                updateFilter('minLength', value === 0 ? null : value);
              }}
            />
            <input
              type="range"
              aria-label="Maximum track length"
              aria-valuetext={formatLength(maxLength)}
              min={0}
              max={lengthLimit}
              step={lengthStep}
              value={maxLength}
              onChange={(event) => {
                const value = Math.max(Number(event.target.value), minLength);
                updateFilter('maxLength', value === lengthLimit ? null : value);
              }}
            />
          </div>
        </fieldset>
      </FilterDropdown>
    </div>
  );
}
