import { Client, GatewayIntentBits, Events } from 'discord.js';
import { initializeApp } from 'firebase-admin/app';

// Firebase Admin init (for Firestore access)
initializeApp();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
  ],
});

client.once(Events.ClientReady, (readyClient) => {
  console.warn(`Bot ready as ${readyClient.user.tag}`);
});

// Slash command handler placeholder
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  // Command routing will be implemented here:
  // /license check - status da licenca
  // /license list - listar licencas
  // /license activate - ativar em servidor
  // /license deactivate - desativar servidor
  // /link-account - vincular conta
  await interaction.reply({ content: 'Command received!', ephemeral: true });
});

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  throw new Error('DISCORD_BOT_TOKEN environment variable is required');
}
client.login(token);
