import type { History } from 'history';
import type { AxiosInstance, AxiosError } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

import type { UserAuth, Offer, Comment, CommentAuth, FavoriteAuth, UserRegister, NewOffer } from '../types/types';
import { ApiRoute, AppRoute, HttpCode } from '../const';
import { Token } from '../utils';
import {
  adaptCommentsToClient,
  adaptCommentToClient,
  adaptCreateOfferToServer,
  adaptOffersToClient,
  adaptOfferToClient,
  adaptUpdateOfferToServer,
  ServerComment,
  ServerOffer,
  ServerUser,
} from '../adapters/adapters';

type Extra = {
  api: AxiosInstance;
  history: History;
};

export const Action = {
  FETCH_OFFERS: 'offers/fetch',
  FETCH_OFFER: 'offer/fetch',
  POST_OFFER: 'offer/post-offer',
  EDIT_OFFER: 'offer/edit-offer',
  DELETE_OFFER: 'offer/delete-offer',
  FETCH_FAVORITE_OFFERS: 'offers/fetch-favorite',
  FETCH_PREMIUM_OFFERS: 'offers/fetch-premium',
  FETCH_COMMENTS: 'offer/fetch-comments',
  POST_COMMENT: 'offer/post-comment',
  POST_FAVORITE: 'offer/post-favorite',
  LOGIN_USER: 'user/login',
  LOGOUT_USER: 'user/logout',
  FETCH_USER_STATUS: 'user/fetch-status',
  REGISTER_USER: 'user/register',
};

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(
  Action.FETCH_OFFERS,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ServerOffer[]>(ApiRoute.Offers);

    return adaptOffersToClient(data);
  }
);

export const fetchFavoriteOffers = createAsyncThunk<Offer[], undefined, { extra: Extra }>(
  Action.FETCH_FAVORITE_OFFERS,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ServerOffer[]>(ApiRoute.Favorite);

    return adaptOffersToClient(data);
  }
);

export const fetchOffer = createAsyncThunk<Offer, Offer['id'], { extra: Extra }>(
  Action.FETCH_OFFER,
  async (id, { extra }) => {
    const { api, history } = extra;

    try {
      const { data } = await api.get<ServerOffer>(`${ApiRoute.Offers}/${id}`);

      return adaptOfferToClient(data);
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NotFound) {
        history.push(AppRoute.NotFound);
      }

      return Promise.reject(error);
    }
  }
);

export const postOffer = createAsyncThunk<void, NewOffer, { extra: Extra }>(
  Action.POST_OFFER,
  async (newOffer, { extra, dispatch }) => {
    const { api, history } = extra;
    const { data } = await api.post<ServerOffer>(ApiRoute.Offers, adaptCreateOfferToServer(newOffer));
    dispatch(fetchOffers());
    history.push(`${AppRoute.Property}/${data.id}`);
  }
);

export const editOffer = createAsyncThunk<void, Offer, { extra: Extra }>(
  Action.EDIT_OFFER,
  async (offer, { extra, dispatch }) => {
    const { api, history } = extra;
    const { data } = await api.patch<ServerOffer>(`${ApiRoute.Offers}/${offer.id}`, adaptUpdateOfferToServer(offer));
    dispatch(fetchOffers());
    history.push(`${AppRoute.Property}/${data.id}`);
  }
);

export const deleteOffer = createAsyncThunk<void, string, { extra: Extra }>(
  Action.DELETE_OFFER,
  async (id, { extra, dispatch }) => {
    const { api, history } = extra;
    await api.delete(`${ApiRoute.Offers}/${id}`);
    dispatch(fetchOffers());
    dispatch(fetchFavoriteOffers());
    history.push(AppRoute.Root);
  }
);

export const fetchPremiumOffers = createAsyncThunk<Offer[], string, { extra: Extra }>(
  Action.FETCH_PREMIUM_OFFERS,
  async (cityName, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ServerOffer[]>(`${ApiRoute.Premium}/${cityName}`);

    return adaptOffersToClient(data);
  }
);

export const fetchComments = createAsyncThunk<Comment[], Offer['id'], { extra: Extra }>(
  Action.FETCH_COMMENTS,
  async (id, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ServerComment[]>(`${ApiRoute.Comments}/${id}`);

    return adaptCommentsToClient(data);
  }
);

export const fetchUserStatus = createAsyncThunk<UserAuth['email'], undefined, { extra: Extra }>(
  Action.FETCH_USER_STATUS,
  async (_, { extra, dispatch }) => {
    const { api } = extra;

    try {
      const { data } = await api.get<ServerUser>(ApiRoute.Login);
      dispatch(fetchFavoriteOffers());

      return data.email;
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth) {
        Token.drop();
      }

      return Promise.reject(error);
    }
  }
);

export const loginUser = createAsyncThunk<UserAuth['email'], UserAuth, { extra: Extra }>(
  Action.LOGIN_USER,
  async ({ email, password }, { extra, dispatch }) => {
    const { api, history } = extra;
    const { data } = await api.post<ServerUser & { token: string }>(ApiRoute.Login, { email, password });
    const { token } = data;

    Token.save(token);
    dispatch(fetchOffers());
    dispatch(fetchFavoriteOffers());
    history.push(AppRoute.Root);

    return email;
  }
);

export const logoutUser = createAsyncThunk<void, undefined, { extra: Extra }>(
  Action.LOGOUT_USER,
  async (_, { dispatch }) => {
    Token.drop();
    dispatch(fetchOffers());
  }
);

export const registerUser = createAsyncThunk<void, UserRegister, { extra: Extra }>(
  Action.REGISTER_USER,
  async ({ email, password, name, avatar, isPro }, { extra }) => {
    const { api, history } = extra;
    await api.post<ServerUser>(ApiRoute.Register, {
      email,
      password,
      name,
      userType: isPro ? 'pro' : 'regular',
    });

    if (avatar && avatar.size > 0) {
      const { data: loginData } = await api.post<ServerUser & { token: string }>(ApiRoute.Login, { email, password });
      const payload = new FormData();
      payload.append('avatar', avatar);
      await api.post(ApiRoute.Avatar, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${loginData.token}`,
        },
      });
    }

    history.push(AppRoute.Login);
  }
);

export const postComment = createAsyncThunk<Comment, CommentAuth, { extra: Extra }>(
  Action.POST_COMMENT,
  async ({ id, comment, rating }, { extra, dispatch }) => {
    const { api } = extra;
    const { data } = await api.post<ServerComment>(ApiRoute.Comments, {
      offerId: id,
      text: comment,
      rating,
    });
    dispatch(fetchOffer(id));

    return adaptCommentToClient(data);
  }
);

export const postFavorite = createAsyncThunk<Offer, FavoriteAuth, { extra: Extra }>(
  Action.POST_FAVORITE,
  async ({ id, status }, { extra }) => {
    const { api, history } = extra;

    try {
      const { data } = await api.post<ServerOffer>(`${ApiRoute.Offers}/${id}/favorite`, { status });

      return adaptOfferToClient(data);
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth) {
        history.push(AppRoute.Login);
      }

      return Promise.reject(error);
    }
  }
);
