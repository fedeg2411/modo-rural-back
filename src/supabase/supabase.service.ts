import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly logger = new Logger(SupabaseService.name);
  private client: SupabaseClient;

  constructor() {
    const url = process.env.SUPABASE_URL;
    // preferred name in .env: SUPABASE_SERVICE_ROLE_KEY
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SERVICE_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (!url) {
      this.logger.error('SUPABASE_URL is not set in environment');
      throw new Error('SUPABASE_URL is required');
    }

    if (!key) {
      this.logger.error(
        'No Supabase key found. Set SUPABASE_SERVICE_ROLE_KEY (preferred) or SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY',
      );
      throw new Error(
        'supabaseKey is required. Set SUPABASE_SERVICE_ROLE_KEY (preferred) or SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY',
      );
    }

    this.client = createClient(url, key);
    this.logger.log('Supabase client initialized');
  }

  getClient() {
    return this.client;
  }

  from(bucket: string) {
    return this.client.storage.from(bucket);
  }
}
