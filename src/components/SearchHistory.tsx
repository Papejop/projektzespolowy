interface HistoryItem {
  title: string;
  filters: Record<string, any>;
  tags: string[];
}

interface SearchHistoryProps {
  historyItems: HistoryItem[];
  onSelectQuery: (item: HistoryItem) => void;
}

export default function SearchHistory({ historyItems, onSelectQuery }: SearchHistoryProps) {
  return (
    <section className="history" aria-labelledby="history-title">
      <h2 id="history-title">Search history</h2>
      <div className="history-grid">
        {historyItems.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onSelectQuery(item)}
            className="history-card"
          >
            <span className="history-title">{item.title}</span>
            <span className="history-tags">{item.tags.join(" · ")}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
