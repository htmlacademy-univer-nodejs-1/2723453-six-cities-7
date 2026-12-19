import { once } from 'node:events';
import { WriteStream, createWriteStream } from 'node:fs';
import { FileWriter } from './file-writer.interface.js';

const StreamEvent = {
  Error: 'error',
  Drain: 'drain',
  Finish: 'finish',
} as const;

export class TSVFileWriter implements FileWriter {
  private stream: WriteStream;
  private streamError: Error | null = null;

  constructor(filename: string) {
    this.stream = createWriteStream(filename, {
      flags: 'w',
      encoding: 'utf-8',
      autoClose: true,
    });

    this.stream.on(StreamEvent.Error, (error: Error) => {
      this.streamError = error;
    });
  }

  public async write(row: string): Promise<void> {
    if (this.streamError) {
      throw this.streamError;
    }

    const writeSuccess = this.stream.write(`${row}\n`);
    if (!writeSuccess) {
      await once(this.stream, StreamEvent.Drain);
    }
  }

  public async close(): Promise<void> {
    if (this.streamError) {
      throw this.streamError;
    }

    const finishPromise = once(this.stream, StreamEvent.Finish);
    this.stream.end();
    await finishPromise;
  }
}
