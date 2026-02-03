import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAdapter {
  constructor(private readonly jwtService: JwtService) {}

  sign(payload: any, options?: any): string {
    return this.jwtService.sign(payload, options);
  }

  verify(token: string, options?: any): any {
    return this.jwtService.verify(token, options);
  }

  decode(token: string): any {
    return this.jwtService.decode(token);
  }
}
