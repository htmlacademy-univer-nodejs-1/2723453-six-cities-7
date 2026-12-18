import { IsInt, IsMongoId, IsString, Length, Max, Min } from 'class-validator';
import { CommentValidation } from '../comment.constant.js';

export class CreateCommentDto {
  @IsString({ message: 'Текст комментария обязателен' })
  @Length(CommentValidation.TextMinLength, CommentValidation.TextMaxLength, {
    message: `Длина комментария должна быть от ${CommentValidation.TextMinLength} до ${CommentValidation.TextMaxLength} символов`,
  })
  public text!: string;

  @IsInt({ message: 'Рейтинг должен быть целым числом' })
  @Min(CommentValidation.RatingMin, { message: `Минимальный рейтинг — ${CommentValidation.RatingMin}` })
  @Max(CommentValidation.RatingMax, { message: `Максимальный рейтинг — ${CommentValidation.RatingMax}` })
  public rating!: number;

  @IsMongoId({ message: 'Поле offerId должно быть валидным MongoDB ObjectId' })
  public offerId!: string;
}
