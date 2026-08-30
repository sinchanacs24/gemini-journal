import type { ReactNode } from 'react';
import { Art } from './Art';
import { emptyArt } from '../assets';

interface Props {
  kind: keyof typeof emptyArt;
  title: string;
  body: string;
  action?: ReactNode;
}

/** An empty screen is an invitation to act, so every one of these offers a next step. */
export function EmptyState({ kind, title, body, action }: Props) {
  return (
    <div className="empty">
      <Art art={emptyArt[kind]} width={300} height={225} />
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}
