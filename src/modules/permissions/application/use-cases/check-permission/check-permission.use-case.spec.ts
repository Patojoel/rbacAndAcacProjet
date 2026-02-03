import { Test, TestingModule } from '@nestjs/testing';
import { CheckPermissionUseCase } from './check-permission.use-case';
import { PermissionCheckerService } from '../../../domain/services/permission-checker.service';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { ModuleCode } from '../../../domain/enums/module-code.enum';
import { PermissionAction } from '../../../domain/enums/permission-action.enum';

describe('CheckPermissionUseCase', () => {
  let useCase: CheckPermissionUseCase;
  let permissionChecker: PermissionCheckerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckPermissionUseCase,
        {
          provide: PermissionCheckerService,
          useValue: {
            checkPermission: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<CheckPermissionUseCase>(CheckPermissionUseCase);
    permissionChecker = module.get<PermissionCheckerService>(
      PermissionCheckerService,
    );
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should call PermissionCheckerService', () => {
    const userRoles = [UserRole.USER];
    const dto = {
      module: ModuleCode.USERS,
      action: PermissionAction.READ,
    };

    useCase.execute(userRoles, dto);

    expect(permissionChecker.checkPermission).toHaveBeenCalledWith(
      userRoles,
      dto.module,
      dto.action,
    );
  });
});
