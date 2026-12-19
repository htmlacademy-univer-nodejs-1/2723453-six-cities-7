import { Expose, Type } from 'class-transformer';
import { CityName, HousingType, Coordinates } from '../../../types/index.js';

export class CoordinatesRdo implements Coordinates {
  @Expose()
  public latitude!: number;

  @Expose()
  public longitude!: number;
}

export class OfferRdo {
  @Expose()
  public id!: string;

  @Expose()
  public title!: string;

  @Expose()
  public postDate!: string;

  @Expose()
  public city!: CityName;

  @Expose()
  public previewImage!: string;

  @Expose()
  public isPremium!: boolean;

  @Expose()
  public isFavorite!: boolean;

  @Expose()
  public rating!: number;

  @Expose()
  public housingType!: HousingType;

  @Expose()
  public price!: number;

  @Expose()
  public commentsCount!: number;

  @Expose()
  @Type(() => CoordinatesRdo)
  public location!: CoordinatesRdo;
}
