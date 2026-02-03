export interface IRepository<T> {
  save(entity: T): Promise<T>;
  findOne(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  delete(id: string): Promise<void>;
}
