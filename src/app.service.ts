import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private readonly dataSource: DataSource) {}

  getHello(): string {
    return 'Hello World!';
  }

  async dbHealth() {
    try {
      const now = await this.dataSource.query('select now() as now');
      const tables = await this.dataSource.query(
        "select count(*)::int as count from information_schema.tables where table_schema = 'public'",
      );
      return {
        connected: true,
        now: now?.[0]?.now ?? null,
        publicTables: tables?.[0]?.count ?? 0,
      };
    } catch (error: any) {
      return { connected: false, error: error?.message ?? String(error) };
    }
  }
}
