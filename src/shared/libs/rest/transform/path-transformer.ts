import { inject, injectable } from 'inversify';
import {
  DEFAULT_STATIC_IMAGES,
  STATIC_RESOURCE_FIELDS,
  StaticRoute,
} from './path-transformer.constant.js';
import { Component } from '../../../types/index.js';
import { Logger } from '../../logger/index.js';
import { Config, RestSchema } from '../../config/index.js';
import { getFullServerPath } from '../../../helpers/index.js';

@injectable()
export class PathTransformer {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    this.logger.info('PathTransformer created!');
  }

  private static isObject(value: unknown): value is Record<string, unknown> {
    return (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value) &&
      !(value instanceof Date)
    );
  }

  private static hasDefaultImage(value: string): boolean {
    return DEFAULT_STATIC_IMAGES.includes(value);
  }

  private static isStaticProperty(property: string): boolean {
    return STATIC_RESOURCE_FIELDS.includes(property);
  }

  private transformPath(value: string): string {
    if (!value || value.startsWith('http://') || value.startsWith('https://')) {
      return value;
    }

    const serverHost = this.config.get('HOST');
    const serverPort = this.config.get('PORT');
    const rootPath = PathTransformer.hasDefaultImage(value)
      ? StaticRoute.Files
      : StaticRoute.Upload;

    return `${getFullServerPath(serverHost, serverPort)}${rootPath}/${value}`;
  }

  public execute(data: unknown): unknown {
    if (Array.isArray(data)) {
      return data.map((item) => this.execute(item));
    }

    if (!PathTransformer.isObject(data)) {
      return data;
    }

    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(data)) {
      if (PathTransformer.isStaticProperty(key)) {
        if (typeof value === 'string') {
          result[key] = this.transformPath(value);
        } else if (Array.isArray(value)) {
          result[key] = value.map((item) =>
            typeof item === 'string' ? this.transformPath(item) : item
          );
        } else {
          result[key] = value;
        }
      } else if (Array.isArray(value) || PathTransformer.isObject(value)) {
        result[key] = this.execute(value);
      } else {
        result[key] = value;
      }
    }

    return result;
  }
}
