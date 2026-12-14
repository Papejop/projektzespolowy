import { useState } from 'react';
import './App.css';
import CatalogTabs from './components/CatalogTabs';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import SearchHistory from './components/SearchHistory';
import ResultsGrid from './components/ResultsGrid';

interface HistoryItem {
  title: string;
  filters: Record<string, string | number>;
  tags: string[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('internal');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string | number>>({});
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([
    { title: 'Moon', filters: { genre: 'Pop', bpm: 60 }, tags: ['Pop', '60 BPM'] },
    { title: 'Beats', filters: { genre: 'Rock', bpm: 80 }, tags: ['Rock', '80 BPM'] },
    { title: 'Sunrise', filters: { maxLength: 3 }, tags: ['Up to 3 min'] },
    { title: 'Cyberpunk', filters: { genre: 'Electronic', bpm: 130 }, tags: ['Electronic', '130 BPM'] },
  ]);

  const handleSearch = () => {
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery === '' && Object.keys(activeFilters).length === 0) return;

    const newItem: HistoryItem = {
      title: trimmedQuery || 'Filtered Search',
      filters: { ...activeFilters },
      tags: Object.entries(activeFilters).map(([key, value]) => {
        if (key === 'minLength') return `Min. ${value} min`;
        if (key === 'maxLength') return `Max. ${value} min`;
        if (key === 'bpm') return `${value} BPM`;
        return String(value);
      }),
    };

    setHistoryItems((prev) => [newItem, ...prev]);
    setHasSearched(true);
  };
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setSearchQuery(item.title);
    setActiveFilters(item.filters || {}); 
    setHasSearched(true);
    console.log("Przywrócono wyszukiwanie z historii:", item.title, "z filtrami:", item.filters);
  };

  const handleReset = () => {
    setHasSearched(false);
    setSearchQuery('');
    setActiveFilters({});
  };

  return (
    <div className="music-app">
      <div className="music-shell">
        <header className="masthead">
          MusicSearch
        </header>
        <main>
          <section className="search-panel" aria-labelledby="search-title">
            <h1 id="search-title">Search tracks</h1>
            <CatalogTabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="search-box">
              <SearchBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onSearch={handleSearch}
              />
            </div>
            <FilterBar
              activeFilters={activeFilters}
              setActiveFilters={setActiveFilters}
            />
          </section>
          {!hasSearched ? (
            <SearchHistory
              historyItems={historyItems}
              onSelectQuery={handleSelectHistoryItem}
            />
          ) : (
            <div>
              <div className="results-toolbar">
                <span className="text-sm text-zinc-400">
                  Results for <strong className="text-white">"{searchQuery || 'All tracks'}"</strong>
                  {Object.keys(activeFilters).length > 0 && <span className="ml-2 text-xs text-zinc-400">(with filters)</span>}
                </span>
                <button
                  onClick={handleReset}
                  className="text-xs bg-[#2a2a2a] hover:bg-[#333333] px-3 py-1.5 rounded-lg text-zinc-300 transition-colors cursor-pointer"
                >
                  ← Back to history
                </button>
              </div>
              <ResultsGrid searchQuery={searchQuery} activeFilters={activeFilters} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}