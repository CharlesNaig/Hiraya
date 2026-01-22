const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  MessageFlags,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require("discord.js");
const config = require("../../config/config.js");
const Artist = require("../../schema/artist.js");
const logger = require("../../utils/logger.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("artist")
    .setDescription("Artist profile commands")
    .addSubcommand(subcommand =>
      subcommand
        .setName("create")
        .setDescription("Create a new artist profile")
        .addUserOption(option =>
          option
            .setName("user")
            .setDescription("User to create profile for (Admin only)")
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName("view")
        .setDescription("View artist profiles")
        .addStringOption(option =>
          option
            .setName("name")
            .setDescription("Artist name to view")
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName("edit")
        .setDescription("Edit artist profile")
        .addUserOption(option =>
          option
            .setName("user")
            .setDescription("User's profile to edit (Admin only)")
            .setRequired(false)
        )
    ),
  name: "artist",
  description: "Artist profile commands",
  prefix: true,

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "create") {
      const targetUser = interaction.options.getUser("user");
      await this.handleCreateCommand(interaction, targetUser);
    } else if (subcommand === "view") {
      const artistName = interaction.options.getString("name");
      await this.handleViewCommand(interaction, artistName);
    } else if (subcommand === "edit") {
      const targetUser = interaction.options.getUser("user");
      await this.handleEditCommand(interaction, targetUser);
    }
  },

  async run(message, args) {
    if (args[0] === "create") {
      await this.handleCreateCommandPrefix(message);
    } else if (args[0] === "edit") {
      // Check if there's a user mention for admin edit
      const mentionedUser = message.mentions.users.first();
      await this.handleEditCommandPrefix(message, mentionedUser);
    } else if (args.length === 0) {
      await this.handleViewCommandPrefix(message);
    } else {
      const artistName = args.join(" ");
      await this.handleViewCommandPrefix(message, artistName);
    }
  },

  // Helper functions
  hasAdminRole(member) {
    return config.artist.adminRoleIds.some(roleId => 
      member.roles.cache.has(roleId)
    );
  },

  hasArtistRole(member) {
    return config.artist.artistRoleNames.some(roleName => 
      member.roles.cache.find(role => 
        role.name.toLowerCase() === roleName.toLowerCase()
      )
    );
  },

  // CREATE COMMAND HANDLERS
  async handleCreateCommand(interaction, targetUser = null) {
    const isAdmin = this.hasAdminRole(interaction.member);
    const hasArtistRole = this.hasArtistRole(interaction.member);
    
    // Check permissions
    if (targetUser && !isAdmin) {
      return interaction.reply({
        content: "`🛑` Only admins can create profiles for other users.",
        flags: MessageFlags.Ephemeral
      });
    }

    if (!targetUser && !hasArtistRole && !isAdmin) {
      return interaction.reply({
        content: "`🛑` You need the Artist role or admin permissions to create a profile.",
        flags: MessageFlags.Ephemeral
      });
    }

    const userToCreate = targetUser || interaction.user;
    
    // Check if profile already exists
    try {
      const existingProfile = await Artist.findOne({ userId: userToCreate.id });
      if (existingProfile) {
        return interaction.reply({
          content: `\`❌\` ${targetUser ? 'This user' : 'You'} already has an artist profile.`,
          flags: MessageFlags.Ephemeral
        });
      }
    } catch (error) {
      logger.error("Error checking existing artist profile:", error);
      return interaction.reply({
        content: "`❌` An error occurred. Please try again.",
        flags: MessageFlags.Ephemeral
      });
    }

    const embed = new EmbedBuilder()
      .setTitle("<:musicArtist:1392267644450771166> Create Artist Profile")
      .setDescription(`Click the button below to create ${targetUser ? `a profile for ${targetUser.displayName}` : 'your artist profile'}.`)
      .setColor(config.embedColors.main)
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId(`create_artist_profile_${userToCreate.id}`)
      .setLabel("Create Artist Profile")
      .setStyle(ButtonStyle.Primary)
      .setEmoji("✨");

    const row = new ActionRowBuilder().addComponents(button);

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  },

  async handleCreateCommandPrefix(message) {
    const hasArtistRole = this.hasArtistRole(message.member);
    const isAdmin = this.hasAdminRole(message.member);
    
    if (!hasArtistRole && !isAdmin) {
      return message.channel.send("`🛑` You need the Artist role or admin permissions to create a profile.");
    }

    const embed = new EmbedBuilder()
      .setTitle("<:musicArtist:1392267644450771166> Create Artist Profile")
      .setDescription("Click the button below to create your artist profile.")
      .setColor(config.embedColors.main)
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId(`create_artist_profile_${message.author.id}`)
      .setLabel("Create Artist Profile")
      .setStyle(ButtonStyle.Primary)
      .setEmoji("✨");

    const row = new ActionRowBuilder().addComponents(button);

    await message.channel.send({
      embeds: [embed],
      components: [row]
    });
  },

  // Handle create button interaction
  async handleCreateProfileButton(interaction) {
    const userId = interaction.customId.split('_')[3];
    
    // Check permissions
    if (userId !== interaction.user.id && !this.hasAdminRole(interaction.member)) {
      return interaction.reply({
        content: "`🛑` You can only create your own profile unless you're an admin.",
        flags: MessageFlags.Ephemeral
      });
    }

    const modal = new ModalBuilder()
      .setCustomId(`artist_profile_modal_${userId}`)
      .setTitle("Create Artist Profile");

    const nameInput = new TextInputBuilder()
      .setCustomId("artist_name")
      .setLabel("Artist Name")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Enter artist display name")
      .setRequired(true)
      .setMaxLength(50);

    const profileLinkInput = new TextInputBuilder()
      .setCustomId("profile_link")
      .setLabel("Profile Link")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("https://hiraya.website/profile/yourname")
      .setRequired(true)
      .setMaxLength(200);

    const descriptionInput = new TextInputBuilder()
      .setCustomId("description")
      .setLabel("Description/Bio")
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("Brief intro or bio about the artist")
      .setRequired(true)
      .setMaxLength(500);

    const bannerImageInput = new TextInputBuilder()
      .setCustomId("banner_image_url")
      .setLabel("Banner/Artist Image URL")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Main banner or artist photo URL")
      .setRequired(true)
      .setMaxLength(300);

    const row1 = new ActionRowBuilder().addComponents(nameInput);
    const row2 = new ActionRowBuilder().addComponents(profileLinkInput);
    const row3 = new ActionRowBuilder().addComponents(descriptionInput);
    const row4 = new ActionRowBuilder().addComponents(bannerImageInput);

    modal.addComponents(row1, row2, row3, row4);
    await interaction.showModal(modal);
  },

  // Handle profile creation modal
  async handleProfileCreationModal(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const userId = interaction.customId.split('_')[3];
    const targetUser = await interaction.client.users.fetch(userId);

    const name = interaction.fields.getTextInputValue("artist_name");
    const profileLink = interaction.fields.getTextInputValue("profile_link");
    const description = interaction.fields.getTextInputValue("description");
    const bannerImageUrl = interaction.fields.getTextInputValue("banner_image_url");

    // Validate URLs
    const urlRegex = /^https?:\/\/.+/;
    if (!urlRegex.test(profileLink) || !urlRegex.test(bannerImageUrl)) {
      return interaction.editReply({
        content: "❌ Please provide valid URLs (must start with http:// or https://)"
      });
    }

    // Check if this is an edit flow by looking for existing temp data
    const existingTempData = interaction.client.tempProfiles?.get(userId);
    const isEditing = existingTempData && existingTempData.isEditing;
    const existingSocialLinks = isEditing ? existingTempData.socialMediaLinks : [];

    // Store temporary profile data
    const tempProfileData = {
      userId: userId,
      name: name,
      profileLink: profileLink,
      description: description,
      largeImageUrl: bannerImageUrl,
      thumbnailImageUrl: targetUser.displayAvatarURL({ dynamic: true, size: 256 }),
      socialMediaLinks: existingSocialLinks, // Preserve existing social links for edits
      isEditing: isEditing // Preserve edit flag
    };

    // Create preview embed
    const previewEmbed = this.createProfileEmbed(tempProfileData, interaction.guild);

    // Ask about social media links
    const socialButton = new ButtonBuilder()
      .setCustomId(`add_social_${userId}`)
      .setLabel(isEditing ? "Edit Social Media Links" : "Add Social Media Links")
      .setStyle(ButtonStyle.Secondary)
      .setEmoji("🔗");

    const skipButton = new ButtonBuilder()
      .setCustomId(`skip_social_${userId}`)
      .setLabel(isEditing ? "Keep Current Social Links" : "Skip Social Media")
      .setStyle(ButtonStyle.Success)
      .setEmoji(isEditing ? "✅" : "⏭️");

    const row = new ActionRowBuilder().addComponents(socialButton, skipButton);

    // Store temp data in client cache
    if (!interaction.client.tempProfiles) {
      interaction.client.tempProfiles = new Map();
    }
    interaction.client.tempProfiles.set(userId, tempProfileData);

    await interaction.editReply({
      content: `**Profile Preview:**\n${isEditing ? "Do you want to edit your social media links?" : "Do you want to add social media links?"}`,
      embeds: [previewEmbed],
      components: [row]
    });
  },

  // Handle social media count selection
  async handleSocialMediaCount(interaction) {
    const userId = interaction.customId.split('_')[2];
    
    const modal = new ModalBuilder()
      .setCustomId(`social_count_${userId}`)
      .setTitle("Social Media Links");

    const countInput = new TextInputBuilder()
      .setCustomId("social_count")
      .setLabel("How many social media links? (1-5)")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Enter a number between 1 and 5")
      .setRequired(true)
      .setMaxLength(1);

    const row = new ActionRowBuilder().addComponents(countInput);
    modal.addComponents(row);

    await interaction.showModal(modal);
  },

  // Handle social media count modal
  async handleSocialCountModal(interaction) {
    const userId = interaction.customId.split('_')[2];
    const count = parseInt(interaction.fields.getTextInputValue("social_count"));

    if (isNaN(count) || count < 1 || count > 5) {
      return interaction.reply({
        content: "❌ Please enter a valid number between 1 and 5.",
        flags: MessageFlags.Ephemeral
      });
    }

    // Create modal with specified number of inputs
    const modal = new ModalBuilder()
      .setCustomId(`social_links_${userId}`)
      .setTitle(`Add ${count} Social Media Links`);

    for (let i = 1; i <= count; i++) {
      const linkInput = new TextInputBuilder()
        .setCustomId(`social_link_${i}`)
        .setLabel(`Social Media Link ${i}`)
        .setStyle(TextInputStyle.Short)
        .setPlaceholder(`https://platform.com/username`)
        .setRequired(true)
        .setMaxLength(200);

      const row = new ActionRowBuilder().addComponents(linkInput);
      modal.addComponents(row);
    }

    // For modal submissions, we need to reply first, then show the new modal
    await interaction.reply({
      content: `📝 Please provide ${count} social media link${count > 1 ? 's' : ''}:`,
      flags: MessageFlags.Ephemeral
    });

    // Use followUp to show the modal
    try {
      await interaction.followUp({ 
        content: "Opening social media links form...",
        flags: MessageFlags.Ephemeral 
      });
      
      // We need to create a button that will trigger the social links modal
      const button = new ButtonBuilder()
        .setCustomId(`show_social_modal_${userId}_${count}`)
        .setLabel(`Add ${count} Social Media Links`)
        .setStyle(ButtonStyle.Primary)
        .setEmoji("🔗");

      const row = new ActionRowBuilder().addComponents(button);

      await interaction.editReply({
        content: `📝 Ready to add ${count} social media link${count > 1 ? 's' : ''}. Click the button below:`,
        components: [row]
      });
    } catch (error) {
      logger.error("Error showing social links form:", error);
      await interaction.editReply({
        content: "❌ An error occurred. Please try again.",
        components: []
      });
    }
  },

  // Handle social media links modal
  async handleSocialLinksModal(interaction) {
    const userId = interaction.customId.split('_')[2];
    const tempProfileData = interaction.client.tempProfiles?.get(userId);

    if (!tempProfileData) {
      return interaction.reply({
        content: "❌ Profile data expired. Please start over.",
        flags: MessageFlags.Ephemeral
      });
    }

    const socialLinks = [];
    for (let i = 1; i <= 5; i++) {
      try {
        const link = interaction.fields.getTextInputValue(`social_link_${i}`);
        if (link) socialLinks.push(link);
      } catch (error) {
        // Input doesn't exist, continue
      }
    }

    // Validate URLs
    const urlRegex = /^https?:\/\/.+/;
    for (const link of socialLinks) {
      if (!urlRegex.test(link)) {
        return interaction.reply({
          content: "❌ All social media links must be valid URLs (start with http:// or https://)",
          flags: MessageFlags.Ephemeral
        });
      }
    }

    tempProfileData.socialMediaLinks = socialLinks;
    interaction.client.tempProfiles.set(userId, tempProfileData);

    await this.showFinalPreview(interaction, userId, tempProfileData);
  },

  // Show final preview with confirm/edit/discard buttons
  async showFinalPreview(interaction, userId, profileData) {
    const previewEmbed = this.createProfileEmbed(profileData, interaction.guild);
    const socialMediaButtons = this.createSocialMediaButtons(profileData.socialMediaLinks);

    const confirmButton = new ButtonBuilder()
      .setCustomId(`confirm_profile_${userId}`)
      .setLabel("Confirm")
      .setStyle(ButtonStyle.Success)
      .setEmoji("✅");

    const editButton = new ButtonBuilder()
      .setCustomId(`edit_profile_${userId}`)
      .setLabel("Edit")
      .setStyle(ButtonStyle.Primary)
      .setEmoji("✏️");

    const discardButton = new ButtonBuilder()
      .setCustomId(`discard_profile_${userId}`)
      .setLabel("Discard")
      .setStyle(ButtonStyle.Danger)
      .setEmoji("🗑️");

    const controlRow = new ActionRowBuilder().addComponents(confirmButton, editButton, discardButton);
    
    // Combine social media buttons with control buttons
    const allComponents = [...socialMediaButtons, controlRow];

    const content = interaction.replied || interaction.deferred ? null : "**Final Profile Preview:**";
    
    if (interaction.replied || interaction.deferred) {
      await interaction.editReply({
        content: "**Final Profile Preview:**",
        embeds: [previewEmbed],
        components: allComponents
      });
    } else {
      await interaction.reply({
        content: "**Final Profile Preview:**",
        embeds: [previewEmbed],
        components: allComponents,
        flags: MessageFlags.Ephemeral
      });
    }
  },

  // Create profile embed
  createProfileEmbed(profileData, guild) {
    const embed = new EmbedBuilder()
      .setTitle(`<:musicArtist:1392267644450771166> Hiraya Records Artist: ${profileData.name}`)
      .setURL(profileData.profileLink)
      .setDescription(profileData.description)
      .setImage(profileData.largeImageUrl)
      .setThumbnail(profileData.thumbnailImageUrl)
      .setColor(config.embedColors.main)
      .setTimestamp();

    embed.setFooter({
      text: `${guild.name} Artist`,
      iconURL: guild.iconURL() || undefined
    });

    return embed;
  },

  // Create social media buttons
  createSocialMediaButtons(socialMediaLinks) {
    if (!socialMediaLinks || socialMediaLinks.length === 0) {
      return [];
    }

    const buttons = [];
    const rows = [];
    
    socialMediaLinks.forEach((link, index) => {
      if (index < 5) { // Discord allows max 5 buttons per row, and max 5 rows
        // Determine platform and emoji based on URL
        let label = `Link ${index + 1}`;
        let emoji = "🔗";
        
        if (link.includes("youtube.com") || link.includes("youtu.be")) {
          label = "YouTube";
          emoji = "<:youtube:1392268208949563432>";
        } else if (link.includes("instagram.com")) {
          label = "Instagram";
          emoji = "<:instagram:1392268262401900548>";
        } else if (link.includes("twitter.com") || link.includes("x.com")) {
          label = "Twitter/X";
          emoji = "<:Xtweet:1392269410563002469>";
        } else if (link.includes("facebook.com")) {
          label = "Facebook";
          emoji = "<:facebook:1392268339820236943>";
        } else if (link.includes("tiktok.com")) {
          label = "TikTok";
          emoji = "<:TikTok:1392268384367935518>";
        } else if (link.includes("spotify.com")) {
          label = "Spotify";
          emoji = "<:spotify:1392268421319753889>";
        } else if (link.includes("soundcloud.com")) {
          label = "SoundCloud";
          emoji = "<:soundcloud:1392268925776957460>";
        } else if (link.includes("discord.gg") || link.includes("discord.com")) {
          label = "Discord";
          emoji = "<:DiscordLogo:1392268985734795314>";
        }

        const button = new ButtonBuilder()
          .setLabel(label)
          .setURL(link)
          .setStyle(ButtonStyle.Link)
          .setEmoji(emoji);

        buttons.push(button);
      }
    });

    // Group buttons into rows (max 5 buttons per row)
    for (let i = 0; i < buttons.length; i += 5) {
      const rowButtons = buttons.slice(i, i + 5);
      const row = new ActionRowBuilder().addComponents(rowButtons);
      rows.push(row);
    }

    return rows;
  },

  // Handle confirm profile creation
  async handleConfirmProfile(interaction) {
    const userId = interaction.customId.split('_')[2];
    const profileData = interaction.client.tempProfiles?.get(userId);

    if (!profileData) {
      return interaction.reply({
        content: "❌ Profile data expired. Please start over.",
        flags: MessageFlags.Ephemeral
      });
    }

    try {
      // Check if this is an edit (profile already exists) or create (new profile)
      const existingProfile = await Artist.findOne({ userId: userId });
      
      if (existingProfile) {
        // Update existing profile
        existingProfile.name = profileData.name;
        existingProfile.profileLink = profileData.profileLink;
        existingProfile.description = profileData.description;
        existingProfile.largeImageUrl = profileData.largeImageUrl;
        existingProfile.thumbnailImageUrl = profileData.thumbnailImageUrl;
        existingProfile.socialMediaLinks = profileData.socialMediaLinks;
        
        await existingProfile.save();
        
        // Clean up temp data
        interaction.client.tempProfiles.delete(userId);

        const successEmbed = new EmbedBuilder()
          .setTitle("`✅` Artist Profile Updated!")
          .setDescription(`The artist profile has been successfully updated!`)
          .setColor(config.embedColors.success)
          .addFields(
            { name: "Artist Name", value: profileData.name, inline: true },
            { name: "Profile Link", value: `[View Profile](${profileData.profileLink})`, inline: true }
          )
          .setThumbnail(profileData.thumbnailImageUrl)
          .setTimestamp();

        await interaction.update({
          content: null,
          embeds: [successEmbed],
          components: []
        });

        logger.info(`Artist profile updated for user ${userId} by ${interaction.user.username}`);
        
      } else {
        // Create new profile
        const artistProfile = new Artist(profileData);
        await artistProfile.save();

        // Clean up temp data
        interaction.client.tempProfiles.delete(userId);

        const successEmbed = new EmbedBuilder()
          .setTitle("`✅` Artist Profile Created!")
          .setDescription(`The artist profile has been successfully created!`)
          .setColor(config.embedColors.success)
          .addFields(
            { name: "Artist Name", value: profileData.name, inline: true },
            { name: "Profile Link", value: `[View Profile](${profileData.profileLink})`, inline: true }
          )
          .setThumbnail(profileData.thumbnailImageUrl)
          .setTimestamp();

        await interaction.update({
          content: null,
          embeds: [successEmbed],
          components: []
        });

        logger.info(`Artist profile created for user ${userId} by ${interaction.user.username}`);
      }

    } catch (error) {
      logger.error("Error saving artist profile:", error);
      
      if (error.code === 11000) {
        return interaction.update({
          content: "`❌` This user already has an artist profile.",
          embeds: [],
          components: []
        });
      }

      return interaction.update({
        content: "`❌` An error occurred while saving the profile. Please try again.",
        embeds: [],
        components: []
      });
    }
  },

  // Handle edit profile
  async handleEditProfile(interaction) {
    const userId = interaction.customId.split('_')[2];
    
    // Get current profile data from temp storage or database
    let currentProfileData = interaction.client.tempProfiles?.get(userId);
    
    if (!currentProfileData) {
      // If no temp data, load from database
      try {
        const existingProfile = await Artist.findOne({ userId: userId });
        if (existingProfile) {
          currentProfileData = {
            userId: existingProfile.userId,
            name: existingProfile.name,
            profileLink: existingProfile.profileLink,
            description: existingProfile.description,
            largeImageUrl: existingProfile.largeImageUrl,
            thumbnailImageUrl: existingProfile.thumbnailImageUrl,
            socialMediaLinks: existingProfile.socialMediaLinks || []
          };
        } else {
          return interaction.reply({
            content: "❌ No profile data found to edit.",
            flags: MessageFlags.Ephemeral
          });
        }
      } catch (error) {
        logger.error("Error loading profile for edit:", error);
        return interaction.reply({
          content: "❌ An error occurred while loading profile data.",
          flags: MessageFlags.Ephemeral
        });
      }
    }

    // Create modal with current data pre-filled
    const modal = new ModalBuilder()
      .setCustomId(`artist_profile_modal_${userId}`)
      .setTitle("Edit Artist Profile");

    const nameInput = new TextInputBuilder()
      .setCustomId("artist_name")
      .setLabel("Artist Name")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Enter artist display name")
      .setValue(currentProfileData.name) // Pre-fill with current value
      .setRequired(true)
      .setMaxLength(50);

    const profileLinkInput = new TextInputBuilder()
      .setCustomId("profile_link")
      .setLabel("Profile Link")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("https://hiraya.website/profile/yourname")
      .setValue(currentProfileData.profileLink) // Pre-fill with current value
      .setRequired(true)
      .setMaxLength(200);

    const descriptionInput = new TextInputBuilder()
      .setCustomId("description")
      .setLabel("Description/Bio")
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("Brief intro or bio about the artist")
      .setValue(currentProfileData.description) // Pre-fill with current value
      .setRequired(true)
      .setMaxLength(500);

    const bannerImageInput = new TextInputBuilder()
      .setCustomId("banner_image_url")
      .setLabel("Banner/Artist Image URL")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Main banner or artist photo URL")
      .setValue(currentProfileData.largeImageUrl) // Pre-fill with current value
      .setRequired(true)
      .setMaxLength(300);

    const row1 = new ActionRowBuilder().addComponents(nameInput);
    const row2 = new ActionRowBuilder().addComponents(profileLinkInput);
    const row3 = new ActionRowBuilder().addComponents(descriptionInput);
    const row4 = new ActionRowBuilder().addComponents(bannerImageInput);

    modal.addComponents(row1, row2, row3, row4);
    
    // Store current data in temp storage for editing session
    if (!interaction.client.tempProfiles) {
      interaction.client.tempProfiles = new Map();
    }
    interaction.client.tempProfiles.set(userId, currentProfileData);
    
    await interaction.showModal(modal);
  },

  // Handle edit profile button click (from /artist edit command)
  async handleEditProfileButton(interaction) {
    const userId = interaction.customId.split('_')[3]; // edit_artist_profile_userId
    
    try {
      // Check permissions - user can edit their own profile, or admin can edit any profile
      const isAdmin = this.hasAdminRole(interaction.member);
      const isOwnProfile = userId === interaction.user.id;
      
      if (!isOwnProfile && !isAdmin) {
        return interaction.reply({
          content: "`🛑` You can only edit your own profile unless you're an admin.",
          flags: MessageFlags.Ephemeral
        });
      }

      // Fetch current profile from database
      const currentProfile = await Artist.findOne({ userId: userId });
      
      if (!currentProfile) {
        return interaction.reply({
          content: "❌ No artist profile found to edit.",
          flags: MessageFlags.Ephemeral
        });
      }

      // Get target user for modal title
      const targetUser = await interaction.client.users.fetch(userId);
      const modalTitle = isOwnProfile ? "Edit Artist Profile" : `Edit ${targetUser.displayName}'s Profile`;

      // Create modal pre-filled with current profile data
      const modal = new ModalBuilder()
        .setCustomId(`artist_profile_modal_${userId}`)
        .setTitle(modalTitle);

      const nameInput = new TextInputBuilder()
        .setCustomId("artist_name")
        .setLabel("Artist/Stage Name")
        .setStyle(TextInputStyle.Short)
        .setPlaceholder("Your artist or stage name")
        .setValue(currentProfile.name || "") // Pre-fill with current value (use 'name' field)
        .setRequired(true)
        .setMaxLength(50);

      const profileLinkInput = new TextInputBuilder()
        .setCustomId("profile_link")
        .setLabel("Profile Link")
        .setStyle(TextInputStyle.Short)
        .setPlaceholder("https://hiraya.website/profile/yourname")
        .setValue(currentProfile.profileLink || "") // Pre-fill with current value
        .setRequired(true)
        .setMaxLength(200);

      const descriptionInput = new TextInputBuilder()
        .setCustomId("description")
        .setLabel("Description/Bio")
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder("Brief intro or bio about the artist")
        .setValue(currentProfile.description || "") // Pre-fill with current value
        .setRequired(true)
        .setMaxLength(500);

      const bannerImageInput = new TextInputBuilder()
        .setCustomId("banner_image_url")
        .setLabel("Banner/Artist Image URL")
        .setStyle(TextInputStyle.Short)
        .setPlaceholder("Main banner or artist photo URL")
        .setValue(currentProfile.largeImageUrl || "") // Pre-fill with current value
        .setRequired(true)
        .setMaxLength(300);

      const row1 = new ActionRowBuilder().addComponents(nameInput);
      const row2 = new ActionRowBuilder().addComponents(profileLinkInput);
      const row3 = new ActionRowBuilder().addComponents(descriptionInput);
      const row4 = new ActionRowBuilder().addComponents(bannerImageInput);

      modal.addComponents(row1, row2, row3, row4);
      
      // Store current data in temp storage for editing session, including social links
      if (!interaction.client.tempProfiles) {
        interaction.client.tempProfiles = new Map();
      }
      
      const currentProfileData = {
        name: currentProfile.name, // Use 'name' field consistently
        profileLink: currentProfile.profileLink,
        description: currentProfile.description,
        largeImageUrl: currentProfile.largeImageUrl,
        socialMediaLinks: currentProfile.socialMediaLinks || [],
        isEditing: true // Flag to indicate this is an edit session
      };
      
      interaction.client.tempProfiles.set(userId, currentProfileData);
      
      await interaction.showModal(modal);
      
    } catch (error) {
      logger.error("Error in handleEditProfileButton:", error);
      await interaction.reply({
        content: "❌ An error occurred while preparing the edit form.",
        flags: MessageFlags.Ephemeral
      });
    }
  },

  // Handle discard profile
  async handleDiscardProfile(interaction) {
    const userId = interaction.customId.split('_')[2];
    
    // Clean up temp data
    if (interaction.client.tempProfiles) {
      interaction.client.tempProfiles.delete(userId);
    }

    await interaction.update({
      content: "`🗑️` Profile creation cancelled.",
      embeds: [],
      components: []
    });
  },

  // Skip social media
  async handleSkipSocial(interaction) {
    const userId = interaction.customId.split('_')[2];
    const tempProfileData = interaction.client.tempProfiles?.get(userId);

    if (!tempProfileData) {
      return interaction.reply({
        content: "❌ Profile data expired. Please start over.",
        flags: MessageFlags.Ephemeral
      });
    }

    await this.showFinalPreview(interaction, userId, tempProfileData);
  },

  // VIEW COMMAND HANDLERS
  async handleViewCommand(interaction, artistName = null) {
    if (artistName) {
      await this.viewSpecificArtist(interaction, artistName);
    } else {
      await this.showArtistMenu(interaction);
    }
  },

  async handleViewCommandPrefix(message, artistName = null) {
    if (artistName) {
      await this.viewSpecificArtistPrefix(message, artistName);
    } else {
      await this.showArtistMenuPrefix(message);
    }
  },

  // Show artist selection menu
  async showArtistMenu(interaction) {
    try {
      const artists = await Artist.find({}).sort({ name: 1 }).limit(25);

      if (artists.length === 0) {
        return interaction.reply({
          content: "❌ No artist profiles found.",
          flags: MessageFlags.Ephemeral
        });
      }

      const options = artists.map(artist => 
        new StringSelectMenuOptionBuilder()
          .setLabel(artist.name)
          .setDescription(`View ${artist.name}'s profile`)
          .setValue(`view_artist_${artist.userId}`)
          .setEmoji("1392267644450771166")
      );

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("artist_select_menu")
        .setPlaceholder("Select an artist to view their profile")
        .addOptions(options);

      const row = new ActionRowBuilder().addComponents(selectMenu);

      const embed = new EmbedBuilder()
        .setTitle("<:musicArtist:1392267644450771166> Artist Profiles")
        .setDescription(`Found ${artists.length} artist${artists.length === 1 ? '' : 's'}. Select one to view their profile.`)
        .setColor(config.embedColors.main);

      await interaction.reply({
        embeds: [embed],
        components: [row]
      });

    } catch (error) {
      logger.error("Error fetching artists:", error);
      await interaction.reply({
        content: "❌ An error occurred while fetching artist profiles.",
        flags: MessageFlags.Ephemeral
      });
    }
  },

  async showArtistMenuPrefix(message) {
    try {
      const artists = await Artist.find({}).sort({ name: 1 }).limit(25);

      if (artists.length === 0) {
        return message.channel.send("❌ No artist profiles found.");
      }

      const options = artists.map(artist => 
        new StringSelectMenuOptionBuilder()
          .setLabel(artist.name)
          .setDescription(`View ${artist.name}'s profile`)
          .setValue(`view_artist_${artist.userId}`)
          .setEmoji("1392267644450771166")
      );

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("artist_select_menu")
        .setPlaceholder("Select an artist to view their profile")
        .addOptions(options);

      const row = new ActionRowBuilder().addComponents(selectMenu);

      const embed = new EmbedBuilder()
        .setTitle("<:musicArtist:1392267644450771166> Artist Profiles")
        .setDescription(`Found ${artists.length} artist${artists.length === 1 ? '' : 's'}. Select one to view their profile.`)
        .setColor(config.embedColors.main);

      await message.channel.send({
        embeds: [embed],
        components: [row]
      });

    } catch (error) {
      logger.error("Error fetching artists:", error);
      await message.channel.send("❌ An error occurred while fetching artist profiles.");
    }
  },

  // Handle artist selection from menu
  async handleArtistSelection(interaction) {
    const userId = interaction.values[0].split('_')[2];
    await this.displayArtistProfile(interaction, userId);
  },

  // Handle edit artist selection from admin menu
  async handleEditArtistSelection(interaction) {
    const userId = interaction.values[0].split('_')[2]; // edit_artist_userId
    
    try {
      const artistProfile = await Artist.findOne({ userId: userId });
      
      if (!artistProfile) {
        return interaction.update({
          content: "❌ Artist profile not found.",
          embeds: [],
          components: []
        });
      }

      const targetUser = await interaction.client.users.fetch(userId);
      
      const embed = new EmbedBuilder()
        .setTitle("`✏️` Edit Artist Profile")
        .setDescription(`Click the button below to edit ${targetUser.displayName}'s artist profile.`)
        .setColor(config.embedColors.main)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
          { name: "Current Artist Name", value: artistProfile.name, inline: true },
          { name: "Current Profile Link", value: `[View Profile](${artistProfile.profileLink})`, inline: true }
        )
        .setTimestamp();

      const button = new ButtonBuilder()
        .setCustomId(`edit_artist_profile_${userId}`)
        .setLabel(`Edit ${targetUser.displayName}'s Profile`)
        .setStyle(ButtonStyle.Primary)
        .setEmoji("✏️");

      const row = new ActionRowBuilder().addComponents(button);

      await interaction.update({
        content: null,
        embeds: [embed],
        components: [row]
      });

    } catch (error) {
      logger.error("Error handling edit artist selection:", error);
      await interaction.update({
        content: "❌ An error occurred while fetching the artist profile.",
        embeds: [],
        components: []
      });
    }
  },

  // Display specific artist profile
  async displayArtistProfile(interaction, userId) {
    try {
      const artistProfile = await Artist.findOne({ userId: userId });

      if (!artistProfile) {
        return interaction.update({
          content: "❌ Artist profile not found.",
          embeds: [],
          components: []
        });
      }

      const profileEmbed = this.createProfileEmbed(artistProfile, interaction.guild);
      const socialMediaButtons = this.createSocialMediaButtons(artistProfile.socialMediaLinks);

      // Add user info to footer
      try {
        const user = await interaction.client.users.fetch(artistProfile.userId);
        profileEmbed.setFooter({
          text: `${interaction.guild.name} Artist • ${user.username}`,
          iconURL: interaction.guild.iconURL() || undefined
        });
      } catch (error) {
        logger.warn("Could not fetch user for profile footer:", error);
      }

      await interaction.update({
        content: null,
        embeds: [profileEmbed],
        components: socialMediaButtons
      });

    } catch (error) {
      logger.error("Error displaying artist profile:", error);
      await interaction.update({
        content: "❌ An error occurred while fetching the artist profile.",
        embeds: [],
        components: []
      });
    }
  },

  // View specific artist by name
  async viewSpecificArtist(interaction, artistName) {
    try {
      const artistProfile = await Artist.findOne({
        name: { $regex: new RegExp(artistName, 'i') }
      });

      if (!artistProfile) {
        return interaction.reply({
          content: `❌ No artist profile found with the name "${artistName}".`,
          flags: MessageFlags.Ephemeral
        });
      }

      const profileEmbed = this.createProfileEmbed(artistProfile, interaction.guild);
      const socialMediaButtons = this.createSocialMediaButtons(artistProfile.socialMediaLinks);

      try {
        const user = await interaction.client.users.fetch(artistProfile.userId);
        profileEmbed.setFooter({
          text: `${interaction.guild.name} Artist • ${user.username}`,
          iconURL: interaction.guild.iconURL() || undefined
        });
      } catch (error) {
        logger.warn("Could not fetch user for profile footer:", error);
      }

      await interaction.reply({ 
        embeds: [profileEmbed], 
        components: socialMediaButtons 
      });

    } catch (error) {
      logger.error("Error viewing specific artist:", error);
      await interaction.reply({
        content: "❌ An error occurred while fetching the artist profile.",
        flags: MessageFlags.Ephemeral
      });
    }
  },

  async viewSpecificArtistPrefix(message, artistName) {
    try {
      const artistProfile = await Artist.findOne({
        name: { $regex: new RegExp(artistName, 'i') }
      });

      if (!artistProfile) {
        return message.channel.send(`❌ No artist profile found with the name "${artistName}".`);
      }

      const profileEmbed = this.createProfileEmbed(artistProfile, message.guild);
      const socialMediaButtons = this.createSocialMediaButtons(artistProfile.socialMediaLinks);

      try {
        const user = await message.client.users.fetch(artistProfile.userId);
        profileEmbed.setFooter({
          text: `${message.guild.name} Artist • ${user.username}`,
          iconURL: message.guild.iconURL() || undefined
        });
      } catch (error) {
        logger.warn("Could not fetch user for profile footer:", error);
      }

      await message.channel.send({ 
        embeds: [profileEmbed], 
        components: socialMediaButtons 
      });

    } catch (error) {
      logger.error("Error viewing specific artist:", error);
      await message.channel.send("❌ An error occurred while fetching the artist profile.");
    }
  },

  // EDIT COMMAND HANDLERS
  async handleEditCommand(interaction, targetUser = null) {
    try {
      const isAdmin = this.hasAdminRole(interaction.member);
      
      // Check permissions for admin edit
      if (targetUser && !isAdmin) {
        return interaction.reply({
          content: "`🛑` Only admins can edit profiles for other users.",
          flags: MessageFlags.Ephemeral
        });
      }

      // If admin wants to edit someone else's profile
      if (targetUser && isAdmin) {
        const targetProfile = await Artist.findOne({ userId: targetUser.id });
        
        if (!targetProfile) {
          return interaction.reply({
            content: `❌ ${targetUser.displayName} doesn't have an artist profile to edit.`,
            flags: MessageFlags.Ephemeral
          });
        }

        const embed = new EmbedBuilder()
          .setTitle("`✏️` Edit Artist Profile")
          .setDescription(`Click the button below to edit ${targetUser.displayName}'s artist profile.`)
          .setColor(config.embedColors.main)
          .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
          .addFields(
            { name: "Current Artist Name", value: targetProfile.name, inline: true },
            { name: "Current Profile Link", value: `[View Profile](${targetProfile.profileLink})`, inline: true }
          )
          .setTimestamp();

        const button = new ButtonBuilder()
          .setCustomId(`edit_artist_profile_${targetUser.id}`)
          .setLabel(`Edit ${targetUser.displayName}'s Profile`)
          .setStyle(ButtonStyle.Primary)
          .setEmoji("✏️");

        const row = new ActionRowBuilder().addComponents(button);

        await interaction.reply({
          embeds: [embed],
          components: [row],
          flags: MessageFlags.Ephemeral
        });
        
        return;
      }

      // Regular user editing their own profile
      const artistProfile = await Artist.findOne({ userId: interaction.user.id });

      if (!artistProfile) {
        return interaction.reply({
          content: "❌ You don't have an artist profile to edit. Use `/artist create` first.",
          flags: MessageFlags.Ephemeral
        });
      }

      const embed = new EmbedBuilder()
        .setTitle("`✏️` Edit Artist Profile")
        .setDescription("Click the button below to edit your artist profile.")
        .setColor(config.embedColors.main)
        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
          { name: "Current Artist Name", value: artistProfile.name, inline: true },
          { name: "Current Profile Link", value: `[View Profile](${artistProfile.profileLink})`, inline: true }
        )
        .setTimestamp();

      const button = new ButtonBuilder()
        .setCustomId(`edit_artist_profile_${interaction.user.id}`)
        .setLabel("Edit Artist Profile")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("✏️");

      const row = new ActionRowBuilder().addComponents(button);

      await interaction.reply({
        embeds: [embed],
        components: [row],
        flags: MessageFlags.Ephemeral
      });

    } catch (error) {
      logger.error("Error in edit command:", error);
      await interaction.reply({
        content: "❌ An error occurred while fetching the profile.",
        flags: MessageFlags.Ephemeral
      });
    }
  },

  async handleEditCommandPrefix(message, targetUser = null) {
    try {
      const isAdmin = this.hasAdminRole(message.member);
      
      // Check permissions for admin edit
      if (targetUser && !isAdmin) {
        return message.channel.send("`🛑` Only admins can edit profiles for other users.");
      }

      // If admin uses edit without mentioning a user, show list of all artist profiles
      if (!targetUser && isAdmin) {
        try {
          const allArtists = await Artist.find({}).sort({ name: 1 }).limit(25);
          
          if (allArtists.length === 0) {
            return message.channel.send("❌ No artist profiles found to edit.");
          }

          const options = allArtists.map(artist => 
            new StringSelectMenuOptionBuilder()
              .setLabel(artist.name)
              .setDescription(`Edit ${artist.name}'s profile`)
              .setValue(`edit_artist_${artist.userId}`)
              .setEmoji("✏️")
          );

          const selectMenu = new StringSelectMenuBuilder()
            .setCustomId("edit_artist_select_menu")
            .setPlaceholder("Select an artist profile to edit")
            .addOptions(options);

          const row = new ActionRowBuilder().addComponents(selectMenu);

          const embed = new EmbedBuilder()
            .setTitle("<:musicArtist:1392267644450771166> Edit Artist Profiles")
            .setDescription(`Found ${allArtists.length} artist profile${allArtists.length === 1 ? '' : 's'}. Select one to edit.`)
            .setColor(config.embedColors.main);

          return message.channel.send({
            embeds: [embed],
            components: [row]
          });

        } catch (error) {
          logger.error("Error fetching artists for admin edit:", error);
          return message.channel.send("❌ An error occurred while fetching artist profiles.");
        }
      }

      // Regular user editing their own profile
      const artistProfile = await Artist.findOne({ userId: message.author.id });

      if (!artistProfile) {
        return message.channel.send("❌ You don't have an artist profile to edit. Use `?artist create` first.");
      }

      const embed = new EmbedBuilder()
        .setTitle("`✏️` Edit Artist Profile")
        .setDescription("Click the button below to edit your artist profile.")
        .setColor(config.embedColors.main)
        .setThumbnail(message.author.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
          { name: "Current Artist Name", value: artistProfile.name, inline: true },
          { name: "Current Profile Link", value: `[View Profile](${artistProfile.profileLink})`, inline: true }
        )
        .setTimestamp();

      const button = new ButtonBuilder()
        .setCustomId(`edit_artist_profile_${message.author.id}`)
        .setLabel("Edit Artist Profile")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("✏️");

      const row = new ActionRowBuilder().addComponents(button);

      await message.channel.send({
        embeds: [embed],
        components: [row]
      });

    } catch (error) {
      logger.error("Error in edit command:", error);
      await message.channel.send("❌ An error occurred while fetching your profile.");
    }
  },

  // Handle show social modal button
  async handleShowSocialModal(interaction) {
    const parts = interaction.customId.split('_');
    const userId = parts[3];
    const count = parseInt(parts[4]);

    // Create modal with specified number of inputs
    const modal = new ModalBuilder()
      .setCustomId(`social_links_${userId}`)
      .setTitle(`Add ${count} Social Media Links`);

    for (let i = 1; i <= count; i++) {
      const linkInput = new TextInputBuilder()
        .setCustomId(`social_link_${i}`)
        .setLabel(`Social Media Link ${i}`)
        .setStyle(TextInputStyle.Short)
        .setPlaceholder(`https://platform.com/username`)
        .setRequired(true)
        .setMaxLength(200);

      const row = new ActionRowBuilder().addComponents(linkInput);
      modal.addComponents(row);
    }

    await interaction.showModal(modal);
  },
};
