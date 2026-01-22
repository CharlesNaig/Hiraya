const mongoose = require("mongoose");
const { Schema, model } = mongoose;

// Karaoke Queue Schema with proper indexing and additional fields
const queueSchema = new Schema({
  guildId: { type: String, required: true, unique: true, index: true },
  queue: [
    {
      type: String,
      validate: {
        validator: function (v) {
          return /^\d{17,19}$/.test(v); // Discord user ID validation
        },
        message: "Invalid Discord user ID",
      },
    },
  ],
  locked: { type: Boolean, default: false },
  started: { type: Boolean, default: false }, // Track if queue has been started
  lastEmptyTime: { type: Date, default: null }, // Track when queue became empty
  currentPerformer: { type: String, default: null },
  lastPerformerPing: { type: Date, default: null },
  lastPingedUser: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Update the updatedAt field on save
queueSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// Add methods to the schema
queueSchema.methods.addToQueue = function (userId) {
  if (!this.queue.includes(userId)) {
    this.queue.push(userId);
    return true;
  }
  return false;
};

queueSchema.methods.removeFromQueue = function (userId) {
  const index = this.queue.indexOf(userId);
  if (index > -1) {
    this.queue.splice(index, 1);
    return true;
  }
  return false;
};

queueSchema.methods.moveInQueue = function (userId, newPosition) {
  const currentIndex = this.queue.indexOf(userId);
  if (
    currentIndex > -1 &&
    newPosition >= 0 &&
    newPosition < this.queue.length
  ) {
    this.queue.splice(currentIndex, 1);
    this.queue.splice(newPosition, 0, userId);
    return true;
  }
  return false;
};

module.exports = model("Queue", queueSchema);
