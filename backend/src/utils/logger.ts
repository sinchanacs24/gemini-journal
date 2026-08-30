/**
 * Structured logging for Cloud Logging.
 *
 * Journal text, chat messages, ID tokens and API keys are never passed in
 * anywhere in this codebase — only ids, counts and durations. `redact` is a
 * second line of defence for anything that slips through in future edits.
 */
type Level = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';

const SENSITIVE = /(api[-_]?key|authorization|bearer|token|password|secret|credential|content|message|text)/i;

function redact(meta: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) out[k] = SENSITIVE.test(k) ? '[redacted]' : v;
  return out;
}

function emit(severity: Level, message: string, meta: Record<string, unknown> = {}) {
  const line = JSON.stringify({ severity, message, ...redact(meta) });
  if (severity === 'ERROR') console.error(line);
  else if (severity === 'WARNING') console.warn(line);
  else console.log(line);
}

export const log = {
  debug: (m: string, meta?: Record<string, unknown>) => emit('DEBUG', m, meta),
  info: (m: string, meta?: Record<string, unknown>) => emit('INFO', m, meta),
  warn: (m: string, meta?: Record<string, unknown>) => emit('WARNING', m, meta),
  error: (m: string, meta?: Record<string, unknown>) => emit('ERROR', m, meta),
};
