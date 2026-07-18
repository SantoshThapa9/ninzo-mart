import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      default: null,
    },
    image: {
      type: String,
      default: "",
    },
    authProvider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", function normalizeUser(next) {
  if (this.isModified("email")) {
    this.email = String(this.email).trim().toLowerCase();
  }
  if (this.isModified("name")) {
    this.name = String(this.name).trim();
  }
  next();
});

userSchema.index({ email: 1 }, { unique: true });

userSchema.virtual("id").get(function getId() {
  return this._id?.toString();
});

userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

export default mongoose.models.User ||
  mongoose.model("User", userSchema, "users");
