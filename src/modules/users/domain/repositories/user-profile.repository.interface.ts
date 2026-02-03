import { UserProfile } from '../entities/user-profile.entity';

export interface IUserProfileRepository {
  create(profile: UserProfile): Promise<UserProfile>;
  findByUserId(userId: string): Promise<UserProfile | null>;
  findById(id: string): Promise<UserProfile | null>;
  update(profile: UserProfile): Promise<UserProfile>;
  delete(id: string): Promise<void>;
  findAll(): Promise<UserProfile[]>;
}
