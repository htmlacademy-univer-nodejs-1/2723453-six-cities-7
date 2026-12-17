import { ContainerModule } from 'inversify';
import { RestApplication } from './rest.application.js';
import { Logger, PinoLogger } from '../shared/libs/logger/index.js';
import { Config, RestConfig } from '../shared/libs/config/index.js';
import { RestSchema } from '../shared/libs/config/index.js';
import { DatabaseClient, MongoDatabaseClient } from '../shared/libs/database-client/index.js';
import { Component } from '../shared/types/index.js';
import { AppExceptionFilter, ExceptionFilter, PathTransformer} from '../shared/libs/rest/index.js';

export function createRestApplicationContainer(): ContainerModule {
  return new ContainerModule(({bind}) => {
    bind<RestApplication>(Component.RestApplication).to(RestApplication).inSingletonScope();
    bind<Logger>(Component.Logger).to(PinoLogger).inSingletonScope();
    bind<Config<RestSchema>>(Component.Config).to(RestConfig).inSingletonScope();
    bind<DatabaseClient>(Component.DatabaseClient).to(MongoDatabaseClient).inSingletonScope();
    bind<ExceptionFilter>(Component.ExceptionFilter).to(AppExceptionFilter).inSingletonScope();
    bind<PathTransformer>(Component.PathTransformer).to(PathTransformer).inSingletonScope();
  });
}
