const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");
const config = require("../../config/config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("addqueue")
    .setDescription("Add users to the karaoke queue (Moderator only)")
    .addUserOption(option =>
      option.setName("user1")
        .setDescription("First user to add")
        .setRequired(true))
    .addUserOption(option =>
      option.setName("user2")
        .setDescription("Second user to add")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user3")
        .setDescription("Third user to add")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user4")
        .setDescription("Fourth user to add")
        .setRequired(false))
    .addUserOption(option =>
      option.setName("user5")
        .setDescription("Fifth user to add")
        .setRequired(false)),
  
  prefixAliases: ["aq", "addqueue"],
  category: "karaoke",
  moderatorOnly: true,
  
  async execute(interaction, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      
      // Check if user has moderator role using the utility function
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
        return interaction.reply({ content: "Please provide at least one user to add.", flags: MessageFlags.Ephemeral });
      }

      const addedUsers = [];
      const alreadyInQueue = [];

      for (const user of users) {
        if (guildQueue.addToQueue(user.id)) {
          addedUsers.push(user.id);
        } else {
          alreadyInQueue.push(user.id);
        }
      }

      await guildQueue.save();

      let description = "";
      if (addedUsers.length > 0) {
        description += `Added to queue: ${addedUsers.map(id => `<@${id}>`).join(", ")}\n`;
      }
      if (alreadyInQueue.length > 0) {
        description += `Already in queue: ${alreadyInQueue.map(id => `<@${id}>`).join(", ")}`;
      }

      const addQueueEmbed = karaokeUtils.createEmbed(
        "Queue Update",
        description,
        interaction.guild
      );

      await interaction.reply({ embeds: [addQueueEmbed] });
    } catch (error) {
      console.error("Error in addqueue command:", error);
      await interaction.reply({ 
        content: "An error occurred while processing your command. Please try again.", 
        flags: MessageFlags.Ephemeral 
      });
    }
  },

  async prefixExecute(message, args, client) {
    try {
      const karaokeUtils = new KaraokeUtils(client);
      
      // Check if user has moderator role using the utility function
      if (!karaokeUtils.hasModeratorPermission(message.member)) {
        return message.reply("You don't have permission to use this command.");
      }

      if (args.length === 0) {
        return message.reply("Please mention users to add to the queue.");
      }

      const guildQueue = await karaokeUtils.getGuildQueue(message.guild.id);
      
      const addedUsers = [];
      const alreadyInQueue = [];

      for (const userId of args) {
        const cleanUserId = userId.replace(/[<@!>]/g, ""); // Clean mention format
        if (guildQueue.addToQueue(cleanUserId)) {
          addedUsers.push(cleanUserId);
        } else {
          alreadyInQueue.push(cleanUserId);
        }
      }

      await guildQueue.save();

      let description = "";
      if (addedUsers.length > 0) {
        description += `Added to queue: ${addedUsers.map(id => `<@${id}>`).join(", ")}\n`;
      }
      if (alreadyInQueue.length > 0) {
        description += `Already in queue: ${alreadyInQueue.map(id => `<@${id}>`).join(", ")}`;
      }

      const addQueueEmbed = karaokeUtils.createEmbed(
        "Queue Update",
        description,
        message.guild
      );

      message.channel.send({ embeds: [addQueueEmbed] });
    } catch (error) {
      console.error("Error in addqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
