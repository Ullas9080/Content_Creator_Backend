import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AssemblyAI } from 'assemblyai';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execFileSync } from 'child_process';

@Injectable()
export class TranscriptionService {
  private client: AssemblyAI;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get<string>('AssemblyAI_API');
    if (!apiKey) throw new Error('AssemblyAI_API key is missing from environment');
    this.client = new AssemblyAI({ apiKey });
  }

  // ─────────────────────────────────────────────
  // TRANSCRIBE FROM A REMOTE URL (e.g. direct CDN)
  // ─────────────────────────────────────────────
  async transcribeFromUrl(audioUrl: string) {
    if (!audioUrl || !audioUrl.startsWith('http')) {
      throw new BadRequestException('A valid HTTP(S) URL is required');
    }

    try {
      const transcript = await this.client.transcripts.transcribe({
        audio_url: audioUrl,
      });

      if (transcript.status === 'error') {
        throw new InternalServerErrorException(transcript.error || 'Transcription failed');
      }

      return this.formatResult(transcript);
    } catch (err: any) {
      throw new InternalServerErrorException(err?.message || 'Transcription failed');
    }
  }

  // ─────────────────────────────────────────────
  // TRANSCRIBE FROM INSTAGRAM REEL URL
  // Downloads audio via yt-dlp, then sends to AssemblyAI
  // ─────────────────────────────────────────────
  async transcribeFromInstagramUrl(reelUrl: string) {
    if (!reelUrl || !reelUrl.includes('instagram.com')) {
      throw new BadRequestException('A valid Instagram URL is required');
    }

    const tmpDir = os.tmpdir();
    const tmpFile = path.join(tmpDir, `reel_${Date.now()}.mp4`);

    try {
      // Try yt-dlp first, fall back to youtube-dl
      const ytdlpBin = this.findYtDlp();
      if (!ytdlpBin) {
        throw new BadRequestException(
          'yt-dlp is not installed on the server. Please install it: pip install yt-dlp',
        );
      }

      execFileSync(ytdlpBin, [
        '--no-playlist',
        '-f', 'bestaudio/best',
        '-o', tmpFile,
        '--no-warnings',
        reelUrl,
      ], { timeout: 60_000 });

      const transcript = await this.client.transcripts.transcribe({
        audio: tmpFile,
      });

      if (transcript.status === 'error') {
        throw new InternalServerErrorException(transcript.error || 'Transcription failed');
      }

      return this.formatResult(transcript);
    } catch (err: any) {
      if (err instanceof BadRequestException || err instanceof InternalServerErrorException) throw err;
      throw new InternalServerErrorException(err?.message || 'Failed to download or transcribe reel');
    } finally {
      try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile); } catch {}
    }
  }

  // ─────────────────────────────────────────────
  // TRANSCRIBE FROM UPLOADED FILE
  // ─────────────────────────────────────────────
  async transcribeFromFile(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');

    const tmpDir = os.tmpdir();
    const tmpFile = path.join(tmpDir, `upload_${Date.now()}_${file.originalname}`);

    try {
      fs.writeFileSync(tmpFile, file.buffer);

      const transcript = await this.client.transcripts.transcribe({
        audio: tmpFile,
      });

      if (transcript.status === 'error') {
        throw new InternalServerErrorException(transcript.error || 'Transcription failed');
      }

      return this.formatResult(transcript);
    } catch (err: any) {
      if (err instanceof BadRequestException || err instanceof InternalServerErrorException) throw err;
      throw new InternalServerErrorException(err?.message || 'Transcription failed');
    } finally {
      try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile); } catch {}
    }
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────
  private findYtDlp(): string | null {
    const candidates = ['yt-dlp', 'yt-dlp.exe', 'youtube-dl'];
    for (const bin of candidates) {
      try {
        execFileSync(bin, ['--version'], { timeout: 5000 });
        return bin;
      } catch {}
    }
    return null;
  }

  private formatResult(transcript: any) {
    const words = transcript.words ?? [];
    const duration = words.length > 0 ? words[words.length - 1].end / 1000 : null;

    return {
      id: transcript.id,
      status: transcript.status,
      text: transcript.text ?? '',
      language: transcript.language_code ?? 'unknown',
      confidence: transcript.confidence ?? null,
      duration_seconds: duration,
      words: words.map((w: any) => ({
        text: w.text,
        start: w.start,
        end: w.end,
        confidence: w.confidence,
      })),
      created_at: new Date().toISOString(),
    };
  }
}
