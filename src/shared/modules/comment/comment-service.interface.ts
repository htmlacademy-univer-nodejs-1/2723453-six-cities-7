import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CommentDocument } from './comment.model.js';

export interface CommentServiceInterface {
  create(dto: CreateCommentDto, userId: string): Promise<CommentDocument>;
  findByOfferId(offerId: string): Promise<CommentDocument[]>;
}
