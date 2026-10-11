import connectDB from "@/lib/mongoose";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function generateMetadata({ params }) {
  const { id } = await params;
  await connectDB();

  let product = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findById(id)
      .select("name description slug imageUrl image images category")
      .lean();
  }

  if (!product) {
    product = await Product.findOne({ $or: [{ slug: id }, { name: id }] })
      .select("name description slug imageUrl image images category")
      .lean();
  }

  if (!product) {
    return {
      title: "Product Not Found",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const identifier = product.slug || product._id.toString();
  const description =
    product.description?.trim() ||
    `Shop ${product.name} from Geer, Santosh Thapa's jewellery store in India.`;
  const image =
    product.imageUrl || product.image || product.images?.[0] || undefined;
  const title = `${product.name} | ${product.category || "Jewellery"}`;
  const canonical = `/products/${encodeURIComponent(identifier)}`;

  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      title,
      description: description.slice(0, 160),
      url: canonical,
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: description.slice(0, 160),
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default function ProductLayout({ children }) {
  return children;
}
