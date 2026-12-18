import { IsIn } from 'class-validator';
import { FavoriteStatus } from '../offer.constant.js';

export class ToggleFavoriteDto {
  @IsIn(Object.values(FavoriteStatus), { message: 'Статус избранного должен быть 0 или 1' })
  public status!: number;
}
