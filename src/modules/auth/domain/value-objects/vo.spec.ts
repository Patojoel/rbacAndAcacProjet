import { EmailVO } from './email.vo';
import { PasswordVO } from './password.vo';
import { DomainException } from '../../../../shared/infrastructure/exceptions/domain.exception';

describe('Auth Domain Value Objects', () => {
  describe('EmailVO', () => {
    it('should create a valid email', () => {
      const email = 'test@example.com';
      const vo = EmailVO.create(email);
      expect(vo.getValue()).toBe(email);
    });

    it('should throw DomainException for invalid email', () => {
      expect(() => EmailVO.create('invalid-email')).toThrow(DomainException);
      expect(() => EmailVO.create('')).toThrow(DomainException);
    });

    it('should normalize email to lowercase and trim', () => {
      const vo = EmailVO.create(' TEST@Example.Com  ');
      expect(vo.getValue()).toBe('test@example.com');
    });
  });

  describe('PasswordVO', () => {
    it('should create a valid password', () => {
      const pass = 'Password123';
      const vo = PasswordVO.create(pass);
      expect(vo.getValue()).toBe(pass);
      expect(vo.isAlreadyHashed()).toBe(false);
    });

    it('should throw DomainException for short password', () => {
      expect(() => PasswordVO.create('short')).toThrow(DomainException);
    });

    it('should throw DomainException for password without numbers', () => {
      expect(() => PasswordVO.create('PasswordOnly')).toThrow(DomainException);
    });

    it('should create from hash', () => {
      const hash = '$2b$10$abcdef';
      const vo = PasswordVO.createFromHash(hash);
      expect(vo.getValue()).toBe(hash);
      expect(vo.isAlreadyHashed()).toBe(true);
    });
  });
});
