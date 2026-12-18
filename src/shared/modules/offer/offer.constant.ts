export const OfferValidation = {
  TitleMinLength: 10,
  TitleMaxLength: 100,
  DescriptionMinLength: 20,
  DescriptionMaxLength: 1024,
  PhotosCount: 6,
  BedroomsMin: 1,
  BedroomsMax: 8,
  GuestsMin: 1,
  GuestsMax: 10,
  PriceMin: 100,
  PriceMax: 100000,
  RatingMin: 1,
  RatingMax: 5,
  RatingPrecision: 1,
} as const;

export const OfferCount = {
  Default: 60,
  Premium: 3,
} as const;

export const FavoriteStatus = {
  Add: 1,
  Remove: 0,
} as const;

export const SortType = {
  Down: -1,
  Up: 1,
} as const;

export const DEFAULT_COMMENTS_COUNT = 0;
