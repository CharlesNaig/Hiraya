const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("startqueue")
    .setDescription("Start the queue system (Moderator only)"),
  
  prefixAliases: ["start", "startqueue"],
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
      
      // Check if queue is already started
      if (guildQueue.started) {
        return interaction.reply({ content: "The queue is already started.", flags: MessageFlags.Ephemeral });
      }

      // Check if there are people in the queue
      if (guildQueue.queue.length === 0) {
        return interaction.reply({ content: "Cannot start queue - no users in queue. Users must join first using `/joinqueue`.", flags: MessageFlags.Ephemeral });
      }

      // Start the queue system
      guildQueue.started = true;
      guildQueue.currentPerformer = guildQueue.queue[0]; // Set first person as current performer
      await guildQueue.save();

      const startEmbed = karaokeUtils.createEmbed(
        "Queue Started",
        `\`🎤\` **Queue has been started!**\n\nCurrent performer: <@${guildQueue.currentPerformer}>\nTotal in queue: ${guildQueue.queue.length}`,
        interaction.guild
      );

      await interaction.reply({ embeds: [startEmbed] });
    } catch (error) {
      console.error("Error in startqueue command:", error);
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
      
      // Check if queue is already started
      if (guildQueue.started) {
        return message.reply("The queue is already started.");
      }

      // Check if there are people in the queue
      if (guildQueue.queue.length === 0) {
        return message.reply("Cannot start queue - no users in queue. Users must join first using `?joinqueue`.");
      }

      // Start the queue system
      guildQueue.started = true;
      guildQueue.currentPerformer = guildQueue.queue[0]; // Set first person as current performer
      await guildQueue.save();

      const startEmbed = karaokeUtils.createEmbed(
        "Queue Started",
        `\`🎤\` **Queue has been started!**\n\nCurrent performer: <@${guildQueue.currentPerformer}>\nTotal in queue: ${guildQueue.queue.length}`,
        message.guild
      );

      message.channel.send({ embeds: [startEmbed] });
    } catch (error) {
      console.error("Error in startqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};