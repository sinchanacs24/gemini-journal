import { marks } from '../assets';

/** Shown while a Gemini call is in flight, so the chat never looks stalled. */
export function GeminiTyping() {
  return (
    <div className="typing" role="status" aria-live="polite">
      <img src={marks.aiOrb} alt="" width={26} height={26} />
      <span className="typing__dots" aria-hidden="true"><i /><i /><i /></span>
      <span className="sr-only">Gemini is thinking</span>
    </div>
  );
}
