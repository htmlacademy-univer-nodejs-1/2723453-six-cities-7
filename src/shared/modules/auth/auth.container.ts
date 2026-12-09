import { ContainerModule } from 'inversify';
import { AuthService } from './auth-service.interface.js';
import { Component } from '../../types/index.js';
import { DefaultAuthService } from './default-auth.service.js';

export function createAuthContainer(): ContainerModule {
  return new ContainerModule(({ bind }) => {
    bind<AuthService>(Component.AuthService).to(DefaultAuthService).inSingletonScope();
  });
}
