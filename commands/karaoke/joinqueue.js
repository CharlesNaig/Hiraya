const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("joinqueue")
    .setDescription("Join the queue for an event"),
  
  prefixAliases: ["jq", "joinqueue", "join"],
  category: "karaoke",
  
  async execute(interaction, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      const guildQueue = await karaokeUtils.getGuildQueue(interaction.guild.id);
      
      // Check if queue is locked
      if (guildQueue.locked) {
        return interaction.reply({ content: "The queue is currently locked. Please wait for it to be unlocked.", flags: MessageFlags.Ephemeral });
      }

      // Check if user is in voice channel
      if (!interaction.member.voice.channelId) {
        return interaction.reply({ content: "You must be in a voice channel to join the queue.", flags: MessageFlags.Ephemeral });
      }

      // Check if user is already in queue
      if (guildQueue.queue.includes(interaction.user.id)) {
        return interaction.reply({ content: "You are already in the queue.", flags: MessageFlags.Ephemeral });
      }

      // Add user to queue
      guildQueue.addToQueue(interaction.user.id);
      
      await guildQueue.save();

      const position = guildQueue.queue.indexOf(interaction.user.id) + 1;
      
      const joinEmbed = karaokeUtils.createEmbed(
        "Joined Queue",
        `<@${interaction.user.id}> has joined the queue!\nPosition: ${position}/${guildQueue.queue.length}`,
        interaction.guild
      );

      await interaction.reply({ embeds: [joinEmbed] });
    } catch (error) {
      console.error("Error in joinqueue command:", error);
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
      
      // Check if queue is locked
      if (guildQueue.locked) {
        return message.reply("The queue is currently locked. Please wait for it to be unlocked.");
      }

      // Check if user is in voice channel
      if (!message.member.voice.channelId) {
        return message.reply("You must be in a voice channel to join the queue.");
      }

      // Check if user is already in queue
      if (guildQueue.queue.includes(message.author.id)) {
        return message.reply("You are already in the queue.");
      }

      // Add user to queue
      guildQueue.addToQueue(message.author.id);
      
      await guildQueue.save();

      const position = guildQueue.queue.indexOf(message.author.id) + 1;
      
      const joinEmbed = karaokeUtils.createEmbed(
        "Joined Queue",
        `<@${message.author.id}> has joined the queue!\nPosition: ${position}/${guildQueue.queue.length}`,
        message.guild
      );

      message.channel.send({ embeds: [joinEmbed] });
    } catch (error) {
      console.error("Error in joinqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
