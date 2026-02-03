import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { UserORM } from './user.orm.entity';

@Entity('refresh_tokens')
export class RefreshTokenORM {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ unique: true })
  token: string;

  @Column()
  userId: string;

  @ManyToOne(() => UserORM, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: UserORM;

  @Column()
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
