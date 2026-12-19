import { inject, injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ExceptionFilter } from './exception-filter.interface.js';
import { Logger } from '../../logger/index.js';
import { Component } from '../../../types/index.js';
import { HttpError } from '../errors/http-error.js';
import { createErrorObject } from '../../../helpers/index.js';

function isJsonSyntaxError(error: unknown): error is SyntaxError {
  return (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === StatusCodes.BAD_REQUEST
  );
}

@injectable()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger
  ) {
    this.logger.info('Register AppExceptionFilter');
  }

  private handleHttpError(error: HttpError, res: Response): void {
    this.logger.error(`[${error.detail}]: ${error.httpStatusCode} — ${error.message}`, error);
    res
      .status(error.httpStatusCode)
      .json(createErrorObject(error.message));
  }

  private handleBadRequestError(error: Error, message: string, res: Response): void {
    this.logger.error(`[BadRequest]: ${StatusCodes.BAD_REQUEST} — ${error.message}`, error);
    res
      .status(StatusCodes.BAD_REQUEST)
      .json(createErrorObject(message));
  }

  private handleOtherError(error: Error, res: Response): void {
    this.logger.error(error.message, error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(createErrorObject(error.message));
  }

  public catch(error: Error | HttpError, _req: Request, res: Response, _next: NextFunction): void {
    if (error instanceof HttpError) {
      this.handleHttpError(error, res);
      return;
    }

    if (error instanceof multer.MulterError) {
      this.handleBadRequestError(error, error.message, res);
      return;
    }

    if (isJsonSyntaxError(error)) {
      this.handleBadRequestError(error, 'Некорректный формат JSON в теле запроса', res);
      return;
    }

    this.handleOtherError(error, res);
  }
}
