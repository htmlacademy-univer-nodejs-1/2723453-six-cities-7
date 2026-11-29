import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  AMENITIES,
  Amenity,
  CITIES,
  CityName,
  Coordinates,
  HOUSING_TYPES,
  HousingType,
} from '../../../types/index.js';

export class CoordinatesDto implements Coordinates {
  @IsLatitude({ message: 'Некорректная широта (latitude)' })
  public latitude!: number;

  @IsLongitude({ message: 'Некорректная долгота (longitude)' })
  public longitude!: number;
}

export class CreateOfferDto {
  @IsString({ message: 'Наименование должно быть строкой' })
  @Length(10, 100, { message: 'Длина наименования должна быть от 10 до 100 символов' })
  public title!: string;

  @IsString({ message: 'Описание должно быть строкой' })
  @Length(20, 1024, { message: 'Длина описания должна быть от 20 до 1024 символов' })
  public description!: string;

  @IsOptional()
  @IsDateString({}, { message: 'Дата публикации должна быть валидной датой ISO' })
  public postDate?: Date;

  @IsIn(CITIES, { message: 'Город должен быть одним из шести разрешенных городов' })
  public city!: CityName;

  @IsString({ message: 'Превью изображения обязательно' })
  @IsNotEmpty({ message: 'Ссылка на превью не может быть пустой' })
  public previewImage!: string;

  @IsArray({ message: 'Фотографии жилья должны быть массивом' })
  @ArrayMinSize(6, { message: 'Должно быть ровно 6 фотографий жилья' })
  @ArrayMaxSize(6, { message: 'Должно быть ровно 6 фотографий жилья' })
  @IsString({ each: true, message: 'Каждая фотография должна быть строкой-ссылкой' })
  public photosLinks!: string[];

  @IsBoolean({ message: 'Флаг isPremium должен быть булевым значением' })
  public isPremium!: boolean;

  @IsIn(HOUSING_TYPES, { message: 'Тип жилья должен быть одним из: apartment, house, room, hotel' })
  public housingType!: HousingType;

  @IsInt({ message: 'Количество комнат должно быть целым числом' })
  @Min(1, { message: 'Минимальное количество комнат — 1' })
  @Max(8, { message: 'Максимальное количество комнат — 8' })
  public bedrooms!: number;

  @IsInt({ message: 'Количество гостей должно быть целым числом' })
  @Min(1, { message: 'Минимальное количество гостей — 1' })
  @Max(10, { message: 'Максимальное количество гостей — 10' })
  public maxGuests!: number;

  @IsInt({ message: 'Стоимость аренды должна быть целым числом' })
  @Min(100, { message: 'Минимальная стоимость аренды — 100' })
  @Max(100000, { message: 'Максимальная стоимость аренды — 100 000' })
  public price!: number;

  @IsArray({ message: 'Удобства должны быть переданы массивом' })
  @ArrayNotEmpty({ message: 'Выберите хотя бы одно удобство' })
  @IsIn(AMENITIES, { each: true, message: 'Недопустимое значение в списке удобств' })
  public amenities!: Amenity[];

  @ValidateNested()
  @Type(() => CoordinatesDto)
  public location!: CoordinatesDto;

  @IsMongoId({ message: 'Поле userId должно быть валидным MongoDB ObjectId' })
  public userId!: string;
}
