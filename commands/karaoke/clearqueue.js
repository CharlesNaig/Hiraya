const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("clearqueue")
    .setDescription("Clear the entire event queue (Moderator only)"),
  
  prefixAliases: ["cq", "clearqueue"],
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
      
      const queueLength = guildQueue.queue.length;
      
      if (queueLength === 0) {
        return interaction.reply({ content: "The queue is already empty.", flags: MessageFlags.Ephemeral });
      }

      guildQueue.queue = [];
      guildQueue.currentPerformer = null;
      guildQueue.started = false; // Reset started flag
      guildQueue.lastEmptyTime = new Date(); // Start empty timer
      guildQueue.lastPerformerPing = null;
      guildQueue.lastPingedUser = null;
      await guildQueue.save();

      const clearEmbed = karaokeUtils.createEmbed(
        "Queue Cleared",
        `Successfully cleared the queue. Removed ${queueLength} user(s) from the queue.`,
        interaction.guild
      );

      await interaction.reply({ embeds: [clearEmbed] });
    } catch (error) {
      console.error("Error in clearqueue command:", error);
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
      
      const queueLength = guildQueue.queue.length;
      
      if (queueLength === 0) {
        return message.reply("The queue is already empty.");
      }

      guildQueue.queue = [];
      guildQueue.currentPerformer = null;
      guildQueue.started = false; // Reset started flag
      guildQueue.lastEmptyTime = new Date(); // Start empty timer
      guildQueue.lastPerformerPing = null;
      guildQueue.lastPingedUser = null;
      await guildQueue.save();

      const clearEmbed = karaokeUtils.createEmbed(
        "Queue Cleared",
        `Successfully cleared the queue. Removed ${queueLength} user(s) from the queue.`,
        message.guild
      );

      message.channel.send({ embeds: [clearEmbed] });
    } catch (error) {
      console.error("Error in clearqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
