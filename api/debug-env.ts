import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const secretKey = process.env['ADMIN_SECRET_KEY'];
  const allKeys = Object.keys(process.env);
  res.status(200).json({
    ADMIN_SECRET_KEY_present: !!secretKey,
    ADMIN_SECRET_KEY_length: secretKey?.length ?? 0,
    all_env_keys: allKeys,
  });
}
