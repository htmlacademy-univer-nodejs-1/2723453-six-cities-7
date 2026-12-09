import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferDocument } from './offer.model.js';
import {CityName, DocumentExists} from '../../types/index.js';

export interface OfferServiceInterface extends DocumentExists {
  create(dto: CreateOfferDto, userId: string): Promise<OfferDocument>;
  findById(offerId: string): Promise<OfferDocument | null>;
  find(count?: number): Promise<OfferDocument[]>;
  updateById(offerId: string, dto: UpdateOfferDto): Promise<OfferDocument | null>;
  deleteById(offerId: string): Promise<OfferDocument | null>;
  findPremiumByCity(city: CityName): Promise<OfferDocument[]>;
  updateRating(offerId: string): Promise<OfferDocument | null>;
  isAuthor(offerId: string, userId: string): Promise<boolean>;
}
