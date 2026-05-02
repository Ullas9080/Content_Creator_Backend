import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { InboxMessage } from '../schemas/inbox-message.schema';
import { CreateInboxMessageInput } from '../graphql/inputs';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(InboxMessage)
    private inboxModel: Repository<InboxMessage>,
  ) {}

  // ─────────────────────────────────────────────
  // GET ALL MESSAGES
  // ─────────────────────────────────────────────
  async findAllMessages(): Promise<InboxMessage[]> {
    return this.inboxModel.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // ─────────────────────────────────────────────
  // CREATE MESSAGE
  // ─────────────────────────────────────────────
  async createMessage(
    input: CreateInboxMessageInput,
  ): Promise<InboxMessage> {
    const message = this.inboxModel.create(input);

    return await this.inboxModel.save(message);
  }

  // ─────────────────────────────────────────────
  // MARK MESSAGE AS READ
  // ─────────────────────────────────────────────
  async markRead(id: string): Promise<InboxMessage | null> {
    await this.inboxModel.update(id, {
      read: true,
    });

    return this.inboxModel.findOneBy({
      _id: id,
    });
  }

  // ─────────────────────────────────────────────
  // SEED DATABASE
  // ─────────────────────────────────────────────
  async seed(): Promise<void> {
    const count = await this.inboxModel.count();

    if (count > 0) return;

    await this.inboxModel.save([
      {
        from: 'Sarah K.',
        avatar: 'https://i.pravatar.cc/40?img=1',
        platform: 'youtube',
        type: 'comment',
        message:
          'This video literally changed my life. Can you make more on this topic?',
        read: false,
        tag: 'top_fan',
      },

      {
        from: 'TechNova PR',
        avatar: 'https://i.pravatar.cc/40?img=5',
        platform: 'email',
        type: 'brand_dm',
        message:
          "Hi! We'd love to discuss a partnership opportunity for Q3.",
        read: false,
        tag: 'brand',
      },

      {
        from: 'Marcus J.',
        avatar: 'https://i.pravatar.cc/40?img=3',
        platform: 'instagram',
        type: 'dm',
        message:
          'Your latest reel hit different bro! Followed instantly 🔥',
        read: false,
      },

      {
        from: 'Priya M.',
        avatar: 'https://i.pravatar.cc/40?img=9',
        platform: 'youtube',
        type: 'comment',
        message:
          'Question: what camera do you use? The quality is insane.',
        read: true,
      },

      {
        from: 'NikeStyle Collab',
        avatar: 'https://i.pravatar.cc/40?img=7',
        platform: 'email',
        type: 'brand_dm',
        message:
          'Following up on our previous conversation about the summer campaign...',
        read: true,
        tag: 'brand',
      },
    ]);

    console.log('✅ Seeded inbox messages');
  }
}