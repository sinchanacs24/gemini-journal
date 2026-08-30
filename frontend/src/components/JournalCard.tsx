import { Link } from 'react-router-dom';
import { Art } from './Art';
import { Icon } from './Icon';
import { coverFor } from '../assets';
import { shortDate, timeOnly, titleCase } from '../utils/format';
import { MOOD_LABEL, type JournalEntry } from '../types';

interface Props {
  entry: JournalEntry;
  onToggleFavorite?: (entry: JournalEntry) => void;
}

export function JournalCard({ entry, onToggleFavorite }: Props) {
  return (
    <article className="card">
      <Link to={`/entries/${entry.id}`} className="card__cover" aria-label={`Open ${entry.title}`}>
        <Art art={coverFor(entry)} className="card__art" width={800} height={520} />
        <span className="chip chip--onart">{titleCase(entry.category)}</span>
      </Link>

      <div className="card__body">
        <div className="card__title-row">
          <h3><Link to={`/entries/${entry.id}`}>{entry.title}</Link></h3>
          {onToggleFavorite && (
            <button
              type="button"
              className={`icon-btn ${entry.favorite ? 'is-on' : ''}`}
              aria-pressed={entry.favorite}
              aria-label={entry.favorite ? 'Remove from favourites' : 'Add to favourites'}
              onClick={() => onToggleFavorite(entry)}
            >
              <Icon name="star" size={16} />
            </button>
          )}
        </div>
        <p>{entry.summary || 'No summary yet.'}</p>
        <div className="card__meta">
          <time dateTime={entry.createdAt}>
            {shortDate(entry.createdAt)} · {timeOnly(entry.createdAt)}
          </time>
          <span className="chip chip--mood">{MOOD_LABEL[entry.mood]}</span>
        </div>
      </div>
    </article>
  );
}
