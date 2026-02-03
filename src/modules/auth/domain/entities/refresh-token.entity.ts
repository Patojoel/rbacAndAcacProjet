import { BaseEntity } from '../../../../shared/domain/base-entity';

export class RefreshToken extends BaseEntity {
  constructor(
    public readonly id: string,
    public readonly token: string,
    public readonly userId: string,
    public readonly expiresAt: Date,
    public readonly createdAt: Date = new Date(),
  ) {
    super();
  }

  public isExpired(): boolean {
    return new Date() > this.expiresAt;
  }
}
