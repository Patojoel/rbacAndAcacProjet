import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ModuleCode } from '../../domain/enums/module-code.enum';
import { PermissionAction } from '../../domain/enums/permission-action.enum';

export class CheckPermissionDto {
  @ApiProperty({ enum: ModuleCode })
  @IsEnum(ModuleCode)
  @IsNotEmpty()
  module: ModuleCode;

  @ApiProperty({ enum: PermissionAction })
  @IsEnum(PermissionAction)
  @IsNotEmpty()
  action: PermissionAction;
}
