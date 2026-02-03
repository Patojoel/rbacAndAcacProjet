import { DomainException } from '../../../../shared/infrastructure/exceptions/domain.exception';

export class RoleNameVO {
  constructor(private readonly value: string) {
    if (!value || value.length < 3) {
      throw new DomainException('Role name must be at least 3 characters long');
    }
  }

  public getValue(): string {
    return this.value.toUpperCase();
  }

  public equals(other: RoleNameVO): boolean {
    return this.getValue() === other.getValue();
  }
}
