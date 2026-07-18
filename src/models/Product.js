import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      index: true,
    },
    price: { type: Number, required: true, min: 0, default: 0 },
    newPrice: { type: Number, min: 0, default: null },
    imageUrl: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
    images: { type: [String], default: [] },
    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, index: true, default: "All" },
    series: { type: String, trim: true, index: true, default: "Classic" },
    collection: { type: String, trim: true, default: "Classic" },
    inStock: { type: Boolean, default: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, suppressReservedKeysWarning: true },
);

productSchema.pre("save", function normalizeProduct(next) {
  if (this.isModified("name")) {
    this.name = String(this.name).trim();
  }

  if (!this.slug && this.name) {
    this.slug = String(this.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  if (!this.imageUrl && this.image) {
    this.imageUrl = this.image;
  }

  if (!this.images?.length && this.imageUrl) {
    this.images = [this.imageUrl];
  }

  next();
});

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema, "products");
