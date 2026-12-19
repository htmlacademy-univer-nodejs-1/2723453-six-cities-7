import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty, ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty, IsObject,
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
import { OfferValidation } from '../offer.constant.js';

export class UpdateOfferDto {
  @IsOptional()
  @IsString({ message: 'Наименование должно быть строкой' })
  @Length(OfferValidation.TitleMinLength, OfferValidation.TitleMaxLength, {
    message: `Длина наименования должна быть от ${OfferValidation.TitleMinLength} до ${OfferValidation.TitleMaxLength} символов`,
  })
  public title?: string;

  @IsOptional()
  @IsString({ message: 'Описание должно быть строкой' })
  @Length(OfferValidation.DescriptionMinLength, OfferValidation.DescriptionMaxLength, {
    message: `Длина описания должна быть от ${OfferValidation.DescriptionMinLength} до ${OfferValidation.DescriptionMaxLength} символов`,
  })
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
  @ArrayMinSize(OfferValidation.PhotosCount, {
    message: `Должно быть ровно ${OfferValidation.PhotosCount} фотографий жилья`,
  })
  @ArrayMaxSize(OfferValidation.PhotosCount, {
    message: `Должно быть ровно ${OfferValidation.PhotosCount} фотографий жилья`,
  })
  @IsString({ each: true, message: 'Каждая фотография должна быть строкой-ссылкой' })
  @IsNotEmpty({ each: true, message: 'Ссылка на фотографию не может быть пустой' })
  public photosLinks?: string[];

  @IsOptional()
  @IsBoolean({ message: 'Флаг isPremium должен быть булевым значением' })
  public isPremium?: boolean;

  @IsOptional()
  @IsIn(HOUSING_TYPES, { message: 'Тип жилья должен быть одним из: apartment, house, room, hotel' })
  public housingType?: HousingType;

  @IsOptional()
  @IsInt({ message: 'Количество комнат должно быть целым числом' })
  @Min(OfferValidation.BedroomsMin, { message: `Минимальное количество комнат — ${OfferValidation.BedroomsMin}` })
  @Max(OfferValidation.BedroomsMax, { message: `Максимальное количество комнат — ${OfferValidation.BedroomsMax}` })
  public bedrooms?: number;

  @IsOptional()
  @IsInt({ message: 'Количество гостей должно быть целым числом' })
  @Min(OfferValidation.GuestsMin, { message: `Минимальное количество гостей — ${OfferValidation.GuestsMin}` })
  @Max(OfferValidation.GuestsMax, { message: `Максимальное количество гостей — ${OfferValidation.GuestsMax}` })
  public maxGuests?: number;

  @IsOptional()
  @IsInt({ message: 'Стоимость аренды должна быть целым числом' })
  @Min(OfferValidation.PriceMin, { message: `Минимальная стоимость аренды — ${OfferValidation.PriceMin}` })
  @Max(OfferValidation.PriceMax, { message: `Максимальная стоимость аренды — ${OfferValidation.PriceMax}` })
  public price?: number;

  @IsOptional()
  @IsArray({ message: 'Удобства должны быть переданы массивом' })
  @ArrayNotEmpty({ message: 'Выберите хотя бы одно удобство' })
  @ArrayUnique({ message: 'Удобства не должны дублироваться' })
  @IsIn(AMENITIES, { each: true, message: 'Недопустимое значение в списке удобств' })
  public amenities?: Amenity[];

  @IsOptional()
  @ValidateNested()
  @IsObject()
  @Type(() => CoordinatesDto)
  public location?: CoordinatesDto;
}
