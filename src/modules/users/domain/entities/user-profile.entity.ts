import { BaseEntity } from '../../../../shared/domain/base-entity';

export class UserProfile extends BaseEntity {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public firstName: string,
    public lastName: string,
    public phone?: string,
    public avatar?: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {
    super();
  }

  public updateProfile(data: { firstName?: string; lastName?: string; phone?: string; avatar?: string }): void {
    if (data.firstName) this.firstName = data.firstName;
    if (data.lastName) this.lastName = data.lastName;
    if (data.phone) this.phone = data.phone;
    if (data.avatar) this.avatar = data.avatar;
  }
}
