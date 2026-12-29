"use client";
import Link from "next/link";
import { use } from "react";
import ProductForm from "@/components/ProductForm";
import { Skeleton } from "@/components/controls";
import { useStore } from "@/lib/store";
export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { products, ready } = useStore();
  const product = products.find((p) => String(p.id) === id);
  if (!ready) return <Skeleton rows={6} />;
  if (!product)
    return (
      <div className="card">
        <h2>محصول پیدا نشد</h2>
        <p className="hint">این محصول وجود ندارد یا حذف شده است.</p>
        <Link href="/products" className="btn">
          بازگشت به محصولات
        </Link>
      </div>
    );
  return <ProductForm key={product.id} existing={product} />;
}
