import { Test, TestingModule } from '@nestjs/testing';
import { PermissionCheckerService } from './permission-checker.service';
import { UserRole } from '../enums/user-role.enum';
import { ModuleCode } from '../enums/module-code.enum';
import { PermissionAction } from '../enums/permission-action.enum';

describe('PermissionCheckerService', () => {
  let service: PermissionCheckerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PermissionCheckerService],
    }).compile();

    service = module.get<PermissionCheckerService>(PermissionCheckerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkPermission', () => {
    it('should return true for SUPER_ADMIN', () => {
      expect(
        service.checkPermission(
          [UserRole.SUPER_ADMIN],
          ModuleCode.USERS,
          PermissionAction.READ,
        ),
      ).toBe(true);
    });

    it('should return true for ADMIN', () => {
      expect(
        service.checkPermission(
          [UserRole.ADMIN],
          ModuleCode.USERS,
          PermissionAction.READ,
        ),
      ).toBe(true);
    });

    it('should return false for USER (default logic)', () => {
      expect(
        service.checkPermission(
          [UserRole.USER],
          ModuleCode.USERS,
          PermissionAction.READ,
        ),
      ).toBe(false);
    });
  });
});
