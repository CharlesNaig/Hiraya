const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const KaraokeUtils = require("../../utils/karaokeUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("nextqueue")
    .setDescription("Move on to the next person in the queue (Moderator only)"),
  
  prefixAliases: ["nq", "nextqueue", "next"],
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
      
      if (guildQueue.queue.length === 0) {
        return interaction.reply({ content: "The queue is empty.", flags: MessageFlags.Ephemeral });
      }

      // Check if queue has been started
      if (!guildQueue.started) {
        return interaction.reply({ 
          content: "The queue hasn't been started yet. Use `/startqueue` or `?startqueue` to begin the queue first.", 
          flags: MessageFlags.Ephemeral 
        });
      }

      const currentUser = guildQueue.queue.shift(); // Remove first user
      guildQueue.currentPerformer = guildQueue.queue[0] || null; // Set new current performer
      guildQueue.lastPerformerPing = null; // Reset ping timer
      guildQueue.lastPingedUser = null; // Reset pinged user
      
      await guildQueue.save();

      // Create embed with fields
      const nextEmbed = karaokeUtils.createEmbed(
        "Queue Progress",
        `<@${currentUser}> has finished their turn.`,
        interaction.guild
      );
      
      if (guildQueue.queue.length > 0) {
        // Add fields for up to 3 queue positions
        const fields = [];
        
        if (guildQueue.queue[0]) {
          fields.push({
            name: "`🎤` Up Now!",
            value: `<@${guildQueue.queue[0]}>`,
            inline: true
          });
        }
        
        if (guildQueue.queue[1]) {
          fields.push({
            name: "`⏭️` Up Next!",
            value: `<@${guildQueue.queue[1]}>`,
            inline: true
          });
        }
        
        if (guildQueue.queue[2]) {
          fields.push({
            name: "`3️⃣` #3",
            value: `<@${guildQueue.queue[2]}>`,
            inline: true
          });
        }
        
        nextEmbed.addFields(fields);
        
        // Add footer for remaining queue count
        if (guildQueue.queue.length > 3) {
          const remaining = guildQueue.queue.length - 3;
          nextEmbed.setFooter({
            text: `and ${remaining} ${remaining === 1 ? 'person' : 'people'} left in the queue`,
            iconURL: interaction.guild.iconURL() || undefined
          });
        }
        
        // Send the ping message and delete it after 3 seconds
        const pingMessage = await interaction.followUp({
          content: `🎤 <@${guildQueue.queue[0]}>, you're up next! Get ready to perform!`,
          fetchReply: true
        });
        
        setTimeout(async () => {
          try {
            await pingMessage.delete();
          } catch (err) {
            console.error("Error deleting ping message:", err);
          }
        }, 3000);
      } else {
        nextEmbed.setDescription(`<@${currentUser}> has finished their turn.\n\nThe queue is now empty.`);
      }

      await interaction.reply({ embeds: [nextEmbed] });
    } catch (error) {
      console.error("Error in nextqueue command:", error);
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
      
      if (guildQueue.queue.length === 0) {
        return message.reply("The queue is empty.");
      }

      // Check if queue has been started
      if (!guildQueue.started) {
        return message.reply("The queue hasn't been started yet. Use `/startqueue` or `?startqueue` to begin the queue first.");
      }

      const currentUser = guildQueue.queue.shift(); // Remove first user
      guildQueue.currentPerformer = guildQueue.queue[0] || null; // Set new current performer
      guildQueue.lastPerformerPing = null; // Reset ping timer
      guildQueue.lastPingedUser = null; // Reset pinged user
      
      await guildQueue.save();

      // Create embed with fields
      const nextEmbed = karaokeUtils.createEmbed(
        "Queue Progress",
        `<@${currentUser}> has finished their turn.`,
        message.guild
      );
      
      if (guildQueue.queue.length > 0) {
        // Add fields for up to 3 queue positions
        const fields = [];
        
        if (guildQueue.queue[0]) {
          fields.push({
            name: "`🎤` Up Now!",
            value: `<@${guildQueue.queue[0]}>`,
            inline: true
          });
        }
        
        if (guildQueue.queue[1]) {
          fields.push({
            name: "⏭️ Up Next!",
            value: `<@${guildQueue.queue[1]}>`,
            inline: true
          });
        }
        
        if (guildQueue.queue[2]) {
          fields.push({
            name: "3️⃣ #3",
            value: `<@${guildQueue.queue[2]}>`,
            inline: true
          });
        }
        
        nextEmbed.addFields(fields);
        
        // Add footer for remaining queue count
        if (guildQueue.queue.length > 3) {
          const remaining = guildQueue.queue.length - 3;
          nextEmbed.setFooter({
            text: `and ${remaining} ${remaining === 1 ? 'person' : 'people'} left in the queue`,
            iconURL: message.guild.iconURL() || undefined
          });
        }
        
        // Send the ping message and delete it after 3 seconds
        const pingMessage = await message.channel.send(`\`🎤\` <@${guildQueue.queue[0]}>, you're up next! Get ready to perform!`);
        
        setTimeout(async () => {
          try {
            await pingMessage.delete();
          } catch (err) {
            console.error("Error deleting ping message:", err);
          }
        }, 3000);
      } else {
        nextEmbed.setDescription(`<@${currentUser}> has finished their turn.\n\nThe queue is now empty.`);
      }

      message.channel.send({ embeds: [nextEmbed] });
    } catch (error) {
      console.error("Error in nextqueue prefix command:", error);
      message.reply("An error occurred while processing your command. Please try again.");
    }
  }
};
