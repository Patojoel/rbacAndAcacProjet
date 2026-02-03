import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { EmailVO } from '../value-objects/email.vo';
import { PasswordVO } from '../value-objects/password.vo';
import { UserRole } from '../../../permissions/domain/enums/user-role.enum';
import { DomainException } from '../../../../shared/infrastructure/exceptions/domain.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthDomainService {
  public validateUser(email: string, pass: string): { emailVo: EmailVO; passVo: PasswordVO } {
    try {
      const emailVo = EmailVO.create(email);
      const passVo = PasswordVO.create(pass);
      return { emailVo, passVo };
    } catch (error) {
      throw new DomainException(error.message);
    }
  }

  public createUser(emailVo: EmailVO, hashedPasswordVo: PasswordVO, role: UserRole = UserRole.USER): User {
    return new User(
      uuidv4(),
      emailVo,
      hashedPasswordVo,
      role,
      [],
      new Date(),
      new Date()
    );
  }
}
