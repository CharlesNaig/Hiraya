const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("movequeue")
    .setDescription("Move a user to a certain position in the queue (Moderator only)")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("User to move")
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName("position")
        .setDescription("New position (1 = first)")
        .setRequired(true)
        .setMinValue(1)),
  
  prefixAliases: ["mq", "movequeue"],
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
      const user = interaction.options.getUser("user");
      const position = interaction.options.getInteger("position");
      
      if (!guildQueue.queue.includes(user.id)) {
        return interaction.reply({ content: `<@${user.id}> is not in the queue.`, flags: MessageFlags.Ephemeral });
      }

      if (position > guildQueue.queue.length) {
        return interaction.reply({ content: `Invalid position. Queue only has ${guildQueue.queue.length} users.`, flags: MessageFlags.Ephemeral });
      }

      const moved = guildQueue.moveInQueue(user.id, position - 1); // Convert to 0-based index
      
      if (!moved) {
        return interaction.reply({ content: "Failed to move user in queue.", flags: MessageFlags.Ephemeral });
      }

      await guildQueue.save();

      const moveEmbed = karaokeUtils.createEmbed(
        "Queue Updated",
        `<@${user.id}> has been moved to position ${position} in the queue.`,
        interaction.guild
      );

      await interaction.reply({ embeds: [moveEmbed] });
    } catch (error) {
      console.error("Error in movequeue command:", error);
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

      if (args.length < 2) {
        return message.reply("Usage: `movequeue @user position`");
      }

      const guildQueue = await karaokeUtils.getGuildQueue(message.guild.id);
      const userId = args[0].replace(/[<@!>]/g, ""); // Clean mention format
      const position = parseInt(args[1]);
      
      if (isNaN(position) || position < 1) {
        return message.reply("Position must be a valid number starting from 1.");
      }

      if (!guildQueue.queue.includes(userId)) {
        return message.reply(`<@${userId}> is not in the queue.`);
      }

      if (position > guildQueue.queue.length) {
        return message.reply(`Invalid position. Queue only has ${guildQueue.queue.length} users.`);
      }

      const moved = guildQueue.moveInQueue(userId, position - 1); // Convert to 0-based index
      
      if (!moved) {
        return message.reply("Failed to move user in queue.");
      }

      await guildQueue.save();

      const moveEmbed = karaokeUtils.createEmbed(
        "Queue Updated",
        `<@${userId}> has been moved to position ${position} in the queue.`,
        message.guild
      );

      message.channel.send({ embeds: [moveEmbed] });
    } catch (error) {
      console.error("Error in movequeue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
