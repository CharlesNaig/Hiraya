const { EmbedBuilder } = require("discord.js");
const config = require("../../config/config.js");
const logger = require("../../utils/logger.js");

module.exports = {
  name: "messageCreate",
  async execute(message, client) {
    try {
      // Ignore messages from bots or without the configured prefix
      if (message.author.bot || !message.content.startsWith(config.prefix))
        return;

      // Extract command name and arguments
      const args = message.content
        .slice(config.prefix.length)
        .trim()
        .split(/ +/);
      const commandName = args.shift().toLowerCase();

      // Find the command in the collection
      let command = client.commands.get(commandName);
      
      // If not found in regular commands, check slash commands for hybrid commands
      if (!command) {
        const slashCommand = client.slashCommands.get(commandName);
        if (slashCommand && slashCommand.prefixAliases && slashCommand.prefixAliases.includes(commandName)) {
          command = slashCommand;
        }
        
        // Also check if any slash command has this as an alias
        if (!command) {
          for (const [name, slashCmd] of client.slashCommands) {
            if (slashCmd.prefixAliases && slashCmd.prefixAliases.includes(commandName)) {
              command = slashCmd;
              break;
            }
          }
        }
      }

      if (!command) return;

      // Check if the command is available for prefix usage
      if (command.prefix === false) {
        return message.reply("This command is not available for prefix usage.");
      }

      // Execute the command
      try {
        // Check if it's a hybrid command with prefixExecute method
        if (typeof command.prefixExecute === "function") {
          await command.prefixExecute(message, args, client);
        }
        // Run the command's message-based logic (try run method first, then execute)
        else if (typeof command.run === "function") {
          await command.run(message, args, client);
        } else if (typeof command.execute === "function") {
          await command.execute(message, args, client);
        } else {
          throw new Error("Command has no run, execute, or prefixExecute method");
        }
      } catch (error) {
        logger.error(`Command execution error (${commandName}):`, error);

        // Create a detailed error embed
        const errorEmbed = new EmbedBuilder()
          .setTitle("Command Error")
          .setColor(config.embedColors.error || 0xff0000)
          .addFields(
            { name: "Command", value: commandName || "Unknown" },
            { name: "User", value: message.author.tag },
            { name: "Channel", value: `#${message.channel.name}` },
            { name: "Error", value: `\`\`\`${error.message}\`\`\`` },
            {
              name: "Stack Trace",
              value: `\`\`\`${
                error.stack ? error.stack.substring(0, 1000) : "No stack trace"
              }\`\`\``,
            }
          )
          .setTimestamp();

        // Notify the user of the failure
        try {
          await message.reply({
            content: "There was an error while executing this command!",
            flags: MessageFlags.Ephemeral,
          });
        } catch (replyError) {
          logger.error("Failed to reply to the user:", replyError.message);
        }

        // Notify the developer
        if (config.developerId) {
          try {
            const developer = await client.users.fetch(config.developerId);
            await developer.send({ embeds: [errorEmbed] });
          } catch (devError) {
            logger.error("Failed to notify the developer:", devError.message);
          }
        }
      }
    } catch (globalError) {
      // Catch any unexpected errors in the event handler itself
      logger.error("Unexpected error in messageCreate event:", globalError);
    }
  },
};
