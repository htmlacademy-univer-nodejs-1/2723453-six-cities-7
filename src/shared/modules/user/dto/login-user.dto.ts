import { IsEmail, IsString, Length } from 'class-validator';
import { UserValidation } from '../user.constant.js';

export class LoginUserDto {
  @IsEmail({}, { message: 'Некорректный адрес электронной почты' })
  public email!: string;

  @IsString({ message: 'Пароль обязателен' })
  @Length(UserValidation.PasswordMinLength, UserValidation.PasswordMaxLength, {
    message: `Длина пароля должна быть от ${UserValidation.PasswordMinLength} до ${UserValidation.PasswordMaxLength} символов`,
  })
  public password!: string;
}
