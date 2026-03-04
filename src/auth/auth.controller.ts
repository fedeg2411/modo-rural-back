import {
  Body,
  Controller,
  HttpCode,
  Post,
  ConflictException,
  BadRequestException,
  ValidationPipe,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupabaseService } from '../supabase/supabase.service';
import { RegisterDto } from './dto/register.dto';
import { User } from '../entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly supabase: SupabaseService,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {}

  // Public registration endpoint using Supabase Auth Admin (service role)
  @Post('register')
  @HttpCode(201)
  async register(
    @Body(new ValidationPipe({ transform: true, forbidNonWhitelisted: false }))
    dto: RegisterDto,
  ) {
    const client = this.supabase.getClient();
    // Normalize boolean for sendEmail (accepts 'true' as string too)
    const sendEmail =
      (dto as any).sendEmail === true || (dto as any).sendEmail === 'true';

    const userMetadata = {
      name: dto.name,
      last_name: dto.lastName,
      location: dto.location,
      phone: dto.phone,
    } as Record<string, any>;

    // Create auth user (two modes):
    // - sendEmail=true: send Supabase invite email (user sets password via link)
    // - sendEmail=false (default): immediate confirmation (no email) with provided password
    let authUserId: string | undefined;
    let createdMeta: any = {};
    try {
      if (sendEmail) {
        const { data, error } = await client.auth.admin.inviteUserByEmail(
          dto.email,
          {
            data: userMetadata,
            redirectTo: dto.emailRedirectTo,
          },
        );
        if (error) throw error;
        authUserId = data.user?.id as string;
        createdMeta = data.user?.user_metadata ?? {};
      } else {
        const { data, error } = await client.auth.admin.createUser({
          email: dto.email,
          password: dto.password,
          email_confirm: true,
          user_metadata: userMetadata,
        });
        if (error) throw error;
        authUserId = data.user?.id as string;
        createdMeta = data.user?.user_metadata ?? {};
      }
    } catch (e: any) {
      const msg = String(e?.message || e || 'Supabase error');
      const lower = msg.toLowerCase();
      if (
        lower.includes('already been registered') ||
        lower.includes('already registered')
      ) {
        // If user already exists in Supabase Auth, optionally generate a magic link so the user can log in
        let emailActionLink: string | undefined;
        try {
          const { data: linkData } = await client.auth.admin.generateLink({
            type: 'magiclink',
            email: dto.email,
            options: { redirectTo: dto.emailRedirectTo },
          } as any);
          emailActionLink =
            (linkData as any)?.properties?.action_link ??
            (linkData as any)?.action_link;
        } catch (_) {}
        throw new ConflictException({
          message:
            'El email ya está registrado. Intenta iniciar sesión o usa el enlace de recuperación de contraseña.',
          emailActionLink,
        });
      }
      throw new BadRequestException(msg);
    }

    if (!authUserId) {
      throw new Error('Failed to create Supabase auth user');
    }
    // Upsert/merge into public.users
    let user = await this.usersRepo.findOne({ where: { authUserId } });
    const norm = (v: any) => {
      if (v === null || v === undefined) return undefined;
      if (typeof v === 'string') {
        const t = v.trim();
        return t === '' ? undefined : t;
      }
      return v;
    };
    if (!user) {
      const payload: Partial<User> = {
        authUserId,
        email: dto.email,
        name: norm(dto.name) ?? createdMeta?.name ?? null,
        lastName: norm(dto.lastName) ?? createdMeta?.last_name ?? null,
        location: norm(dto.location) ?? createdMeta?.location ?? null,
        phone: norm(dto.phone) ?? createdMeta?.phone ?? null,
        role: 'usuario',
      };
      user = await this.usersRepo.save(payload as any);
    } else {
      // Merge updates if provided (do not overwrite with empty values)
      const updates: Partial<User> = {};
      const nextName = norm(dto.name) ?? user.name ?? createdMeta?.name ?? null;
      const nextLastName =
        norm(dto.lastName) ?? user.lastName ?? createdMeta?.last_name ?? null;
      const nextLocation =
        norm(dto.location) ?? user.location ?? createdMeta?.location ?? null;
      const nextPhone =
        norm(dto.phone) ?? user.phone ?? createdMeta?.phone ?? null;
      if (nextName !== user.name) updates.name = nextName as any;
      if (nextLastName !== user.lastName)
        updates.lastName = nextLastName as any;
      if (nextLocation !== user.location)
        updates.location = nextLocation as any;
      if (nextPhone !== user.phone) updates.phone = nextPhone as any;
      if (Object.keys(updates).length > 0) {
        user = await this.usersRepo.save({ ...user, ...updates } as any);
      }
    }

    // Optional: if email invite mode, also provide a fallback action link for client-side CTA
    let emailActionLink: string | undefined;
    if (sendEmail) {
      try {
        const { data: linkData } = await client.auth.admin.generateLink({
          type: 'signup',
          email: dto.email,
          options: { redirectTo: dto.emailRedirectTo, data: userMetadata },
        } as any);
        emailActionLink =
          (linkData as any)?.properties?.action_link ??
          (linkData as any)?.action_link;
      } catch (_) {
        // ignore; not critical
      }
    }

    // Do not return password. Return minimal profile + optional email info
    return {
      authUserId: user.authUserId,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      location: user.location,
      phone: user.phone,
      role: user.role,
      ...(sendEmail ? { emailInviteSent: true, emailActionLink } : {}),
    };
  }
}
