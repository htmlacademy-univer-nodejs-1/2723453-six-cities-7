import { TokenPayload } from '../modules/auth/index.js';

declare module 'express-serve-static-core' {
  export interface Request {
    tokenPayload?: TokenPayload; //безопаснее опциональным, но код в других местах станет больше
  }
}
