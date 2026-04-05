import type { Request, Response, NextFunction } from 'express';
import { auth } from '../lib/firebase.js';

declare global {
  namespace Express {
    interface Request {
      user?: import('firebase-admin/auth').DecodedIdToken;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Missing token', status: 401 },
    });
    return;
  }

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Invalid token', status: 401 },
    });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const role = req.user?.role as string | undefined;
  if (!role || !['admin', 'superadmin'].includes(role)) {
    res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Admin access required', status: 403 },
    });
    return;
  }
  next();
}
