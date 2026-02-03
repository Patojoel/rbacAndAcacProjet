import { Injectable } from '@nestjs/common';
import { UserProfile } from '../entities/user-profile.entity';

@Injectable()
export class UserDomainService {
  // Logic related to user domain can be added here
  // For example, calculating profile completion percentage or validating phone numbers
  
  public isProfileComplete(profile: UserProfile): boolean {
    return !!(profile.firstName && profile.lastName);
  }
}
