const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  token: process.env.BOT_TOKEN,
  prefix: process.env.PREFIX,
  mongoURI: process.env.MONGO_URI,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  port: process.env.PORT,
  developerId: process.env.DEVELOPER_ID,
  naig: ["972429739765665802"],
  bannerUrl: process.env.BANNER_URL,
  embedColors: {
    main: "#1ad1bf",
    success: "#83D986", //success color
    error: "#D98383", //error color
    info: "#8783D9",  //info color
    highlight: "#83D9D9", //highlight color
    muted: "#D9D9D9", //muted color
    yellow: "#D9CE83", //warning color
  },
  karaoke: {
    modRoleIds: ["945096031287279646", "931289029880709170"], // Multiple moderator roles
    channelId: "1392063118041153536",
    voiceChannelId: "1392063196025851974",
    embedColor: "#1ad1bf"
  },
  artist: {
    adminRoleIds: ["945096031287279646", "931289029880709170"], // Admin roles that can create profiles for others
    artistRoleNames: ["artist", "@ARTIST"], // Artist role names
    maxSocialLinks: 5 // Maximum social media links
  }
};