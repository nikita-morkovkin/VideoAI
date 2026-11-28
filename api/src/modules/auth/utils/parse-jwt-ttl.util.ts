const DURATION_PATTERN = /^(\d+)([smhd]?)$/;

const UNIT_TO_SECONDS: Record<string, number> = {
  '': 1,
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
};

export function parseJwtTtl(rawValue: string): number {
  const match = DURATION_PATTERN.exec(rawValue.trim());

  if (!match) {
    throw new Error(`Invalid JWT_EXPIRES_IN format: ${rawValue}`);
  }

  const amount = Number(match[1]);

  const unit = match[2] ?? '';

  const multiplier = UNIT_TO_SECONDS[unit];

  if (!Number.isFinite(amount) || amount <= 0 || !multiplier) {
    throw new Error(`Invalid JWT_EXPIRES_IN value: ${rawValue}`);
  }

  return amount * multiplier;
}
