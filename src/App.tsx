import { useState } from 'react';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import SearchHistory from './components/SearchHistory';
import ResultsGrid from './components/ResultsGrid';
import { ImportSongButton } from './components/ImportSongButton';

interface HistoryItem {
  title: string;
  filters: Record<string, any>;
  tags: string[];
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([
    { title: 'Moon', filters: { bpm: 60 }, tags: ['60 BPM'] },
    { title: 'Beats', filters: { bpm: 80 }, tags: ['80 BPM'] },
    { title: 'Sunrise', filters: { maxLength: 3 }, tags: ['≤ 3 min'] },
    { title: 'Cyberpunk', filters: { bpm: 130 }, tags: ['130 BPM'] },
  ]);

  const handleSearch = () => {
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery === '' && Object.keys(activeFilters).length === 0) return;

    const newItem: HistoryItem = {
      title: trimmedQuery || 'Filtered Search',
      filters: { ...activeFilters },
      tags: Object.entries(activeFilters).map(([k, v]) => `${k}: ${v}`),
    };

    setHistoryItems((prev) => [newItem, ...prev]);
    setHasSearched(true);
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setSearchQuery(item.title);
    setActiveFilters(item.filters || {});
    setHasSearched(true);
  };

  const handleReset = () => {
    setHasSearched(false);
    setSearchQuery('');
    setActiveFilters({});
  };

  const handleTrackImported = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="music-app">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-brand-mark" aria-hidden="true">♫</span>
            MusicSearch
          </div>
          <ImportSongButton onImported={handleTrackImported} />
        </div>
      </header>

      <main className="music-main">
        <h1 className="search-heading">Search your library</h1>
        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearch={handleSearch}
        />

        <FilterBar
          activeFilters={activeFilters}
          setActiveFilters={setActiveFilters}
        />

        {!hasSearched ? (
          <SearchHistory
            historyItems={historyItems}
            onSelectQuery={handleSelectHistoryItem}
          />
        ) : (
          <div>
            <div className="library-heading">
              <span className="text-sm text-zinc-400">
                Wyniki dla: <strong className="text-white">"{searchQuery || 'Wszystko'}"</strong>
                {Object.keys(activeFilters).length > 0 && (
                  <span className="ml-2 text-xs">(z filtrami)</span>
                )}
              </span>
              <button
                onClick={handleReset}
                className="library-action"
              >
                ← Wróć do historii
              </button>
            </div>
            <ResultsGrid
              key={refreshKey}
              searchQuery={searchQuery}
              activeFilters={activeFilters}
            />
          </div>
        )}
      </main>
    </div>
  );
}