import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { RoleORM } from './role.orm.entity';
import { ModuleCode } from '../../../../../permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../../../../permissions/domain/enums/permission-action.enum';

@Entity('role_modules')
export class RoleModuleORM {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid')
  roleId: string;

  @Column({ type: 'enum', enum: ModuleCode })
  moduleCode: ModuleCode;

  @Column({ type: 'enum', enum: PermissionAction })
  action: PermissionAction;

  @ManyToOne(() => RoleORM, (role) => role.modules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role: RoleORM;

  @CreateDateColumn()
  createdAt: Date;
}
