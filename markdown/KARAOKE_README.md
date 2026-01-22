# 🎤 Karaoke Queue System

A comprehensive karaoke queue management system with both slash commands and prefix commands support.

## 🏁 Event Commands

### Event Hoster Commands (Moderator Only)

These commands require one of the configured moderator roles:

- **`.addqueue`** / `/addqueue` - Add people to the queue. Bypasses locked queue
  - Usage: `.addqueue @user1 @user2 @user3` (up to 5 users)
  - Slash: `/addqueue user1:@user1 user2:@user2`

- **`.clearqueue`** / `/clearqueue` - Clear the entire event queue
  - Usage: `.clearqueue`
  - Slash: `/clearqueue`

- **`.lockqueue`** / `/lockqueue` - Lock or unlock people from joining the event queue
  - Usage: `.lockqueue` (toggles) or `.lockqueue true/false`
  - Slash: `/lockqueue locked:true/false`

- **`.movequeue`** / `/movequeue` - Move a user to a certain position in the queue
  - Usage: `.movequeue @user 3`
  - Slash: `/movequeue user:@user position:3`

- **`.nextqueue`** / `/nextqueue` - Move on to the next person in the queue
  - Usage: `.nextqueue`
  - Slash: `/nextqueue`
  - **Note**: Pings the next user and auto-deletes the ping after 3 seconds

- **`.removequeue`** / `/removequeue` - Remove people from the queue. Bypasses locked queue
  - Usage: `.removequeue @user1 @user2`
  - Slash: `/removequeue user1:@user1 user2:@user2`

- **`.shufflequeue`** / `/shufflequeue` - Shuffle the queue randomly
  - Usage: `.shufflequeue`
  - Slash: `/shufflequeue`

### User Commands

- **`.joinqueue`** / `/joinqueue` - Join the queue for an event
  - Usage: `.joinqueue`
  - Slash: `/joinqueue`
  - **Restrictions**: Must be in a voice channel, queue must not be locked

- **`.leavequeue`** / `/leavequeue` - Leave the event queue
  - Usage: `.leavequeue`
  - Slash: `/leavequeue`

- **`.showqueue`** / `/showqueue` - Check the people that are in the queue
  - Usage: `.showqueue`
  - Slash: `/showqueue`
  - **Behavior**: 
    - Moderators: Shows in chat
    - Users: Sends via DM

- **`.startqueue`** / `/startqueue` - Join the queue for an event (alias for joinqueue)
  - Usage: `.startqueue`
  - Slash: `/startqueue`
  - **Restrictions**: Same as joinqueue

## 🎯 Key Features

### Auto-Progression System
- Automatically pings the next user in queue
- Pings are deleted after 3 seconds
- Users not in voice channels are automatically skipped
- One-time ping per user to prevent spam

### Queue Restrictions
- **Voice Channel Requirement**: Users must be in a voice channel to join
- **Lock System**: Moderators can lock/unlock queue to prevent new joins
- **Auto-Skip**: Users not in voice are automatically removed from queue

### Hybrid Command System
- Full support for both slash commands (`/command`) and prefix commands (`.command`)
- Multiple aliases per command for convenience
- Consistent behavior across both command types

### Permission System
- Multiple moderator roles supported
- Role-based access control for administrative commands
- User-friendly error messages for permission denied

## ⚙️ Configuration

The karaoke system uses the following configuration in `config/config.js`:

```javascript
karaoke: {
  modRoleIds: ["ROLE_ID_1", "ROLE_ID_2", "ROLE_ID_3"], // Multiple moderator roles
  channelId: "CHANNEL_ID", // Text channel for queue messages
  voiceChannelId: "VOICE_CHANNEL_ID", // Voice channel for karaoke
  embedColor: "#1ad1bf" // Color for embeds
}
```

## 📁 File Structure

```
commands/
└── karaoke/
    ├── addqueue.js
    ├── clearqueue.js
    ├── joinqueue.js
    ├── leavequeue.js
    ├── lockqueue.js
    ├── movequeue.js
    ├── nextqueue.js
    ├── removequeue.js
    ├── shufflequeue.js
    ├── showqueue.js
    └── startqueue.js

utils/
└── karaokeUtils.js

schema/
└── queue.js
```

## 🚀 Setup

1. Configure moderator role IDs in `config/config.js`
2. Set up the karaoke text and voice channel IDs
3. Initialize the karaoke system in your main bot file:

```javascript
const { initializeKaraokeSystem } = require("./karaokesystem");
initializeKaraokeSystem(client);
```

4. Deploy slash commands using your deployment script
5. The system will automatically handle both prefix and slash commands

## 🔄 Auto-Features

- **Voice State Monitoring**: Automatically removes users who leave voice channels
- **Queue Progression**: Smart ping system for next performers
- **Database Persistence**: All queue data is stored in MongoDB
- **Error Handling**: Comprehensive error handling and user feedback