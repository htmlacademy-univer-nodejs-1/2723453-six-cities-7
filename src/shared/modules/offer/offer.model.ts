import { Schema, Document, model, Types } from 'mongoose';
import { Offer, CITIES, HOUSING_TYPES, AMENITIES } from '../../types/index.js';
import { DEFAULT_COMMENTS_COUNT, OfferValidation } from './offer.constant.js';

export interface OfferDocument extends Omit<Offer, 'host'>, Document {
  host: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: OfferValidation.TitleMinLength,
    maxlength: OfferValidation.TitleMaxLength,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: OfferValidation.DescriptionMinLength,
    maxlength: OfferValidation.DescriptionMaxLength,
  },
  postDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  city: {
    type: String,
    required: true,
    enum: CITIES,
  },
  previewImage: {
    type: String,
    required: true,
  },
  photosLinks: {
    type: [String],
    required: true,
    validate: {
      validator: (photos: string[]) => photos.length === OfferValidation.PhotosCount,
      message: `Список фотографий жилья должен содержать ровно ${OfferValidation.PhotosCount} изображений`,
    },
  },
  isPremium: {
    type: Boolean,
    required: true,
    default: false,
  },
  isFavorite: {
    type: Boolean,
    required: true,
    default: false,
  },
  rating: {
    type: Number,
    required: true,
    min: OfferValidation.RatingMin,
    max: OfferValidation.RatingMax,
    default: OfferValidation.RatingMin,
  },
  housingType: {
    type: String,
    required: true,
    enum: HOUSING_TYPES,
  },
  bedrooms: {
    type: Number,
    required: true,
    min: OfferValidation.BedroomsMin,
    max: OfferValidation.BedroomsMax,
  },
  maxGuests: {
    type: Number,
    required: true,
    min: OfferValidation.GuestsMin,
    max: OfferValidation.GuestsMax,
  },
  price: {
    type: Number,
    required: true,
    min: OfferValidation.PriceMin,
    max: OfferValidation.PriceMax,
  },
  amenities: {
    type: [String],
    required: true,
    enum: AMENITIES,
  },
  host: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  commentsCount: {
    type: Number,
    default: DEFAULT_COMMENTS_COUNT,
  },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
}, {
  timestamps: true,
  collection: 'offers',
});

export const OfferModel = model<OfferDocument>('Offer', offerSchema);
