import { inject, injectable } from 'inversify';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpError,
  HttpMethod, PathTransformer,
  PrivateRouteMiddleware,
  RequestBody,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { Logger } from '../../libs/logger/index.js';
import {CityName, Component, takeCityName} from '../../types/index.js';
import { fillDTO } from '../../helpers/index.js';
import { OfferServiceInterface } from './offer-service.interface.js';
import { UserServiceInterface } from '../user/index.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { OfferDetailsRdo } from './rdo/offer-details.rdo.js';
import { CreateOfferRequest } from './create-offer-request.type.js';
import { UpdateOfferRequest } from './update-offer-request.type.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import {OfferDocument} from './offer.model.js';
import {ToggleFavoriteDto} from './dto/toggle-favorite.dto.js';
import {FavoriteStatus} from './offer.constant.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.PathTransformer) pathTransformer: PathTransformer,
    @inject(Component.OfferService) private readonly offerService: OfferServiceInterface,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
  ) {
    super(logger, pathTransformer);
    this.logger.info('Register routes for OfferController...');

    this.addRoute({ path: '/premium/:city', method: HttpMethod.Get, handler: this.getPremium });
    this.addRoute({
      path: '/favorites',
      method: HttpMethod.Get,
      handler: this.getFavorites,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
    this.addRoute({
      path: '/:offerId/favorite',
      method: HttpMethod.Post,
      handler: this.toggleFavorite,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(ToggleFavoriteDto),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
  }

  public async index({ query, tokenPayload }: Request, res: Response): Promise<void> {
    const limit = query.limit ? Number(query.limit) : undefined;
    if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Параметр limit должен быть положительным целым числом', 'OfferController');
    }

    const offers = await this.offerService.find(limit);
    await this.setFavoritesFlag(offers, tokenPayload?.id);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async create(
    { body, tokenPayload }: CreateOfferRequest,
    res: Response,
  ): Promise<void> {
    if (!tokenPayload) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'OfferController');
    }

    const result = await this.offerService.create(body, tokenPayload.id);
    this.created(res, fillDTO(OfferDetailsRdo, result));
  }

  public async show({ params, tokenPayload }: Request<{offerId: string}>, res: Response): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);
    if (offer) {
      await this.setFavoritesFlag([offer], tokenPayload?.id); // <-- 1 строчка!
    }
    this.ok(res, fillDTO(OfferDetailsRdo, offer));
  }

  public async update(
    { body, params, tokenPayload }: UpdateOfferRequest,
    res: Response,
  ): Promise<void> {
    if (!tokenPayload || !(await this.offerService.isAuthor(params.offerId, tokenPayload.id))) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Редактировать предложение может только его автор.',
        'OfferController'
      );
    }

    const updatedOffer = await this.offerService.updateById(params.offerId, body);
    if (updatedOffer) {
      await this.setFavoritesFlag([updatedOffer], tokenPayload.id);
    }
    this.ok(res, fillDTO(OfferDetailsRdo, updatedOffer));
  }

  public async delete(
    { params, tokenPayload }: Request<{offerId: string}>,
    res: Response,
  ): Promise<void> {
    if (!tokenPayload || !(await this.offerService.isAuthor(params.offerId, tokenPayload.id))) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Удалять предложение может только его автор.',
        'OfferController'
      );
    }

    await this.offerService.deleteById(params.offerId);
    this.noContent(res);
  }

  public async getPremium({ params, tokenPayload }: Request<{city: CityName}>, res: Response): Promise<void> {
    const city = takeCityName(params.city);
    if (!city) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `Неизвестный город: ${params.city}`, 'OfferController');
    }
    const offers = await this.offerService.findPremiumByCity(city);
    await this.setFavoritesFlag(offers, tokenPayload?.id);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async getFavorites({ tokenPayload }: Request, res: Response): Promise<void> {
    if (!tokenPayload) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'OfferController');
    }

    const offers = await this.userService.findFavorites(tokenPayload.id);
    offers.forEach((offer) => {
      offer.isFavorite = true;
    });
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async toggleFavorite(
    { params, body, tokenPayload }: Request<{offerId: string}, RequestBody, { status: number }>,
    res: Response,
  ): Promise<void> {
    if (!tokenPayload) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'OfferController');
    }

    const { offerId } = params;

    if (body.status === FavoriteStatus.Add) {
      await this.userService.addFavorite(tokenPayload.id, offerId);
    } else {
      await this.userService.removeFavorite(tokenPayload.id, offerId);
    }

    const offer = await this.offerService.findById(offerId);
    if (offer) {
      await this.setFavoritesFlag([offer], tokenPayload.id);
    }
    this.ok(res, fillDTO(OfferDetailsRdo, offer));
  }

  private async setFavoritesFlag(offers: OfferDocument[], userId?: string): Promise<void> {
    const user = userId ? await this.userService.findById(userId) : null;
    const favoriteIds = new Set(user?.favoriteOffers.map((id) => id.toString()) ?? []);

    offers.forEach((offer) => {
      offer.isFavorite = favoriteIds.has(offer._id.toString());
    });
  }
}
