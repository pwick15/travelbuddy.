import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  discord: {
    botToken: process.env.DISCORD_BOT_TOKEN,
    channelId: process.env.DISCORD_CHANNEL_ID,
  },
  xai: {
    apiKey: process.env.XAI_API_KEY || process.env.xai_api_key,
    baseURL: "https://api.x.ai/v1",
    model: "grok-4.3",
  }
};
