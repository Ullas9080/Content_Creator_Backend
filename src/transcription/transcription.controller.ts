import { AuthGuard } from '@nestjs/passport';
import { Controller, UseGuards,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TranscriptionService } from './transcription.service';
import { memoryStorage } from 'multer';

@Controller('transcription')
@UseGuards(AuthGuard('jwt'))
export class TranscriptionController {
  constructor(private readonly transcriptionService: TranscriptionService) {}

  // ─────────────────────────────────────────────
  // POST /transcription/instagram
  // Body: { url: "https://www.instagram.com/reel/..." }
  // ─────────────────────────────────────────────
  @Post('instagram')
  async transcribeInstagram(@Body() body: { url: string }) {
    if (!body?.url) throw new BadRequestException('url is required');
    return this.transcriptionService.transcribeFromInstagramUrl(body.url);
  }

  // ─────────────────────────────────────────────
  // POST /transcription/url
  // Body: { url: "https://cdn.example.com/video.mp4" }
  // For direct CDN audio/video links
  // ─────────────────────────────────────────────
  @Post('url')
  async transcribeUrl(@Body() body: { url: string }) {
    if (!body?.url) throw new BadRequestException('url is required');
    return this.transcriptionService.transcribeFromUrl(body.url);
  }

  // ─────────────────────────────────────────────
  // POST /transcription/upload
  // Multipart form-data with field "file"
  // ─────────────────────────────────────────────
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB
      fileFilter: (_req, file, cb) => {
        const allowed = /\.(mp4|mp3|wav|m4a|webm|ogg|mov|avi|mkv|flac|aac)$/i;
        if (allowed.test(file.originalname)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Unsupported file type. Use mp4, mp3, wav, m4a, webm, etc.'), false);
        }
      },
    }),
  )
  async transcribeUpload(@UploadedFile() file: Express.Multer.File) {
    return this.transcriptionService.transcribeFromFile(file);
  }
}


