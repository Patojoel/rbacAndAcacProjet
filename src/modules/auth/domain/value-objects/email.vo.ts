import { DomainException } from '../../../../shared/infrastructure/exceptions/domain.exception';

export class EmailVO {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(email: string): EmailVO {
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || !this.validate(normalizedEmail)) {
      throw new DomainException('Invalid email format');
    }
    return new EmailVO(normalizedEmail);
  }

  public getValue(): string {
    return this.value;
  }

  private static validate(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  public equals(other: EmailVO): boolean {
    return this.value === other.getValue();
  }
}
