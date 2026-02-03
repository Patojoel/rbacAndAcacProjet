import { DomainException } from './domain.exception';

export class ValidationException extends DomainException {
  public readonly errors: any[];

  constructor(message: string, errors: any[] = []) {
    super(message);
    this.name = 'ValidationException';
    this.errors = errors;
  }
}
