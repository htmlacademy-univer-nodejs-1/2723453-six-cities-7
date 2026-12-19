import { CityLocation, GOODS } from '../const';
import type { CityName, Comment, NewOffer, Offer, Type, User } from '../types/types';

const OFFER_PHOTOS_COUNT = 6;
const DEFAULT_AMENITY = GOODS[0];

export type ServerUser = {
  id: string;
  name: string;
  email: string;
  avatarPath: string;
  userType: 'regular' | 'pro';
};

export type ServerOffer = {
  id: string;
  title: string;
  description?: string;
  postDate: string;
  city: CityName;
  previewImage: string;
  photosLinks?: string[];
  isPremium: boolean;
  isFavorite: boolean;
  rating: number;
  housingType: Type;
  bedrooms?: number;
  maxGuests?: number;
  price: number;
  amenities?: string[];
  host?: ServerUser;
  commentsCount?: number;
  location?: {
    latitude: number;
    longitude: number;
  };
};

export type ServerComment = {
  id: string;
  text: string;
  postDate: string;
  rating: number;
  author: ServerUser;
};

export const adaptUserToClient = (user?: ServerUser): User => ({
  name: user?.name ?? 'Unknown',
  email: user?.email ?? '',
  avatarUrl: user?.avatarPath ?? '',
  isPro: user?.userType === 'pro',
});

export const adaptOfferToClient = (offer: ServerOffer): Offer => ({
  id: offer.id,
  title: offer.title,
  description: offer.description ?? '',
  city: {
    name: offer.city,
    location: CityLocation[offer.city] ?? CityLocation.Paris,
  },
  location: offer.location ?? CityLocation[offer.city] ?? CityLocation.Paris,
  previewImage: offer.previewImage,
  images: offer.photosLinks ?? [offer.previewImage],
  isPremium: offer.isPremium,
  isFavorite: offer.isFavorite,
  rating: offer.rating,
  type: offer.housingType,
  bedrooms: offer.bedrooms ?? 1,
  maxAdults: offer.maxGuests ?? 1,
  price: offer.price,
  goods: offer.amenities ?? [],
  host: adaptUserToClient(offer.host),
});

export const adaptOffersToClient = (offers: ServerOffer[]): Offer[] =>
  offers.map(adaptOfferToClient);

export const adaptCommentToClient = (comment: ServerComment): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.postDate,
  rating: comment.rating,
  user: adaptUserToClient(comment.author),
});

export const adaptCommentsToClient = (comments: ServerComment[]): Comment[] =>
  comments.map(adaptCommentToClient);

const adaptOfferToServer = (offer: NewOffer, images: string[] = []) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  photosLinks:
    images.length === OFFER_PHOTOS_COUNT
      ? images
      : Array.from({ length: OFFER_PHOTOS_COUNT }, () => offer.previewImage),
  isPremium: offer.isPremium,
  housingType: offer.type,
  bedrooms: offer.bedrooms,
  maxGuests: offer.maxAdults,
  price: offer.price,
  amenities: offer.goods.length > 0 ? offer.goods : [DEFAULT_AMENITY],
  location: offer.location,
});

export const adaptCreateOfferToServer = (offer: NewOffer) =>
  adaptOfferToServer(offer);

export const adaptUpdateOfferToServer = (offer: Offer) =>
  adaptOfferToServer(offer, offer.images);
