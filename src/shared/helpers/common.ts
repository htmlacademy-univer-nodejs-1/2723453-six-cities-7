import { ClassConstructor, plainToInstance } from 'class-transformer';

export function generateRandomValue(min:number, max: number, digitsAfterPoint = 0) {
  return +((Math.random() * (max - min)) + min).toFixed(digitsAfterPoint);
}

export function getRandomItems<T>(items: T[], count?: number): T[] {
  const targetCount = count ?? generateRandomValue(1, items.length);
  const maxPosition = items.length - targetCount;
  const startPosition = generateRandomValue(0, maxPosition);
  return items.slice(startPosition, startPosition + targetCount);
}

export function getRandomItem<T>(items: T[]):T {
  return items[generateRandomValue(0, items.length - 1)];
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '';
}

export function fillDTO<T, V>(someDto: ClassConstructor<T>, plainObject: V) {
  return plainToInstance(someDto, plainObject, { excludeExtraneousValues: true });
}

export function createErrorObject(message: string) {
  return {
    error: message,
  };
}

export function getFullServerPath(host: string, port: number): string {
  return `http://${host}:${port}`;
}
