import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class StorageService {
  private supabase: SupabaseClient;
  private bucketName = 'ads-slots';

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );
  }

  /**
   * Upload image buffer to Supabase Storage
   * Returns { imageUrl, imagePath }
   */
  async uploadAdImage(
    file: any,
    adId: string,
  ): Promise<{ imageUrl: string; imagePath: string }> {
    if (!file) {
      throw new Error('No file provided');
    }

    // Generate unique filename: timestamp-adId-originalname
    const timestamp = Date.now();
    const filename = `${adId}/${timestamp}-${file.originalname}`;

    // Upload to Supabase Storage
    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .upload(filename, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: publicData } = this.supabase.storage
      .from(this.bucketName)
      .getPublicUrl(filename);

    const imageUrl = publicData?.publicUrl || '';

    return {
      imageUrl,
      imagePath: filename, // Store this to delete later
    };
  }

  /**
   * Delete image from Supabase Storage
   */
  async deleteAdImage(imagePath: string): Promise<void> {
    if (!imagePath) {
      return;
    }

    const { error } = await this.supabase.storage
      .from(this.bucketName)
      .remove([imagePath]);

    if (error) {
      console.error(`Failed to delete image: ${error.message}`);
      // Don't throw - continue deletion of record
    }
  }

  /**
   * Delete multiple images from Supabase Storage
   */
  async deleteAdImages(imagePaths: string[]): Promise<void> {
    if (!imagePaths || imagePaths.length === 0) {
      return;
    }

    const validPaths = imagePaths.filter((p) => p && typeof p === 'string');
    if (validPaths.length === 0) {
      return;
    }

    const { error } = await this.supabase.storage
      .from(this.bucketName)
      .remove(validPaths);

    if (error) {
      console.error(`Failed to delete images: ${error.message}`);
      // Don't throw - continue deletion of record
    }
  }
}
