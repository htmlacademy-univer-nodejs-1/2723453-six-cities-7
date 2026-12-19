import * as Mongoose from 'mongoose';
import { inject, injectable } from 'inversify';
import { setTimeout } from 'node:timers/promises';
import { DatabaseClient } from './database-client.interface.js';
import { Component } from '../../types/index.js';
import { Logger } from '../logger/index.js';

const Retry = {
  Count: 5,
  Timeout: 1000,
} as const;

@injectable()
export class MongoDatabaseClient implements DatabaseClient {
  private mongoose!: typeof Mongoose;
  private connected = false;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger
  ) {}

  public isConnected(): boolean {
    return this.connected;
  }

  public async connect(uri: string): Promise<void> {
    if (this.isConnected()) {
      throw new Error('MongoDB client already connected');
    }

    let attempt = 0;
    while (attempt < Retry.Count) {
      try {
        this.mongoose = await Mongoose.connect(uri);
        this.connected = true;
        this.logger.info('Database connection established.');
        return;
      } catch (error) {
        attempt++;
        this.logger.error(`Failed to connect to the database. Attempt ${attempt}`, error as Error);
        await setTimeout(Retry.Timeout);
      }
    }

    throw new Error(`Unable to establish database connection after ${Retry.Count} attempts`);
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected()) {
      throw new Error('Not connected to the database');
    }

    await this.mongoose.disconnect();
    this.connected = false;
    this.logger.info('Database connection closed.');
  }
}
