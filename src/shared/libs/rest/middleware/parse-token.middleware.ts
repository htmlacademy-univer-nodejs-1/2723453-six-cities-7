import { NextFunction, Request, Response } from 'express';
import { jwtVerify } from 'jose';
import { createSecretKey } from 'node:crypto';
import { Middleware } from './middleware.interface.js';
import { TokenPayload } from '../../../modules/auth/index.js';

const AuthorizationHeader = {
  Scheme: 'bearer',
  Separator: ' ',
  PartsCount: 2,
} as const;

const SECRET_ENCODING = 'utf-8';

function isTokenPayload(payload: unknown): payload is TokenPayload {
  return (
    (typeof payload === 'object' && payload !== null) &&
    ('email' in payload && typeof payload.email === 'string') &&
    ('name' in payload && typeof payload.name === 'string') &&
    ('id' in payload && typeof payload.id === 'string')
  );
}

export class ParseTokenMiddleware implements Middleware {
  constructor(private readonly jwtSecret: string) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authorizationHeader = req.headers?.authorization;
    if (!authorizationHeader) {
      return next();
    }

    const authorizationParts = authorizationHeader.split(AuthorizationHeader.Separator);
    const [scheme, token] = authorizationParts;

    if (
      authorizationParts.length !== AuthorizationHeader.PartsCount ||
      scheme.toLowerCase() !== AuthorizationHeader.Scheme ||
      !token
    ) {
      return next();
    }

    try {
      const { payload } = await jwtVerify(token, createSecretKey(this.jwtSecret, SECRET_ENCODING));

      if (isTokenPayload(payload)) {
        req.tokenPayload = { ...payload };
      }
      return next();
    } catch {
      return next();
    }
  }
}
