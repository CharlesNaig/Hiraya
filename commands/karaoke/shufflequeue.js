const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("shufflequeue")
    .setDescription("Shuffle the queue randomly (Moderator only)"),
  
  prefixAliases: ["sq", "shufflequeue", "shuffle"],
  category: "karaoke",
  moderatorOnly: true,
  
  async execute(interaction, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      
      // Check if user has moderator role
      if (!karaokeUtils.hasModeratorPermission(interaction.member)) {
        return interaction.reply({ content: "You don't have permission to use this command.", flags: MessageFlags.Ephemeral });
      }

      const guildQueue = await karaokeUtils.getGuildQueue(interaction.guild.id);
      
      if (guildQueue.queue.length < 2) {
        return interaction.reply({ content: "Need at least 2 users in the queue to shuffle.", flags: MessageFlags.Ephemeral });
      }

      // Fisher-Yates shuffle algorithm
      for (let i = guildQueue.queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [guildQueue.queue[i], guildQueue.queue[j]] = [guildQueue.queue[j], guildQueue.queue[i]];
      }

      // Update current performer to first in queue
      guildQueue.currentPerformer = guildQueue.queue[0] || null;
      guildQueue.lastPerformerPing = null; // Reset ping timer
      guildQueue.lastPingedUser = null; // Reset pinged user
      
      await guildQueue.save();

      const shuffleEmbed = karaokeUtils.createEmbed(
        "Queue Shuffled",
        `The queue has been shuffled! New order:\n${guildQueue.queue.map((userId, index) => `${index + 1}. <@${userId}>`).join("\n")}`,
        interaction.guild
      );

      await interaction.reply({ embeds: [shuffleEmbed] });
    } catch (error) {
      console.error("Error in shufflequeue command:", error);
      await interaction.reply({ 
        content: "An error occurred while processing your command. Please try again.", 
        flags: MessageFlags.Ephemeral 
      });
    }
  },

  async prefixExecute(message, args, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      
      // Check if user has moderator role
      if (!karaokeUtils.hasModeratorPermission(message.member)) {
        return message.reply("You don't have permission to use this command.");
      }

      const guildQueue = await karaokeUtils.getGuildQueue(message.guild.id);
      
      if (guildQueue.queue.length < 2) {
        return message.reply("Need at least 2 users in the queue to shuffle.");
      }

      // Fisher-Yates shuffle algorithm
      for (let i = guildQueue.queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [guildQueue.queue[i], guildQueue.queue[j]] = [guildQueue.queue[j], guildQueue.queue[i]];
      }

      // Update current performer to first in queue
      guildQueue.currentPerformer = guildQueue.queue[0] || null;
      guildQueue.lastPerformerPing = null; // Reset ping timer
      guildQueue.lastPingedUser = null; // Reset pinged user
      
      await guildQueue.save();

      const shuffleEmbed = karaokeUtils.createEmbed(
        "Queue Shuffled",
        `The queue has been shuffled! New order:\n${guildQueue.queue.map((userId, index) => `${index + 1}. <@${userId}>`).join("\n")}`,
        message.guild
      );

      message.channel.send({ embeds: [shuffleEmbed] });
    } catch (error) {
      console.error("Error in shufflequeue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
