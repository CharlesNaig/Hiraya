const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("removequeue")
    .setDescription("Remove people from the queue (Moderator only)")
    .addUserOption(option =>
      option.setName("user1")
        .setDescription("First user to remove")
        .setRequired(true))
    .addUserOption(option =>
      option.setName("user2")
        .setDescription("Second user to remove")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user3")
        .setDescription("Third user to remove")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user4")
        .setDescription("Fourth user to remove")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user5")
        .setDescription("Fifth user to remove")
        .setRequired(false)),
  
  prefixAliases: ["rq", "removequeue"],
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
      
      const users = [];
      for (let i = 1; i <= 5; i++) {
        const user = interaction.options.getUser(`user${i}`);
        if (user) users.push(user);
      }

      if (users.length === 0) {
        return interaction.reply({ content: "Please provide at least one user to remove.", flags: MessageFlags.Ephemeral });
      }

      const removedUsers = [];
      const notInQueue = [];

      for (const user of users) {
        if (guildQueue.removeFromQueue(user.id)) {
          removedUsers.push(user.id);
          
          // Clear current performer if they were removed
          if (guildQueue.currentPerformer === user.id) {
            guildQueue.currentPerformer = guildQueue.queue[0] || null;
          }
        } else {
          notInQueue.push(user.id);
        }
      }

      await guildQueue.save();

      let description = "";
      if (removedUsers.length > 0) {
        description += `Removed from queue: ${removedUsers.map(id => `<@${id}>`).join(", ")}\n`;
      }
      if (notInQueue.length > 0) {
        description += `Not in queue: ${notInQueue.map(id => `<@${id}>`).join(", ")}`;
      }

      const removeEmbed = karaokeUtils.createEmbed(
        "Queue Update",
        description,
        interaction.guild
      );

      await interaction.reply({ embeds: [removeEmbed] });
    } catch (error) {
      console.error("Error in removequeue command:", error);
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

      if (args.length === 0) {
        return message.reply("Please mention users to remove from the queue.");
      }

      const guildQueue = await karaokeUtils.getGuildQueue(message.guild.id);
      
      const removedUsers = [];
      const notInQueue = [];

      for (const userId of args) {
        const cleanUserId = userId.replace(/[<@!>]/g, ""); // Clean mention format
        if (guildQueue.removeFromQueue(cleanUserId)) {
          removedUsers.push(cleanUserId);
          
          // Clear current performer if they were removed
          if (guildQueue.currentPerformer === cleanUserId) {
            guildQueue.currentPerformer = guildQueue.queue[0] || null;
          }
        } else {
          notInQueue.push(cleanUserId);
        }
      }

      await guildQueue.save();

      let description = "";
      if (removedUsers.length > 0) {
        description += `Removed from queue: ${removedUsers.map(id => `<@${id}>`).join(", ")}\n`;
      }
      if (notInQueue.length > 0) {
        description += `Not in queue: ${notInQueue.map(id => `<@${id}>`).join(", ")}`;
      }

      const removeEmbed = karaokeUtils.createEmbed(
        "Queue Update",
        description,
        message.guild
      );

      message.channel.send({ embeds: [removeEmbed] });
    } catch (error) {
      console.error("Error in removequeue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
