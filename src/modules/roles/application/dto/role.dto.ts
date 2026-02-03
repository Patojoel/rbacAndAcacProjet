import { IsString, IsNotEmpty, MinLength, IsArray, ValidateNested, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ModuleCode } from '../../../permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../../permissions/domain/enums/permission-action.enum';

export class RoleModuleDto {
  @ApiProperty({ enum: ModuleCode })
  @IsEnum(ModuleCode)
  moduleCode: ModuleCode;

  @ApiProperty({ enum: PermissionAction })
  @IsEnum(PermissionAction)
  action: PermissionAction;
}

export class CreateRoleDto {
  @ApiProperty({ example: 'MANAGER' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 'Manager level role', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ type: [RoleModuleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleModuleDto)
  modules: RoleModuleDto[];
}

export class UpdateRoleDto {
  @ApiProperty({ example: 'MANAGER', required: false })
  @IsString()
  @IsOptional()
  @MinLength(3)
  name?: string;

  @ApiProperty({ example: 'Updated manager role', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ type: [RoleModuleDto], required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RoleModuleDto)
  modules?: RoleModuleDto[];
}

export class RoleResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ type: [RoleModuleDto] })
  modules: RoleModuleDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
