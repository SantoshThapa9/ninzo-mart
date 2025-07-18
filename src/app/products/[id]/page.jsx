"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import styles from "./product-detail.module.scss";
import Loader from "../../components/loader/loader";
import { useDispatch } from "react-redux";
import { addToCart, removeFromCart } from "../../../store/cartSlice";
import { useSelector } from "react-redux";

import { IoIosArrowBack, IoMdHeartEmpty } from "react-icons/io";
import Button from "@/app/components/button/button";
import pStyles from "@/app/components/productRow.module.scss";
import Swal from "sweetalert2";
import axios from "axios";
export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/api/products/${params.id}`);
        const data = await response.data;
        console.log(data);

        setProduct(data);
      } catch {
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  const handleDelete = async () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to undo this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axios.delete(`/api/products/${params.id}`);
        dispatch(removeFromCart(params.id));
        Swal.fire("Deleted!", "Your item has been removed.", "success");
        router.push("/products");
      }
    });
  };

  const addToCartHandler = (newItem) => {
    const cartItem = { ...newItem, id: newItem._id };
    dispatch(addToCart(cartItem));
    Swal.fire({
      icon: "success",
      title: "success",
      text: `${newItem.name} Added to Cart Successfully`,
    });
  };
  const getProducts = async () => {
    const res = await axios.get("/api/products");
    const data = await res.data;
    setProducts(data);
  };
  useEffect(() => {
    getProducts();
  }, []);

  const favProducts = () => {
    const categoryProducts = products.filter(
      (p) => p._id !== product._id && p.category === product.category
    );

    const collectionProducts = products.filter(
      (p) =>
        p._id !== product._id &&
        p.collection === product.collection &&
        p.category !== product.category
    );

    return [...categoryProducts, ...collectionProducts];
  };

  if (loading) {
    return <Loader />;
  }

  if (!product) {
    return (
      <div className={styles.error}>
        <h2>Product Not Found</h2>
        <p>The product you are looking for does not exist.</p>
        <Link href="/products" className={styles.backButton}>
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/products" className={styles.back}>
        <IoIosArrowBack /> Back to Products
      </Link>

      <div className={styles.productDetail}>
        <div className={styles.imageContainer}>
          <Image
            src={
              product.imageUrl ||
              "https://images.unsplash.com/photo-1594322436404-5a0526db4d13"
            }
            alt={product.name || "product image"}
            width={500}
            height={500}
          />
        </div>

        <div className={styles.infoSection}>
          <div className={styles.productHeader}>
            <h4 className={styles.productName}>{product.name}</h4>
            <span className={styles.category}>{product.category}</span>
            <span className={styles.collection}>{product.collection}</span>
            <div className={styles.price}>MRP : ₹{product.price}</div>
          </div>

          <div className={styles.description}>
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className={styles.productMeta}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Product ID:</span>
              <span className={styles.metaValue}>{product._id}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}> Launched:</span>
              <span className={styles.metaValue}>
                {new Date(product.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className={styles.actions}>
            <Button onClick={() => addToCartHandler(product)}>
              Add to Cart
            </Button>
            <Button variant="outlined">Buy Now</Button>
            <Button variant="outlined">
              Favourite <IoMdHeartEmpty />
            </Button>
          </div>
          {isAuthenticated && (
            <div className={styles.adminActions}>
              <Button onClick={handleDelete}> Delete Product</Button>
            </div>
          )}
        </div>
      </div>
      <div className={styles.moreSimiler}>
        <h4 className={styles.heading}>You May Also Like</h4>
        <section className={pStyles.productRow}>
          {favProducts().map((p) => (
            <Link
              href={`/products/${p._id}`}
              key={p._id}
              className={pStyles.productCard}
            >
              <div>
                <Image
                  src={
                    p.imageUrl ||
                    "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b"
                  }
                  alt={p.name}
                  width={400}
                  height={400}
                />
              </div>
              <h4>{p.name}</h4>
              <span>{p.collection}</span>
              <span className={pStyles.category}>{p.category}</span>
              <p>MRP: ₹ {p.price}.00</p>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
