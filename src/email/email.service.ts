import { Injectable, BadRequestException, OnModuleInit } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';

interface SmtpConfig {
  target: string;
  from: string;
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

interface SendEmailDto {
  target: 'notificaciones' | 'ventas' | 'usuarios';
  to: string | string[];
  subject: string;
  html: string;
  cc?: string[];
  bcc?: string[];
}

@Injectable()
export class EmailService implements OnModuleInit {
  private smtpConfigs: Map<string, SmtpConfig> = new Map();
  private transports: Map<string, nodemailer.Transporter> = new Map();
  private configPath = path.join(process.cwd(), 'smtp-config.json');

  onModuleInit() {
    this.loadConfigurations();
  }

  private loadConfigurations() {
    try {
      if (!fs.existsSync(this.configPath)) {
        console.warn(`SMTP config file not found at ${this.configPath}`);
        return;
      }

      const configContent = fs.readFileSync(this.configPath, 'utf-8');
      const configData = JSON.parse(configContent);

      if (!configData.smtpConfigs || !Array.isArray(configData.smtpConfigs)) {
        throw new Error(
          'Invalid SMTP config format. Expected "smtpConfigs" array.',
        );
      }

      configData.smtpConfigs.forEach((config: SmtpConfig) => {
        if (
          !config.target ||
          !config.from ||
          !config.host ||
          !config.auth?.user ||
          !config.auth?.pass
        ) {
          throw new Error(
            `Invalid SMTP config for target "${config.target}". Required: target, from, host, auth.user, auth.pass`,
          );
        }

        this.smtpConfigs.set(config.target, config);
        this.transports.set(config.target, this.createTransport(config));
      });

      console.log(`✓ Loaded ${this.smtpConfigs.size} SMTP configurations`);
    } catch (error) {
      console.error('Error loading SMTP configurations:', error.message);
    }
  }

  private createTransport(config: SmtpConfig): nodemailer.Transporter {
    return nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.auth.user,
        pass: config.auth.pass,
      },
    });
  }

  async sendEmail(dto: SendEmailDto) {
    const config = this.smtpConfigs.get(dto.target);
    if (!config) {
      throw new BadRequestException(
        `Target "${dto.target}" not configured. Available targets: ${Array.from(this.smtpConfigs.keys()).join(', ')}`,
      );
    }

    const transport = this.transports.get(dto.target);
    if (!transport) {
      throw new BadRequestException(
        `Transport for target "${dto.target}" not initialized`,
      );
    }

    try {
      const info = await transport.sendMail({
        from: config.from,
        to: dto.to,
        subject: dto.subject,
        html: dto.html,
        cc: dto.cc,
        bcc: dto.bcc,
      });

      return {
        success: true,
        messageId: info.messageId,
        target: dto.target,
        to: dto.to,
      };
    } catch (error) {
      throw new BadRequestException(
        `Failed to send email via ${dto.target}: ${error.message}`,
      );
    }
  }

  async verifyConnection(target: string) {
    const transport = this.transports.get(target);
    if (!transport) {
      throw new BadRequestException(`Target "${target}" not found`);
    }

    try {
      await transport.verify();
      return {
        success: true,
        target,
        message: `Connection to ${target} SMTP verified`,
      };
    } catch (error) {
      throw new BadRequestException(
        `Failed to verify ${target} connection: ${error.message}`,
      );
    }
  }

  async verifyAllConnections() {
    const results: Record<string, boolean> = {};

    for (const [target, transport] of this.transports.entries()) {
      try {
        await transport.verify();
        results[target] = true;
      } catch (error) {
        console.error(`SMTP ${target} verification failed:`, error.message);
        results[target] = false;
      }
    }

    return results;
  }

  getAvailableTargets() {
    return Array.from(this.smtpConfigs.keys());
  }

  reloadConfigurations() {
    this.smtpConfigs.clear();
    this.transports.clear();
    this.loadConfigurations();
    return {
      message: 'SMTP configurations reloaded',
      targets: this.getAvailableTargets(),
    };
  }
}
