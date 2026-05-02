import { Injectable, NotFoundException } from '@nestjs/common';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';
import { ContentIdea } from '../schemas/content-idea.schema';
import { CreateContentIdeaInput, GenerateScriptInput } from '../graphql/inputs';

@Injectable()
export class AiIdeasService {
  private genAI: GoogleGenerativeAI;

  constructor(
    @InjectRepository(ContentIdea) private contentIdeaModel: Repository<ContentIdea>,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.genAI = new GoogleGenerativeAI(apiKey as string);
  }

  async findAll(): Promise<ContentIdea[]> {
    return this.contentIdeaModel.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<ContentIdea> {
    const idea = await this.contentIdeaModel.findOneBy({ _id: id });
    if (!idea) throw new NotFoundException(`Idea ${id} not found`);
    return idea;
  }

  async create(input: CreateContentIdeaInput): Promise<ContentIdea> {
    return this.contentIdeaModel.create({
      ...input,
      platforms: input.platforms ?? [],
      tags: input.tags ?? [],
      trendMatch: input.trendMatch ?? 0,
      engagementScore: input.engagementScore ?? 0,
    });
  }

  async generateScript(input: GenerateScriptInput): Promise<{ ideaId: string; title: string; script: string }> {
    const idea = await this.findOne(input.ideaId);

    const prompt = `
You are a professional YouTube scriptwriter for the channel "Fanovix".

Content Idea Title: "${idea.title}"
Content Type: ${idea.contentType || 'General'}
Target Audience: ${idea.audienceType || 'General Audience'}
Platforms: ${(idea.platforms || []).join(', ')}
Relevant Hashtags: ${(idea.tags || []).join(', ')}
${input.extraContext ? `Extra Context: ${input.extraContext}` : ''}

Write a complete, engaging YouTube video script including:
1. HOOK (first 30 seconds — grab attention immediately)
2. INTRO (introduce yourself and the topic)
3. MAIN CONTENT (3-5 clear sections with key talking points)
4. CTA (call to action — subscribe, like, comment)
5. OUTRO (sign off)

Keep tone conversational, energetic and authentic. Use [B-ROLL], [CUT TO], [ON SCREEN TEXT] markers where relevant.
    `.trim();

    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const script = result.response.text();

    // Save the generated script back to the DB
    idea.generatedScript = script;
    await this.contentIdeaModel.save(idea);

    return {
      ideaId: idea._id.toString(),
      title: idea.title,
      script,
    };
  }

  async seedDefaultIdeas(): Promise<void> {
    const count = await this.contentIdeaModel.count();
    if (count > 0) return;

    const defaults = [
      {
        title: '"A Day in the Life: Managing Brands at 22"',
        reason: 'Based on a 40% spike in watch time on your last vlog',
        platforms: ['YouTube', 'Instagram Reels', 'X Thread'],
        predictedReach: '250k+',
        format: 'Long-form + Shorts',
        trendMatch: 94,
        bestTime: '7:00 PM',
        audienceType: 'Gen-Z (65%)',
        contentType: 'Vlog',
        engagementScore: 91,
        tags: ['#DayInMyLife', '#CreatorLife', '#BehindTheScenes'],
      },
      {
        title: '"5 Tools I Use to Scale My Creator Business"',
        reason: 'Tool tutorials are trending +38% in your niche',
        platforms: ['YouTube', 'Instagram Carousel'],
        predictedReach: '180k+',
        format: 'Tutorial + Carousel',
        trendMatch: 87,
        bestTime: '8:30 AM',
        audienceType: 'Millennial (42%)',
        contentType: 'Tutorial',
        engagementScore: 84,
        tags: ['#CreatorTools', '#ContentCreator', '#BusinessTips'],
      },
      {
        title: '"Reacting to My First YouTube Video (1M Special)"',
        reason: 'Milestone content gets 3x average shares',
        platforms: ['YouTube', 'X'],
        predictedReach: '400k+',
        format: 'Reaction + Community',
        trendMatch: 97,
        bestTime: '6:00 PM',
        audienceType: 'All segments',
        contentType: 'Milestone',
        engagementScore: 98,
        tags: ['#1MilSubs', '#Milestone', '#ThankYou'],
      },
    ];

    await this.contentIdeaModel.save(defaults);
    console.log('✅ Seeded default content ideas');
  }
}
