import { IsInt, IsMongoId, IsString, Length, Max, Min } from 'class-validator';

export class CreateCommentDto {
  @IsString({ message: 'Текст комментария обязателен' })
  @Length(5, 1024, { message: 'Длина комментария должна быть от 5 до 1024 символов' })
  public text!: string;

  @IsInt({ message: 'Рейтинг должен быть целым числом' })
  @Min(1, { message: 'Минимальный рейтинг — 1' })
  @Max(5, { message: 'Максимальный рейтинг — 5' })
  public rating!: number;

  @IsMongoId({ message: 'Поле offerId должно быть валидным MongoDB ObjectId' })
  public offerId!: string;

  @IsMongoId({ message: 'Поле userId должно быть валидным MongoDB ObjectId' })
  public userId!: string;
}
