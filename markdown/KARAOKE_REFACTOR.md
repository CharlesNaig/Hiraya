# Karaoke System Refactor

This document outlines the refactoring of the karaoke system into a modular, maintainable structure.

## File Structure

### Configuration
- `config/config.js` - Updated with karaoke configuration including role IDs, channel IDs, and embed colors

### Database Schema
- `schema/queue.js` - Mongoose schema for karaoke queue with methods for queue management

### Utilities
- `utils/karaokeUtils.js` - Core karaoke utilities including voice state handling and auto-progression
- `karaokesystem.js` - Simple initializer for the karaoke system

### Commands (Hybrid - Prefix & Slash)
All commands in `commands/karaoke/` support both prefix and slash command usage:

#### User Commands
- `joinqueue.js` - Join the karaoke queue (aliases: `jq`, `joinqueue`)
- `leavequeue.js` - Leave the karaoke queue (aliases: `lq`, `leavequeue`)
- `showqueue.js` - Show current queue status (aliases: `sq`, `showqueue`)

#### Moderator Commands
- `addqueue.js` - Add users to queue (aliases: `aq`, `addqueue`)
- `removequeue.js` - Remove users from queue (aliases: `rq`, `removequeue`)
- `clearqueue.js` - Clear entire queue (aliases: `cq`, `clearqueue`)
- `lockqueue.js` - Lock/unlock queue (aliases: `lkq`, `lockqueue`)
- `movequeue.js` - Move user to specific position (aliases: `mvq`, `movequeue`)
- `nextqueue.js` - Progress to next performer (aliases: `nq`, `nextqueue`)
- `shufflequeue.js` - Shuffle queue randomly (aliases: `shq`, `shufflequeue`)

## Features

### Hybrid Command System
- Commands work with both prefix (`?jq`) and slash commands (`/joinqueue`)
- Each command file contains both `execute` (slash) and `prefixExecute` (prefix) methods
- Automatic alias detection for prefix commands

### Auto-Progression System
- Automatically pings next performer when ready
- Skips users who leave voice channels
- One-time ping system prevents spam

### Voice State Integration
- Automatically removes users from queue when they leave karaoke voice channel
- Moves users to karaoke channel when it's their turn

### Permission System
- Moderator-only commands require specific role
- User commands available to everyone
- Queue lock system for moderator control

## Configuration

Update `config/config.js` with your server's settings:

```javascript
karaoke: {
  modRoleId: "YOUR_MOD_ROLE_ID",
  channelId: "YOUR_TEXT_CHANNEL_ID", 
  voiceChannelId: "YOUR_VOICE_CHANNEL_ID",
  embedColor: "#DFC59C"
}
```

## Usage

### For Users
- `/joinqueue` or `?jq` - Join the queue
- `/leavequeue` or `?lq` - Leave the queue  
- `/showqueue` or `?sq` - View queue (DM for non-mods)

### For Moderators
- `/addqueue @user1 @user2` or `?aq @user1 @user2` - Add users
- `/removequeue @user` or `?rq @user` - Remove users
- `/nextqueue` or `?nq` - Progress queue
- `/clearqueue` or `?cq` - Clear queue
- `/lockqueue` or `?lkq` - Toggle queue lock
- `/movequeue @user 3` or `?mvq @user 3` - Move to position
- `/shufflequeue` or `?shq` - Shuffle queue

## Deployment

Run the deployment script to register slash commands:
```bash
node utils/deploy-commands.js
```

The system will automatically initialize when the bot starts.
