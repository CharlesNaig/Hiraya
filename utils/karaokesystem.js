
/**
 * Karaoke System Initializer
 * 
 * This file initializes the karaoke system by setting up
 * the voice state handler and auto-progression system.
 */

const KaraokeUtils = require("./karaokeUtils");
const logger = require("./logger");

function initializeKaraokeSystem(client) {
  try {
    const karaokeUtils = new KaraokeUtils(client);
    karaokeUtils.init();
    logger.success("Karaoke system has been initialized successfully");
  } catch (error) {
    logger.error("Failed to initialize karaoke system:", error);
  }
}

module.exports = { initializeKaraokeSystem };
