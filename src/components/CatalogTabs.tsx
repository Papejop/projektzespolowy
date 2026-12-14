interface CatalogTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function CatalogTabs({ activeTab, setActiveTab }: CatalogTabsProps) {
  return (
    <div className="catalog-switch" role="group" aria-label="Catalog">
      <button
        onClick={() => setActiveTab('internal')}
        aria-pressed={activeTab === 'internal'}
      >
        Internal catalog
      </button>
      <button
        onClick={() => setActiveTab('songistry')}
        aria-pressed={activeTab === 'songistry'}
      >
        All Songistry
      </button>
    </div>
  );
}