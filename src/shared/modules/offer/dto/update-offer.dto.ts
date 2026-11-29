import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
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
  HOUSING_TYPES,
  HousingType,
} from '../../../types/index.js';
import { CoordinatesDto } from './create-offer.dto.js';

export class UpdateOfferDto {
  @IsOptional()
  @IsString({ message: 'Наименование должно быть строкой' })
  @Length(10, 100, { message: 'Длина наименования должна быть от 10 до 100 символов' })
  public title?: string;

  @IsOptional()
  @IsString({ message: 'Описание должно быть строкой' })
  @Length(20, 1024, { message: 'Длина описания должна быть от 20 до 1024 символов' })
  public description?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Дата публикации должна быть валидной датой ISO' })
  public postDate?: Date;

  @IsOptional()
  @IsIn(CITIES, { message: 'Город должен быть одним из шести разрешенных городов' })
  public city?: CityName;

  @IsOptional()
  @IsString({ message: 'Превью изображения должно быть строкой' })
  @IsNotEmpty({ message: 'Ссылка на превью не может быть пустой' })
  public previewImage?: string;

  @IsOptional()
  @IsArray({ message: 'Фотографии жилья должны быть массивом' })
  @ArrayMinSize(6, { message: 'Должно быть ровно 6 фотографий жилья' })
  @ArrayMaxSize(6, { message: 'Должно быть ровно 6 фотографий жилья' })
  @IsString({ each: true, message: 'Каждая фотография должна быть строкой-ссылкой' })
  public photosLinks?: string[];

  @IsOptional()
  @IsBoolean({ message: 'Флаг isPremium должен быть булевым значением' })
  public isPremium?: boolean;

  @IsOptional()
  @IsIn(HOUSING_TYPES, { message: 'Тип жилья должен быть одним из: apartment, house, room, hotel' })
  public housingType?: HousingType;

  @IsOptional()
  @IsInt({ message: 'Количество комнат должно быть целым числом' })
  @Min(1, { message: 'Минимальное количество комнат — 1' })
  @Max(8, { message: 'Максимальное количество комнат — 8' })
  public bedrooms?: number;

  @IsOptional()
  @IsInt({ message: 'Количество гостей должно быть целым числом' })
  @Min(1, { message: 'Минимальное количество гостей — 1' })
  @Max(10, { message: 'Максимальное количество гостей — 10' })
  public maxGuests?: number;

  @IsOptional()
  @IsInt({ message: 'Стоимость аренды должна быть целым числом' })
  @Min(100, { message: 'Минимальная стоимость аренды — 100' })
  @Max(100000, { message: 'Максимальная стоимость аренды — 100 000' })
  public price?: number;

  @IsOptional()
  @IsArray({ message: 'Удобства должны быть переданы массивом' })
  @ArrayNotEmpty({ message: 'Выберите хотя бы одно удобство' })
  @IsIn(AMENITIES, { each: true, message: 'Недопустимое значение в списке удобств' })
  public amenities?: Amenity[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CoordinatesDto)
  public location?: CoordinatesDto;
}
