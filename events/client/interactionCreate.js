const { EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../../config/config.js");
const logger = require("../../utils/logger.js");

module.exports = {
  name: "interactionCreate",
  async execute(interaction, client) {
    try {
      // Handle Button interactions
      if (interaction.isButton()) {
        const artistCommand = client.commands.get("artist") || client.slashCommands.get("artist");
        
        // Artist profile creation buttons
        if (interaction.customId.startsWith("create_artist_profile_")) {
          if (artistCommand && typeof artistCommand.handleCreateProfileButton === "function") {
            await artistCommand.handleCreateProfileButton(interaction);
          }
          return;
        }

        // Artist profile edit buttons
        if (interaction.customId.startsWith("edit_artist_profile_")) {
          if (artistCommand && typeof artistCommand.handleEditProfileButton === "function") {
            await artistCommand.handleEditProfileButton(interaction);
          }
          return;
        }

        // Social media buttons
        if (interaction.customId.startsWith("add_social_")) {
          if (artistCommand && typeof artistCommand.handleSocialMediaCount === "function") {
            await artistCommand.handleSocialMediaCount(interaction);
          }
          return;
        }

        if (interaction.customId.startsWith("skip_social_")) {
          if (artistCommand && typeof artistCommand.handleSkipSocial === "function") {
            await artistCommand.handleSkipSocial(interaction);
          }
          return;
        }

        // Profile action buttons
        if (interaction.customId.startsWith("confirm_profile_")) {
          if (artistCommand && typeof artistCommand.handleConfirmProfile === "function") {
            await artistCommand.handleConfirmProfile(interaction);
          }
          return;
        }

        if (interaction.customId.startsWith("edit_profile_")) {
          if (artistCommand && typeof artistCommand.handleEditProfile === "function") {
            await artistCommand.handleEditProfile(interaction);
          }
          return;
        }

        if (interaction.customId.startsWith("discard_profile_")) {
          if (artistCommand && typeof artistCommand.handleDiscardProfile === "function") {
            await artistCommand.handleDiscardProfile(interaction);
          }
          return;
        }

        // Show social media modal button
        if (interaction.customId.startsWith("show_social_modal_")) {
          if (artistCommand && typeof artistCommand.handleShowSocialModal === "function") {
            await artistCommand.handleShowSocialModal(interaction);
          }
          return;
        }

        // Handle existing button interactions (advertise, etc.)
        if (["advertise_confirm", "advertise_cancel"].includes(interaction.customId)) {
          const state = client.advertiseState;

          if (!state) {
            return interaction.reply({
              content: "No active advertisement process found.",
              flags: MessageFlags.Ephemeral,
            });
          }

          if (state.interaction.user.id !== interaction.user.id) {
            return interaction.reply({
              content: "You are not authorized to interact with these buttons.",
              flags: MessageFlags.Ephemeral,
            });
          }

          const originalMessage = state.message;
          if (!originalMessage || !originalMessage.embeds || !originalMessage.embeds[0]) {
            return interaction.reply({
              content: "Unable to retrieve the original embed message.",
              flags: MessageFlags.Ephemeral,
            });
          }

          const originalEmbed = originalMessage.embeds[0];

          if (interaction.customId === "advertise_confirm") {
            const confirmEmbed = EmbedBuilder.from(originalEmbed)
              .setColor(config.embedColors.success)
              .setDescription("`✅` **Advertising confirmed. Starting now!**");

            await interaction.update({
              embeds: [confirmEmbed],
              components: [],
            });

            const advertiseCommand = client.slashCommands.get("advertise");
            if (advertiseCommand && typeof advertiseCommand.startAdvertising === "function") {
              await advertiseCommand.startAdvertising(
                state.interaction,
                state.eligibleChannels,
                state.event
              );
            } else {
              logger.error("Advertise command or its method 'startAdvertising' is not found.");
            }
          } else if (interaction.customId === "advertise_cancel") {
            const cancelEmbed = EmbedBuilder.from(originalEmbed)
              .setColor(config.embedColors.error)
              .setDescription("`❌` **Advertising process has been canceled.**");

            await interaction.update({
              embeds: [cancelEmbed],
              components: [],
            });
          }

          delete client.advertiseState;
          return;
        }
      }

      // Handle Select Menu interactions
      if (interaction.isStringSelectMenu()) {
        const artistCommand = client.commands.get("artist") || client.slashCommands.get("artist");
        
        // Artist selection menu
        if (interaction.customId === "artist_select_menu") {
          if (artistCommand && typeof artistCommand.handleArtistSelection === "function") {
            await artistCommand.handleArtistSelection(interaction);
          }
          return;
        }

        // Edit artist selection menu
        if (interaction.customId === "edit_artist_select_menu") {
          if (artistCommand && typeof artistCommand.handleEditArtistSelection === "function") {
            await artistCommand.handleEditArtistSelection(interaction);
          }
          return;
        }
      }

      // Handle Modal submissions
      if (interaction.isModalSubmit()) {
        const artistCommand = client.commands.get("artist") || client.slashCommands.get("artist");
        
        // Artist profile creation modal
        if (interaction.customId.startsWith("artist_profile_modal_")) {
          if (artistCommand && typeof artistCommand.handleProfileCreationModal === "function") {
            await artistCommand.handleProfileCreationModal(interaction);
          }
          return;
        }

        // Social media count modal
        if (interaction.customId.startsWith("social_count_")) {
          if (artistCommand && typeof artistCommand.handleSocialCountModal === "function") {
            await artistCommand.handleSocialCountModal(interaction);
          }
          return;
        }

        // Social media links modal
        if (interaction.customId.startsWith("social_links_")) {
          if (artistCommand && typeof artistCommand.handleSocialLinksModal === "function") {
            await artistCommand.handleSocialLinksModal(interaction);
          }
          return;
        }
      }

      // Handle Slash Command interactions
      if (interaction.isCommand()) {
        const command = client.slashCommands.get(interaction.commandName);

        if (!command) {
          return interaction.reply({
            content: "This command is not recognized.",
            flags: MessageFlags.Ephemeral,
          });
        }

        try {
          await command.execute(interaction, client);
        } catch (error) {
          logger.error(`Error executing command ${interaction.commandName}:`, error);

          const errorMessage = "An unexpected error occurred while executing this command. Please try again later.";
          
          if (interaction.deferred || interaction.replied) {
            await interaction.followUp({
              content: errorMessage,
              flags: MessageFlags.Ephemeral,
            });
          } else {
            await interaction.reply({
              content: errorMessage,
              flags: MessageFlags.Ephemeral,
            });
          }

          // Notify developer about the error
          const developerId = config.developerId;
          if (developerId) {
            try {
              const developer = await interaction.client.users.fetch(developerId);
              if (developer) {
                const developerEmbed = new EmbedBuilder()
                  .setTitle("Command Error")
                  .setColor(0xff0000)
                  .setDescription(`Error Details:\n\`\`\`js\n${error.stack}\n\`\`\``)
                  .addFields(
                    { name: "User", value: interaction.user.tag },
                    { name: "Command Name", value: interaction.commandName }
                  )
                  .setTimestamp();

                await developer.send({ embeds: [developerEmbed] });
              }
            } catch (fetchError) {
              logger.error("Failed to fetch developer for error notification:", fetchError);
            }
          }
        }
      }
    } catch (error) {
      logger.error("Unexpected error in interactionCreate handler:", error);
    }
  },
};
