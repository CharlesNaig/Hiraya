const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("leavequeue")
    .setDescription("Leave the event queue"),
  
  prefixAliases: ["lq", "leavequeue", "leave"],
  category: "karaoke",
  
  async execute(interaction, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      const guildQueue = await karaokeUtils.getGuildQueue(interaction.guild.id);
      
      // Check if user is in queue
      if (!guildQueue.queue.includes(interaction.user.id)) {
        return interaction.reply({ content: "You are not in the queue.", flags: MessageFlags.Ephemeral });
      }

      // Remove user from queue
      guildQueue.removeFromQueue(interaction.user.id);
      
      // Update current performer if they left
      if (guildQueue.currentPerformer === interaction.user.id) {
        guildQueue.currentPerformer = guildQueue.queue[0] || null;
      }
      
      await guildQueue.save();

      const leaveEmbed = karaokeUtils.createEmbed(
        "Left Queue",
        `<@${interaction.user.id}> has left the queue.\n\nRemaining in queue: ${guildQueue.queue.length}`,
        interaction.guild
      );

      await interaction.reply({ embeds: [leaveEmbed] });
    } catch (error) {
      console.error("Error in leavequeue command:", error);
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
      
      // Check if user is in queue
      if (!guildQueue.queue.includes(message.author.id)) {
        return message.reply("You are not in the queue.");
      }

      // Remove user from queue
      guildQueue.removeFromQueue(message.author.id);
      
      // Update current performer if they left
      if (guildQueue.currentPerformer === message.author.id) {
        guildQueue.currentPerformer = guildQueue.queue[0] || null;
      }
      
      await guildQueue.save();

      const leaveEmbed = karaokeUtils.createEmbed(
        "Left Queue",
        `<@${message.author.id}> has left the queue.\n\nRemaining in queue: ${guildQueue.queue.length}`,
        message.guild
      );

      message.channel.send({ embeds: [leaveEmbed] });
    } catch (error) {
      console.error("Error in leavequeue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
