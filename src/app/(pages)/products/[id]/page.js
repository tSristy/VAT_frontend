"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import ProductForm from "../../../../components/forms/ProductForm";
import { getSingleProduct } from "../../../../services/productApi";

export default function ProductEditClient() {
  const params = useParams();
  const searchParams = useSearchParams(); 
  const id = params?.id;
  const isViewMode = searchParams.get("mode") === "view"; // Check if we are in view mode
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProduct = async () => {
    try {
      const response = await getSingleProduct(id);
      setProduct(response.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Now that we have the real ID from useParams, this will trigger correctly
    if (id) {
      loadProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading product...
      </div>
    );
  }

  return (
    <ProductForm
      initialData={product}
      isViewOnly={isViewMode}
    />
  );
}