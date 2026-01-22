const { EmbedBuilder } = require("discord.js");
const Queue = require("../schema/queue");
const config = require("../config/config");
const logger = require("./logger");

class KaraokeUtils {
  constructor(client) {
    this.client = client;
    this.config = config.karaoke;
  }

  // Helper function to check if user has moderator permissions
  hasModeratorPermission(member) {
    // Check if user has specific moderator roles
    const hasModRole = this.config.modRoleIds.some(roleId => member.roles.cache.has(roleId));
    
    // Check if user has Manage Channels permission as alternative
    const hasManageChannels = member.permissions.has('ManageChannels');
    
    return hasModRole || hasManageChannels;
  }

  // Helper function to get or create guild queue
  async getGuildQueue(guildId) {
    try {
      let guildQueue = await Queue.findOne({ guildId });
      if (!guildQueue) {
        guildQueue = new Queue({ guildId });
        await guildQueue.save();
      }
      return guildQueue;
    } catch (error) {
      logger.error(`Error getting guild queue for ${guildId}:`, error);
      throw error;
    }
  }

  // Helper function to move user to karaoke channel
  async moveUserToKaraoke(member, channel) {
    try {
      await member.voice.setChannel(channel);
      return true;
    } catch (error) {
      logger.error(`Failed to move user ${member.id} to karaoke channel:`, error);
      return false;
    }
  }

  // Create embed with guild branding
  createEmbed(title, description, guild, color = null) {
    return new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color || this.config.embedColor)
      .setAuthor({
        name: `${guild.name} Queue`,
        iconURL: guild.iconURL(),
      });
  }

  // Initialize voice state update listener
  initVoiceStateHandler() {
    this.client.on("voiceStateUpdate", async (oldState, newState) => {
      try {
        const guildQueue = await this.getGuildQueue(newState.guild.id);

        // User leaves the karaoke channel
        if (
          oldState.channelId === this.config.voiceChannelId &&
          newState.channelId !== this.config.voiceChannelId
        ) {
          const userId = oldState.id;
          const wasRemoved = guildQueue.removeFromQueue(userId);

          if (wasRemoved) {
            // Clear current performer if they left
            if (guildQueue.currentPerformer === userId) {
              guildQueue.currentPerformer = null;
            }

            await guildQueue.save();

            const leaveEmbed = this.createEmbed(
              "Karaoke Queue",
              `You have left the karaoke channel and have been removed from the queue.\n\nOkay <@${userId}>, we hope to see you again soon!`,
              newState.guild
            );

            const channel = newState.guild.channels.cache.get(this.config.channelId);
            if (channel) {
              await channel.send({ embeds: [leaveEmbed] });
            }
          }
        }
      } catch (error) {
        logger.error("Error in voiceStateUpdate:", error);
      }
    });
  }

  // Initialize auto queue progression system
  initAutoProgression() {
    setInterval(async () => {
      try {
        const queues = await Queue.find({});

        for (const guildQueue of queues) {
          // Check for auto-close after 30 minutes of empty queue
          if (guildQueue.started && guildQueue.queue.length === 0) {
            if (!guildQueue.lastEmptyTime) {
              // Mark when queue became empty
              guildQueue.lastEmptyTime = new Date();
              await guildQueue.save();
            } else {
              // Check if 30 minutes have passed
              const now = new Date();
              const timeDiff = now.getTime() - guildQueue.lastEmptyTime.getTime();
              const thirtyMinutes = 30 * 60 * 1000; // 30 minutes in milliseconds

              if (timeDiff >= thirtyMinutes) {
                // Auto-close the queue
                guildQueue.started = false;
                guildQueue.currentPerformer = null;
                guildQueue.lastEmptyTime = null;
                guildQueue.lastPerformerPing = null;
                guildQueue.lastPingedUser = null;
                await guildQueue.save();

                const guild = this.client.guilds.cache.get(guildQueue.guildId);
                if (guild) {
                  const channel = guild.channels.cache.get(this.config.channelId);
                  if (channel) {
                    const autoCloseEmbed = this.createEmbed(
                      "`⏹️` Queue Auto-Closed",
                      "The queue has been automatically closed after being empty for 30 minutes.",
                      guild
                    );
                    await channel.send({ embeds: [autoCloseEmbed] });
                  }
                }
                continue;
              }
            }
          } else if (guildQueue.queue.length > 0) {
            // Reset empty timer if queue has users
            if (guildQueue.lastEmptyTime) {
              guildQueue.lastEmptyTime = null;
              await guildQueue.save();
            }
          }

          // Continue with existing auto-skip logic
          if (guildQueue.queue.length === 0) continue;

          const guild = this.client.guilds.cache.get(guildQueue.guildId);
          if (!guild) continue;

          const channel = guild.channels.cache.get(this.config.channelId);
          if (!channel) continue;

          const nextUserId = guildQueue.queue[0];
          if (!nextUserId) continue;

          const member = guild.members.cache.get(nextUserId);

          // Check if user exists and is in voice channel
          if (!member || !member.voice.channelId) {
            // Skip user if they're not in any voice channel
            guildQueue.queue.shift();
            
            // Update current performer
            guildQueue.currentPerformer = guildQueue.queue[0] || null;
            guildQueue.lastPerformerPing = null;
            guildQueue.lastPingedUser = null;
            
            await guildQueue.save();

            const skipEmbed = this.createEmbed(
              "`⏭️` Queue Auto-Skip",
              `<@${nextUserId}> was skipped for not being in any voice channel.`,
              guild
            );

            await channel.send({ embeds: [skipEmbed] });
            continue;
          }

          // No auto-ping - only ping when nextqueue command is manually triggered
        }
      } catch (error) {
        logger.error("Error in queue auto-progression:", error);
      }
    }, 5000); // Check every 5 seconds
  }

  // Initialize all karaoke systems
  init() {
    this.initVoiceStateHandler();
    this.initAutoProgression();
  }
}

module.exports = KaraokeUtils;
