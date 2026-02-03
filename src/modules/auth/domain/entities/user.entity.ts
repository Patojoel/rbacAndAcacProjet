import { BaseEntity } from '../../../../shared/domain/base-entity';
import { EmailVO } from '../value-objects/email.vo';
import { PasswordVO } from '../value-objects/password.vo';
import { UserRole } from '../../../permissions/domain/enums/user-role.enum';

export class User extends BaseEntity {
  constructor(
    public readonly id: string,
    private email: EmailVO,
    private password: PasswordVO,
    private role: UserRole = UserRole.USER,
    private activeModules: string[] = [],
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {
    super();
  }

  public getEmail(): EmailVO {
    return this.email;
  }

  public getPassword(): PasswordVO {
    return this.password;
  }

  public getRole(): UserRole {
    return this.role;
  }

  public getActiveModules(): string[] {
    return this.activeModules;
  }

  public changePassword(newPassword: PasswordVO): void {
    this.password = newPassword;
  }

  public setRole(role: UserRole): void {
    this.role = role;
  }

  public hasRole(role: UserRole): boolean {
    return this.role === role;
  }

  public hasModule(moduleCode: string): boolean {
    return this.activeModules.includes(moduleCode) || this.role === UserRole.SUPER_ADMIN;
  }
}
