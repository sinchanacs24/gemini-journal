/** Environment access, read once so misconfiguration fails at boot rather than in a request. */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test' || !!process.env.VITEST,
  port: Number(process.env.PORT ?? 8080),
  projectId: process.env.GOOGLE_CLOUD_PROJECT ?? '',

  secretSource: (process.env.SECRET_SOURCE ?? 'env') as 'secret-manager' | 'env',
  geminiSecretName: process.env.GEMINI_SECRET_NAME ?? '',
  geminiApiKeyEnv: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-3.6-flash',

  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? '')
    .split(',').map((s) => s.trim()).filter(Boolean),

  rateLimitGeminiPerMin: Number(process.env.RATE_LIMIT_GEMINI_PER_MIN ?? 12),
  rateLimitApiPerMin: Number(process.env.RATE_LIMIT_API_PER_MIN ?? 120),
};

/** Catches the deploy mistakes that would otherwise surface as a 500 on first use. */
export function assertProductionConfig(): void {
  if (!env.isProd) return;
  const problems: string[] = [];
  if (env.secretSource !== 'secret-manager') {
    problems.push('SECRET_SOURCE must be "secret-manager" in production');
  }
  if (!env.geminiSecretName) problems.push('GEMINI_SECRET_NAME is required');
  if (process.env.GEMINI_API_KEY) {
    problems.push('GEMINI_API_KEY must not be set in production — use Secret Manager');
  }
  if (problems.length) {
    throw new Error(`Invalid production configuration:\n  - ${problems.join('\n  - ')}`);
  }
}
