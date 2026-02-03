import { DomainException } from '../../../../shared/infrastructure/exceptions/domain.exception';

export class PasswordVO {
  private readonly value: string;
  private readonly isHashed: boolean;

  private constructor(value: string, isHashed: boolean) {
    this.value = value;
    this.isHashed = isHashed;
  }

  public static create(password: string): PasswordVO {
    if (!password || password.length < 8) {
      throw new DomainException('Password must be at least 8 characters long');
    }
    // Simple strength check: must contain at least one number and one letter
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      throw new DomainException('Password must contain at least one letter and one number');
    }
    return new PasswordVO(password, false);
  }

  public static createFromHash(hash: string): PasswordVO {
    return new PasswordVO(hash, true);
  }

  public getValue(): string {
    return this.value;
  }

  public isAlreadyHashed(): boolean {
    return this.isHashed;
  }
}
