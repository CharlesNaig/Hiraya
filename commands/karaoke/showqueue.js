const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("showqueue")
    .setDescription("Check the people that are in the queue"),
  
  prefixAliases: ["sq", "showqueue", "queue"],
  category: "karaoke",
  
  async execute(interaction, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      const guildQueue = await karaokeUtils.getGuildQueue(interaction.guild.id);
      
      if (guildQueue.queue.length === 0) {
        return interaction.reply({ content: "The queue is currently empty.", flags: MessageFlags.Ephemeral });
      }

      let description = "";
      description += `**Queue Status:** ${guildQueue.locked ? "`🔒` Locked" : "`🔓` Open"}\n`;
      description += `**Total Users:** ${guildQueue.queue.length}\n`;
      description += `**Started:** ${guildQueue.started ? "`✅` Yes" : "`❌` No (moderators use /startqueue to begin)"}\n\n`;
      description += guildQueue.queue.map((userId, index) => {
        const position = index + 1;
        const isCurrent = guildQueue.started && guildQueue.currentPerformer === userId;
        return `${position}. <@${userId}>${isCurrent ? " `🎤` (Current)" : ""}`;
      }).join("\n");

      const queueEmbed = karaokeUtils.createEmbed(
        "Event Queue",
        description,
        interaction.guild
      );

      // Check if user is moderator
      const isModerator = karaokeUtils.hasModeratorPermission(interaction.member);
      
      if (isModerator) {
        // Moderators see it in chat
        await interaction.reply({ embeds: [queueEmbed] });
      } else {
        // Regular users get it in DM
        try {
          await interaction.user.send({ embeds: [queueEmbed] });
          await interaction.reply({ content: "Queue sent to your DMs!", flags: MessageFlags.Ephemeral });
        } catch (error) {
          await interaction.reply({ content: "I couldn't send you a DM. Please make sure your DMs are open.", flags: MessageFlags.Ephemeral });
        }
      }
    } catch (error) {
      console.error("Error in showqueue command:", error);
      await interaction.reply({ 
        content: "An error occurred while processing your command. Please try again.", 
        flags: MessageFlags.Ephemeral 
      });
    }
  },

  async prefixExecute(message, args, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      const guildQueue = await karaokeUtils.getGuildQueue(message.guild.id);
      
      if (guildQueue.queue.length === 0) {
        return message.reply("The queue is currently empty.");
      }

      let description = "";
      description += `**Queue Status:** ${guildQueue.locked ? "🔒 Locked" : "🔓 Open"}\n`;
      description += `**Total Users:** ${guildQueue.queue.length}\n`;
      description += `**Started:** ${guildQueue.started ? "✅ Yes" : "❌ No (moderators use ?startqueue to begin)"}\n\n`;
      description += guildQueue.queue.map((userId, index) => {
        const position = index + 1;
        const isCurrent = guildQueue.started && guildQueue.currentPerformer === userId;
        return `${position}. <@${userId}>${isCurrent ? " 🎤 (Current)" : ""}`;
      }).join("\n");

      const queueEmbed = karaokeUtils.createEmbed(
        "Event Queue",
        description,
        message.guild
      );

      // Check if user is moderator
      const isModerator = karaokeUtils.hasModeratorPermission(message.member);
      
      if (isModerator) {
        // Moderators see it in chat
        message.channel.send({ embeds: [queueEmbed] });
      } else {
        // Regular users get it in DM
        try {
          await message.author.send({ embeds: [queueEmbed] });
          message.reply("Queue sent to your DMs!");
        } catch (error) {
          message.reply("I couldn't send you a DM. Please make sure your DMs are open.");
        }
      }
    } catch (error) {
      console.error("Error in showqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
