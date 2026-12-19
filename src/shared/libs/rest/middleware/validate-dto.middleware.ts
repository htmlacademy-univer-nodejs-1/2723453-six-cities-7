import { NextFunction, Request, Response } from 'express';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class ValidateDtoMiddleware implements Middleware {
  constructor(private readonly dto: ClassConstructor<object>) {}

  public async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'Request body must be a JSON object',
        'ValidateDtoMiddleware'
      );
    }

    const dtoInstance = plainToInstance(this.dto, req.body);
    const errors = await validate(dtoInstance, {
      whitelist: true,
      validationError: {
        target: false,
        value: false,
      },
    });

    if (errors.length > 0) {
      res.status(StatusCodes.BAD_REQUEST).send(errors);
      return;
    }

    req.body = dtoInstance;
    return next();
  }
}
