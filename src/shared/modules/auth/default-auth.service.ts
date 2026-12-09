import {inject, injectable} from 'inversify';
import * as crypto from 'node:crypto';
import {SignJWT} from 'jose';
import {StatusCodes} from 'http-status-codes';
import {AuthService} from './auth-service.interface.js';
import {Component} from '../../types/index.js';
import {Logger} from '../../libs/logger/index.js';
import {LoginUserDto, UserDocument, UserServiceInterface} from '../user/index.js';
import {TokenPayload} from './types/token-payload.type.js';
import {Config, RestSchema} from '../../libs/config/index.js';
import {JWT_ALGORITHM, JWT_EXPIRED} from './auth.constant.js';
import {HttpError} from '../../libs/rest/index.js';

@injectable()
export class DefaultAuthService implements AuthService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
  }

  public async authenticate(user: UserDocument): Promise<string> {
    const jwtSecret = this.config.get('JWT_SECRET');
    const secretKey = crypto.createSecretKey(jwtSecret, 'utf-8');
    const tokenPayload: TokenPayload = {
      email: user.email,
      name: user.name,
      id: user._id.toString(),
    };

    this.logger.info(`Create token for ${user.email}`);
    return new SignJWT(tokenPayload)
      .setProtectedHeader({alg: JWT_ALGORITHM})
      .setIssuedAt()
      .setExpirationTime(JWT_EXPIRED)
      .sign(secretKey);
  }

  public async verify(dto: LoginUserDto): Promise<UserDocument> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      this.logger.warn(`User with ${dto.email} not found`);
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Неверный email или пароль',
        'AuthService'
      );
    }

    if (!user.verifyPassword(dto.password, this.config.get('SALT'))) {
      this.logger.warn(`Incorrect password for ${dto.email}`);
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Неверный email или пароль',
        'AuthService'
      );
    }

    return user;
  }
}
