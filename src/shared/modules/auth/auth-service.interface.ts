import { LoginUserDto, UserDocument } from '../user/index.js';

export interface AuthService {
  authenticate(user: UserDocument): Promise<string>;
  verify(dto: LoginUserDto): Promise<UserDocument>;
}
