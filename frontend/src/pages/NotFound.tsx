import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';

export function NotFound() {
  return (
    <EmptyState
      kind="results"
      title="That page does not exist."
      body="The link may be old, or the entry may have been deleted."
      action={<Link className="btn" to="/">Back to home</Link>}
    />
  );
}
