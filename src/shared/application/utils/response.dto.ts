export class ResponseDto<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };

  constructor(success: boolean, message?: string, data?: T, meta?: any) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.meta = meta;
  }

  static success<T>(data: T, message?: string, meta?: any): ResponseDto<T> {
    return new ResponseDto(true, message, data, meta);
  }

  static error<T>(message: string): ResponseDto<T> {
    return new ResponseDto(false, message);
  }
}
