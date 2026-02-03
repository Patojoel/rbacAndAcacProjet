import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'Patohjoel',
  database: process.env.DATABASE_NAME || 'rbac_db',
  entities: [join(__dirname, '**/*.orm.entity{.ts,.js}')],
  migrations: [join(__dirname, 'shared/infrastructure/persistence/typeorm/migrations/*{.ts,.js}')],
  synchronize: false,
  logging: true,
});
