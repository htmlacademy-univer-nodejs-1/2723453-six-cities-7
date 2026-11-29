import { IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';
import { USER_TYPES, UserType } from '../../../types/index.js';

export class UpdateUserDto {
  @IsOptional()
  @IsString({ message: 'Имя должно быть строкой' })
  @Length(1, 15, { message: 'Длина имени должна быть от 1 до 15 символов' })
  public name?: string;

  @IsOptional()
  @IsString({ message: 'Путь к аватару должен быть строкой' })
  @Matches(/\.(jpg|png)$/i, { message: 'Аватар должен быть изображением в формате .jpg или .png' })
  public avatarPath?: string;

  @IsOptional()
  @IsIn(USER_TYPES, { message: 'Тип пользователя должен быть regular или pro' })
  public userType?: UserType;
}
