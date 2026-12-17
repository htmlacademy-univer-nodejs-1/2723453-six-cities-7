import { IsIn } from 'class-validator';

export class ToggleFavoriteDto {
  @IsIn([0, 1], { message: 'Статус избранного должен быть 0 или 1' })
  public status!: number;
}
