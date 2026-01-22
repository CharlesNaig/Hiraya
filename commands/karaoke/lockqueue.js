const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("lockqueue")
    .setDescription("Lock or unlock people from joining the event queue (Moderator only)")
    .addBooleanOption(option =>
      option.setName("locked")
        .setDescription("True to lock the queue, false to unlock")
        .setRequired(false)),
  
  prefixAliases: ["lq", "lockqueue"],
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
      
      const lockState = interaction.options.getBoolean("locked");
      
      if (lockState === null) {
        // Toggle lock state if no option provided
        guildQueue.locked = !guildQueue.locked;
      } else {
        guildQueue.locked = lockState;
      }

      await guildQueue.save();

      const lockEmbed = karaokeUtils.createEmbed(
        `Queue ${guildQueue.locked ? "Locked" : "Unlocked"}`,
        `The queue has been ${guildQueue.locked ? "locked. Users can no longer join." : "unlocked. Users can now join."}`,
        interaction.guild
      );

      await interaction.reply({ embeds: [lockEmbed] });
    } catch (error) {
      console.error("Error in lockqueue command:", error);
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
      
      if (args.length > 0) {
        const lockState = args[0].toLowerCase();
        if (lockState === "true" || lockState === "1" || lockState === "yes") {
          guildQueue.locked = true;
        } else if (lockState === "false" || lockState === "0" || lockState === "no") {
          guildQueue.locked = false;
        } else {
          guildQueue.locked = !guildQueue.locked; // Toggle
        }
      } else {
        guildQueue.locked = !guildQueue.locked; // Toggle
      }

      await guildQueue.save();

      const lockEmbed = karaokeUtils.createEmbed(
        `Queue ${guildQueue.locked ? "Locked" : "Unlocked"}`,
        `The queue has been ${guildQueue.locked ? "locked. Users can no longer join." : "unlocked. Users can now join."}`,
        message.guild
      );

      message.channel.send({ embeds: [lockEmbed] });
    } catch (error) {
      console.error("Error in lockqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
