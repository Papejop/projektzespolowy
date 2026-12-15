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
    <section aria-labelledby="history-heading">
      <div className="library-heading">
        <h2 id="history-heading">Search history</h2>
        <button className="library-action">
          View all
        </button>
      </div>

      <div className="library-list">
        {historyItems.map((item, index) => (
          <div
            key={index}
            onClick={() => onSelectQuery(item)}
            className="history-row"
          >
            <div className="history-label">
              <span className="history-icon" aria-hidden="true">↶</span>
              <span className="min-w-0">{item.title}</span>
            </div>

            <div className="history-tags">
              {item.tags.map((tag, tagIndex) => (
                <span key={tagIndex}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}