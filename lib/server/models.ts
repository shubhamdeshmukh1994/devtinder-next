import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// Model names match the Express app, so both use the same collections
const userSchema = new Schema(
  {
    firstName: { type: String, required: true, minlength: 2, maxlength: 50, trim: true },
    lastName: { type: String, default: "", maxlength: 50, trim: true },
    emailId: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 80 },
    password: { type: String, required: true },
    age: { type: Number, min: 18 },
    gender: { type: String, enum: ["male", "female", "other"] },
    phone: { type: String },
    profilePicture: { type: String, default: "" },
    about: { type: String, maxlength: 500 },
    interests: { type: [String], default: [] },
    skills: { type: [String] },
    education: { type: String },
    // Set by hand in the database; no API accepts it
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const connectionRequestSchema = new Schema(
  {
    fromUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    toUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, required: true, enum: ["ignored", "interested", "accepted", "rejected"] },
  },
  { timestamps: true },
);
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });

const messageSchema = new Schema(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
  },
  { timestamps: true },
);

const chatSchema = new Schema({
  participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  messages: [messageSchema],
});

function model<S extends Schema>(name: string, schema: S) {
  return (mongoose.models[name] || mongoose.model(name, schema)) as Model<InferSchemaType<S>>;
}

export const User = model("User", userSchema);
export const ConnectionRequest = model("ConnectionRequest", connectionRequestSchema);
export const Chat = model("Chat", chatSchema);
