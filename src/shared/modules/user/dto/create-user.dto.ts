import { IsEmail, IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';
import { USER_TYPES, UserType } from '../../../types/index.js';
import { UserValidation } from '../user.constant.js';

export class CreateUserDto {
  @IsString({ message: 'Имя обязательно и должно быть строкой' })
  @Length(UserValidation.NameMinLength, UserValidation.NameMaxLength, { message: 'Длина имени должна быть от 1 до 15 символов' })
  public name!: string;

  @IsEmail({}, { message: 'Некорректный адрес электронной почты' })
  public email!: string;

  @IsOptional()
  @IsString({ message: 'Путь к аватару должен быть строкой' })
  @Matches(/\.(jpg|png)$/i, { message: 'Аватар должен быть изображением в формате .jpg или .png' })
  public avatarPath?: string;

  @IsString({ message: 'Пароль обязателен и должен быть строкой' })
  @Length(UserValidation.PasswordMinLength, UserValidation.PasswordMaxLength, { message: 'Длина пароля должна быть от 6 до 12 символов' })
  public password!: string;

  @IsIn(USER_TYPES, { message: 'Тип пользователя должен быть regular или pro' })
  public userType!: UserType;
}
