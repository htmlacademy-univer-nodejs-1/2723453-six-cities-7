import { CityLocation } from '../const';
import type { CityName, Comment, NewOffer, Offer, Type, User } from '../types/types';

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

export const adaptCreateOfferToServer = (offer: NewOffer) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  // Форма фронтенда без 6 отдельных полей под фото, заполняю 6 ссылками
  photosLinks: Array.from({ length: 6 }, () => offer.previewImage),
  isPremium: offer.isPremium,
  housingType: offer.type,
  bedrooms: offer.bedrooms,
  maxGuests: offer.maxAdults,
  price: offer.price,
  amenities: offer.goods.length > 0 ? offer.goods : ['Breakfast'],
  location: offer.location,
});

export const adaptUpdateOfferToServer = (offer: Offer) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  photosLinks: offer.images.length === 6 ? offer.images : Array.from({ length: 6 }, () => offer.previewImage),
  isPremium: offer.isPremium,
  housingType: offer.type,
  bedrooms: offer.bedrooms,
  maxGuests: offer.maxAdults,
  price: offer.price,
  amenities: offer.goods.length > 0 ? offer.goods : ['Breakfast'],
  location: offer.location,
});
