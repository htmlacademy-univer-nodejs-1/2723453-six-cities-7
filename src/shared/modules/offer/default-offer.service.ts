import { inject, injectable } from 'inversify';
import { Model, Types, PipelineStage } from 'mongoose';
import { Component, CityName } from '../../types/index.js';
import { Logger } from '../../libs/logger/index.js';
import { OfferServiceInterface } from './offer-service.interface.js';
import { OfferDocument } from './offer.model.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { CommentDocument } from '../comment/index.js';
import { UserDocument } from '../user/user.model.js';
import {
  DEFAULT_COMMENTS_COUNT,
  OfferCount,
  OfferValidation,
  SortType,
} from './offer.constant.js';

@injectable()
export class DefaultOfferService implements OfferServiceInterface {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.OfferModel) private readonly offerModel: Model<OfferDocument>,
    @inject(Component.CommentModel) private readonly commentModel: Model<CommentDocument>,
    @inject(Component.UserModel) private readonly userModel: Model<UserDocument>,
  ) {}

  private static get pipelineStages(): PipelineStage[] {
    return [
      {
        $lookup: {
          from: 'comments',
          let: { offerId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$offerId', '$$offerId'] } } },
            { $project: { _id: 0, rating: 1 } },
          ],
          as: 'comments',
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'host',
          foreignField: '_id',
          as: 'host',
        },
      },
      {
        $unwind: {
          path: '$host',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          id: { $toString: '$_id' },
          'host.id': { $toString: '$host._id' },
          commentsCount: { $size: '$comments' },
          rating: {
            $cond: {
              if: { $gt: [{ $size: '$comments' }, DEFAULT_COMMENTS_COUNT] },
              then: { $round: [{ $avg: '$comments.rating' }, OfferValidation.RatingPrecision] },
              else: { $ifNull: ['$rating', OfferValidation.RatingMin] },
            },
          },
        },
      },
      {
        $unset: 'comments',
      },
    ];
  }

  public async create(dto: CreateOfferDto, userId: string): Promise<OfferDocument> {
    const newOffer = await this.offerModel.create({
      ...dto,
      host: userId,
    });
    this.logger.info(`Создано новое предложение: ${dto.title}`);
    const offer = await this.findById(newOffer.id);

    if (!offer) {
      throw new Error(`Не удалось получить созданное предложение с id: ${newOffer.id}`);
    }

    return offer;
  }

  public async findById(offerId: string): Promise<OfferDocument | null> {
    const [offer] = await this.offerModel
      .aggregate<OfferDocument>([
        { $match: { _id: new Types.ObjectId(offerId) } },
        ...DefaultOfferService.pipelineStages,
      ])
      .exec();

    return offer ?? null;
  }

  public async find(count: number = OfferCount.Default): Promise<OfferDocument[]> {
    return this.offerModel
      .aggregate<OfferDocument>([
        ...DefaultOfferService.pipelineStages,
        { $sort: { postDate: SortType.Down } },
        { $limit: count },
      ])
      .exec();
  }

  public async findPremiumByCity(city: CityName): Promise<OfferDocument[]> {
    return this.offerModel
      .aggregate<OfferDocument>([
        { $match: { city, isPremium: true } },
        ...DefaultOfferService.pipelineStages,
        { $sort: { postDate: SortType.Down } },
        { $limit: OfferCount.Premium },
      ])
      .exec();
  }

  public async updateById(offerId: string, dto: UpdateOfferDto): Promise<OfferDocument | null> {
    await this.offerModel.findByIdAndUpdate(offerId, dto, { returnDocument: 'after' }).exec();
    return this.findById(offerId);
  }

  public async deleteById(offerId: string): Promise<OfferDocument | null> {
    const deletedOffer = await this.offerModel.findByIdAndDelete(offerId).exec();

    if (deletedOffer) {
      await Promise.all([
        this.commentModel.deleteMany({ offerId }).exec(),
        this.userModel.updateMany(
          { favoriteOffers: offerId },
          { $pull: { favoriteOffers: offerId } }
        ).exec(),
      ]);
      this.logger.info(`Предложение ${offerId}, его комментарии и ссылки в избранном успешно удалены.`);
    }

    return deletedOffer;
  }

  public async updateRating(offerId: string): Promise<OfferDocument | null> {
    const [result] = await this.commentModel.aggregate<{ rating: number; commentsCount: number }>([
      { $match: { offerId: new Types.ObjectId(offerId) } },
      {
        $group: {
          _id: '$offerId',
          rating: { $avg: '$rating' },
          commentsCount: { $sum: 1 },
        },
      },
    ]).exec();

    const rating = result
      ? Number(result.rating.toFixed(OfferValidation.RatingPrecision))
      : OfferValidation.RatingMin;
    const commentsCount = result ? result.commentsCount : DEFAULT_COMMENTS_COUNT;

    return this.offerModel.findByIdAndUpdate(offerId, {
      rating,
      commentsCount,
    }, { returnDocument: 'after' }).exec();
  }

  public async exists(documentId: string): Promise<boolean> {
    return (await this.offerModel.exists({ _id: documentId })) !== null;
  }

  public async isAuthor(offerId: string, userId: string): Promise<boolean> {
    const offer = await this.offerModel.findById(offerId).exec();
    return offer?.host.toString() === userId;
  }
}
