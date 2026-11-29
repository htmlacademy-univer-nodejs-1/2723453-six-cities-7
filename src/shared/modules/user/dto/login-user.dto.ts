import { IsEmail, IsString, Length } from 'class-validator';

export class LoginUserDto {
  @IsEmail({}, { message: 'Некорректный адрес электронной почты' })
  public email!: string;

  @IsString({ message: 'Пароль обязателен' })
  @Length(6, 12, { message: 'Длина пароля должна быть от 6 до 12 символов' })
  public password!: string;
}
