import { defineApiPlugin } from '@worktime3/api/plugin';
import { SiteChatController } from './site-chat.controller';

// The website's chatbot (Apensum's own, not a module of the app): public endpoints for apensum.ch, no tables, nothing
// in the app's navigation (README.md).
export default defineApiPlugin({
  id: 'sitechat',
  controllers: [SiteChatController],
});
