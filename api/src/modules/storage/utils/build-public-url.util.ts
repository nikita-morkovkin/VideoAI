export function buildPublicUrl(baseUrl: string, bucket: string, key: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedBucket = bucket.replace(/^\/+|\/+$/g, '');
  const normalizedKey = key.replace(/^\/+/, '');

  return `${normalizedBase}/${normalizedBucket}/${normalizedKey}`;
}
