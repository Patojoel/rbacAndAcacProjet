import { BaseEntity } from '../../../../shared/domain/base-entity';
import { RoleNameVO } from '../value-objects/role-name.vo';

export class Role extends BaseEntity {
  constructor(
    public readonly id: string,
    private name: RoleNameVO,
    private description: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {
    super();
  }

  public getName(): RoleNameVO {
    return this.name;
  }

  public getDescription(): string {
    return this.description;
  }

  public updateDescription(description: string): void {
    this.description = description;
  }

  public updateName(name: RoleNameVO): void {
    this.name = name;
  }
}
