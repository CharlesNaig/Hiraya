# 🎤 Hiraya Bot Documentation

## Table of Contents

- [🎵 Karaoke Queue System](#-karaoke-queue-system)
- [🎨 Artist Profile System](#-artist-profile-system)
- [⚙️ Configuration & Permissions](#️-configuration--permissions)

---

## 🎵 Karaoke Queue System

The karaoke queue system allows users to join a singing queue and moderators to manage the flow of performers.

### 📋 Prerequisites

- Users must be in a voice channel to join the queue
- Moderators need specific roles or "Manage Channels" permission to control the queue

### 🎯 Basic User Commands

#### **Join the Queue**

```
/joinqueue
?joinqueue
```

**What it does:** Adds you to the karaoke queue
**Requirements:** Must be in a voice channel
**Example Output:**

```
✅ Queue Joined
@YourName has joined the queue!
Position: #3 in queue
Total in queue: 3
```

#### **Leave the Queue**

```
/leavequeue
?leavequeue
```

**What it does:** Removes you from the karaoke queue
**Example Output:**

```
❌ Left Queue
@YourName has left the queue.
Total in queue: 2
```

#### **View Current Queue**

```
/showqueue
?showqueue
```

**What it does:** Shows the current queue status and performers
**Example Output (when started):**

```
🎤 Karaoke Queue - STARTED

🎤 Up Now!          ⏭️ Up Next!         3️⃣ #3
@CurrentSinger     @NextSinger        @ThirdSinger

                    and 5 people left in the queue
```

**Example Output (when not started):**

```
🎤 Karaoke Queue - NOT STARTED
Queue has 6 members but hasn't been started yet.

📝 Queue List:
1. @User1
2. @User2
3. @User3
4. @User4
5. @User5
...and 1 more
```

### 🔧 Moderator Commands

#### **Start the Queue**

```
/startqueue
?startqueue
```

**What it does:** Officially starts the karaoke session
**Requirements:** Moderator permissions, at least 1 person in queue
**Example Output:**

```
🎤 Queue Started
Queue has been started!

Current performer: @FirstSinger
Total in queue: 5
```

#### **Move to Next Performer**

```
/nextqueue
?nextqueue
?nq
?next
```

**What it does:** Moves to the next person in queue and pings them
**Example Output:**

```
Queue Progress
@PreviousSinger has finished their turn.

🎤 Up Now!          ⏭️ Up Next!         3️⃣ #3
@NewCurrent        @NextPerson        @ThirdPerson

                    and 3 people left in the queue
```

*Note: The new current performer also receives a ping message that auto-deletes after 3 seconds*

#### **Add Someone to Queue**

```
/addqueue @user
?addqueue @user
```

**What it does:** Adds a specified user to the queue
**Example:**

```
/addqueue @JohnDoe
```

#### **Remove Someone from Queue**

```
/removequeue @user
?removequeue @user
```

**What it does:** Removes a specified user from the queue

#### **Move User Position**

```
/movequeue @user 3
?movequeue @user 3
```

**What it does:** Moves a user to a specific position in the queue

#### **Shuffle Queue**

```
/shufflequeue
?shufflequeue
```

**What it does:** Randomly shuffles the order of people in queue

#### **Lock/Unlock Queue**

```
/lockqueue
?lockqueue
```

**What it does:** Prevents new users from joining the queue

#### **Clear Queue**

```
/clearqueue
?clearqueue
```

**What it does:** Removes all users from queue and resets the system
**Example Output:**

```
🗑️ Queue Cleared
The karaoke queue has been cleared and reset.
```

### 🔄 Auto-Management Features

#### **Auto-Skip Absent Users**

- If a user is not in a voice channel when it's their turn, they are automatically skipped
- The system moves to the next person and notifies the channel

#### **Auto-Close Empty Queue**

- If the queue becomes empty for 30 minutes, it automatically closes
- A notification is sent when this happens

#### **Voice Channel Enforcement**

- Users are automatically removed from queue if they leave the voice channel
- Users must be in a voice channel to join

---

## 🎨 Artist Profile System

The artist profile system allows artists to create detailed profiles with social media links and showcase their work.

### 👥 Who Can Use Artist Profiles

- **Artists:** Users with the "Artist" role can create their own profiles
- **Admins:** Can create profiles for any user
- **Anyone:** Can view existing artist profiles

### 🎯 Creating an Artist Profile

#### **Step 1: Start Profile Creation**

```
/artist create
?artist create
```

**Admin creating for someone else:**

```
/artist create user:@SomeArtist
```

#### **Step 2: Click the Button**

You'll see an embed with a "Create Artist Profile" button. Click it to open the creation form.

#### **Step 3: Fill Out the Modal**

A form will appear with these fields:

- **Artist Name:** Your display name (max 50 characters)
- **Profile Link:** Your website/profile URL
- **Description/Bio:** Brief intro about yourself (max 500 characters)
- **Banner/Artist Image URL:** Main image for your profile

**Example:**

```
Artist Name: DJ Melody
Profile Link: https://hiraya.website/profile/djmelody
Description: Electronic music producer and DJ specializing in progressive house and ambient sounds. Performing for 5+ years across various venues.
Banner Image URL: https://i.imgur.com/artistbanner.jpg
```

#### **Step 4: Add Social Media (Optional)**

After submitting the main form, you'll be asked if you want to add social media links.

**Option A: Add Social Media**

1. Click "Add Social Media Links"
2. Choose how many links (1-5)
3. Click the button to open the links form
4. Enter your social media URLs

**Supported Platforms (with auto-detection):**

- 📺 YouTube
- 📷 Instagram  
- 🐦 Twitter/X
- 📘 Facebook
- 🎵 TikTok
- 🎶 Spotify
- 🔊 SoundCloud
- 💬 Discord

**Example Social Links:**

```
Social Media Link 1: https://youtube.com/@djmelody
Social Media Link 2: https://instagram.com/djmelody_official
Social Media Link 3: https://spotify.com/artist/djmelody
```

**Option B: Skip Social Media**
Click "Skip Social Media" to proceed without social links.

#### **Step 5: Preview and Confirm**

You'll see a final preview of your profile with three options:

- **✅ Confirm:** Save the profile to the database
- **✏️ Edit:** Make changes to the profile
- **🗑️ Discard:** Cancel profile creation

### 📖 Viewing Artist Profiles

#### **View All Artists**

```
/artist view
?artist
```

**What it shows:** A dropdown menu with all available artists

#### **View Specific Artist**

```
/artist view name:DJ Melody
?artist DJ Melody
```

**What it shows:** The full profile for that specific artist

**Example Profile Display:**

```
🎨 Hiraya Records Artist: DJ Melody
[Profile Link: https://hiraya.website/profile/djmelody]

Electronic music producer and DJ specializing in progressive house and ambient sounds. 
Performing for 5+ years across various venues.

[Large banner image displayed]
[Discord avatar as thumbnail]

[YouTube] [Instagram] [Spotify] [SoundCloud] [Discord]
                    (Clickable social media buttons)

Footer: ServerName Artist • djmelody_user
```

### ✏️ Editing Your Artist Profile

#### **Edit Your Profile**

```
/artist edit
?artist edit
```

**What happens:**

1. Opens the same modal as creation, but pre-filled with your current data
2. All changes are stored temporarily until you confirm
3. You can preview, edit multiple times, or discard changes
4. Only saves to database when you click "Confirm"

### 🔧 Admin Features

#### **Create Profile for Others**

```
/artist create user:@SomeUser
```

**Requirements:** Admin role configured in bot settings

#### **View/Edit Any Profile**

Admins can use the edit button on any profile preview to modify other users' profiles.

### 🎨 Profile Features

#### **Rich Embeds**

- Custom title with artist name and link
- Large banner image
- Discord avatar thumbnail
- Professional embed styling
- Server branding in footer

#### **Smart Social Media Buttons**

- Auto-detects platform from URL
- Uses appropriate platform emojis/icons
- Direct clickable links
- Supports up to 5 social media platforms

#### **Temporary Memory System**

- All edits stored in memory until confirmed
- Can make multiple changes before saving
- Safe edit/preview/discard workflow
- Prevents accidental data loss

---

## ⚙️ Configuration & Permissions

### 🎤 Karaoke Permissions

**Moderator Access (can control queue):**

- Users with configured moderator roles
- Users with "Manage Channels" permission

**User Access (can join queue):**

- Any server member in a voice channel

### 🎨 Artist Profile Permissions

**Profile Creation:**

- Users with "Artist" role (configured)
- Users with admin roles (configured)

**Profile Viewing:**

- Anyone can view existing profiles

**Profile Editing:**

- Artists can edit their own profiles
- Admins can edit any profile

### 📝 Configuration Files

**Karaoke Settings:** `config/config.js`

```javascript
karaoke: {
  moderatorRoleIds: ["role_id_1", "role_id_2"]
}
```

**Artist Settings:** `config/config.js`

```javascript
artist: {
  adminRoleIds: ["admin_role_id_1", "admin_role_id_2"],
  artistRoleNames: ["Artist", "Musician", "Creator"]
}
```

### 🔒 Auto-Safety Features

#### **Karaoke Queue**

- Voice channel requirement enforcement
- Auto-removal of disconnected users
- Queue auto-close after 30 minutes empty
- Moderator-only sensitive commands

#### **Artist Profiles**

- URL validation for all links
- Permission checks for creation/editing
- Temporary data protection
- Proper error handling and cleanup

---

## 🆘 Troubleshooting

### Common Karaoke Issues

**"You must be in a voice channel"**

- Join any voice channel in the server before using `/joinqueue`

**"Queue hasn't been started yet"**

- A moderator needs to use `/startqueue` before progression commands work

**"You don't have permission"**

- Check if you have the required moderator roles or "Manage Channels" permission

### Common Artist Profile Issues

**"You need the Artist role"**

- Contact an admin to get the Artist role or have them create your profile

**"Profile data expired"**

- The creation session timed out - start over with `/artist create`

**"Invalid URL" errors**

- Ensure all URLs start with `http://` or `https://`

---

## 📞 Support

For additional help or feature requests, contact the server administrators or check the bot's help command:

```
/help
?help
```

---

*This documentation covers all features available in the Hiraya Bot's karaoke and artist profile systems. Keep this guide handy for reference!*
