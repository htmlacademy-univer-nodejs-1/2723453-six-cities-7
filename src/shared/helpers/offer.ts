import {Offer, takeAmenity, takeCityName, takeHousingType} from '../types/index.js';
import {DEFAULT_AVATAR_FILE_NAME} from '../modules/user/index.js';

const DECIMAL_RADIX = 10;

export function createOffer(offerData: string): Offer {
  const [
    title,
    description,
    postDate,
    city,
    previewImage,
    photosLinks,
    isPremium,
    isFavorite,
    rating,
    type,
    bedrooms,
    maxAdults,
    price,
    amenities,
    hostEmail,
    commentsCount,
    location
  ] = offerData.replace('\n', '').split('\t');

  const parsedCity = takeCityName(city);
  if (parsedCity === undefined) {
    throw new Error(`Ошибка парсинга: неизвестный город "${city}"`);
  }

  const parsedType = takeHousingType(type);
  if (parsedType === undefined) {
    throw new Error(`Ошибка парсинга: неизвестный тип жилья "${type}"`);
  }

  const parsedAmenities = amenities.split(',').map((amenity) => {
    const trimmed = amenity.trim();
    const parsedAmenity = takeAmenity(trimmed);

    if (parsedAmenity === undefined) {
      throw new Error(`Ошибка парсинга: неизвестное удобство "${trimmed}"`);
    }

    return parsedAmenity;
  });

  const user = {
    email: hostEmail,
    password: '123',
    name: hostEmail.split('@')[0],
    userType: 'regular' as const,
    avatarPath: DEFAULT_AVATAR_FILE_NAME,
  };

  const [latitude, longitude] = location.split(';');

  return {
    title,
    description,
    postDate: new Date(postDate),
    city: parsedCity,
    previewImage,
    photosLinks: photosLinks.split(',').map((photo) => photo.trim()),
    isPremium: isPremium.toLowerCase() === 'true',
    isFavorite: isFavorite.toLowerCase() === 'true',
    rating: Number.parseFloat(rating),
    housingType: parsedType,
    bedrooms: Number.parseInt(bedrooms, DECIMAL_RADIX),
    maxGuests: Number.parseInt(maxAdults, DECIMAL_RADIX),
    price: Number.parseInt(price, DECIMAL_RADIX),
    amenities: parsedAmenities,
    host: user,
    commentsCount: Number.parseInt(commentsCount, DECIMAL_RADIX),
    location: {
      latitude: Number.parseFloat(latitude),
      longitude: Number.parseFloat(longitude)
    }
  };
}
