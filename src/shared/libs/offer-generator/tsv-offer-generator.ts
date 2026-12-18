import dayjs from 'dayjs';
import { OfferGenerator } from './offer-generator.interface.js';
import { CITY_COORDINATES, MockServerData, takeCityName } from '../../types/index.js';
import { generateRandomValue, getRandomItem, getRandomItems } from '../../helpers/index.js';
import { DEFAULT_COMMENTS_COUNT, OfferValidation } from '../../modules/offer/index.js';

const WeekDay = {
  First: 1,
  Last: 7,
} as const;

const BooleanFlag = {
  False: 0,
  True: 1,
} as const;

const CoordinateOffset = {
  Min: -0.02,
  Max: 0.02,
  Precision: 5,
} as const;

export class TSVOfferGenerator implements OfferGenerator {
  constructor(private readonly mockData: MockServerData) {}

  public generate(): string {
    const title = getRandomItem(this.mockData.titles);
    const description = getRandomItem(this.mockData.descriptions);
    const city = getRandomItem(this.mockData.cities);
    const previewImage = getRandomItem(this.mockData.previewImages);
    const housingType = getRandomItem(this.mockData.housingTypes);
    const hostEmail = getRandomItem(this.mockData.hostEmails);
    const photos = getRandomItems(this.mockData.photos, OfferValidation.PhotosCount).join(', ');
    const amenities = getRandomItems(this.mockData.amenities).join(', ');

    const validCity = takeCityName(city);
    const baseCoordinates = validCity ? CITY_COORDINATES[validCity] : CITY_COORDINATES.Paris;
    const latitude = (
      baseCoordinates.latitude + generateRandomValue(CoordinateOffset.Min, CoordinateOffset.Max, CoordinateOffset.Precision)
    ).toFixed(CoordinateOffset.Precision);
    const longitude = (
      baseCoordinates.longitude + generateRandomValue(CoordinateOffset.Min, CoordinateOffset.Max, CoordinateOffset.Precision)
    ).toFixed(CoordinateOffset.Precision);
    const coordinates = `${latitude}; ${longitude}`;

    const postDate = dayjs()
      .subtract(generateRandomValue(WeekDay.First, WeekDay.Last), 'day')
      .toISOString();

    const price = generateRandomValue(OfferValidation.PriceMin, OfferValidation.PriceMax);
    const bedrooms = generateRandomValue(OfferValidation.BedroomsMin, OfferValidation.BedroomsMax);
    const maxGuests = generateRandomValue(OfferValidation.GuestsMin, OfferValidation.GuestsMax);
    const rating = generateRandomValue(
      OfferValidation.RatingMin,
      OfferValidation.RatingMax,
      OfferValidation.RatingPrecision
    );

    const isPremium = generateRandomValue(BooleanFlag.False, BooleanFlag.True) === BooleanFlag.True ? 'true' : 'false';
    const isFavorite = generateRandomValue(BooleanFlag.False, BooleanFlag.True) === BooleanFlag.True ? 'true' : 'false';

    return [
      title,
      description,
      postDate,
      city,
      previewImage,
      photos,
      isPremium,
      isFavorite,
      rating,
      housingType,
      bedrooms,
      maxGuests,
      price,
      amenities,
      hostEmail,
      DEFAULT_COMMENTS_COUNT,
      coordinates,
    ].join('\t');
  }
}
