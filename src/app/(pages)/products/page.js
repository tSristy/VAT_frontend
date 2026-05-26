"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { DataTable } from "../../../components/ui/DataTable";

import {
  getProducts,
  deleteProduct,
} from "../../../services/productApi";

export default function ProductListPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const loadProducts = async () => {
    try {
      setLoading(true);

      const response = await getProducts();

      setProducts(response.data || []);
    } catch (error) {
      console.log(error);
      alert("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const columns = [
    { header: "Code", key: "productCode" },
    { header: "SKU", key: "sku" },
    { header: "Name", key: "name" },
    { header: "Type", key: "productType" },
    { header: "UOM", key: "uom" },
    { header: "HS Code", key: "hscode" },
    { header: "Sales Rate", key: "salesRate" },
    { header: "VAT %", key: "vatRate" },
    { header: "Active", key: "isActive" },
  ];

  const handleView = (item) => {
    router.push(`/products/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/products/${item.id}`);
  };

  const handleDelete = async (item) => {
    const confirmDelete = confirm(
      `Are you sure you want to delete ${item.name}?`
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(item.id);

      alert("Product deleted successfully");

      loadProducts();
    } catch (error) {
      console.log(error);

      alert("Delete failed");
    }
  };

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Products Ledger
          </h1>

          <p className="text-xs text-slate-400 mt-0.5">
            Manage items, services, HS codes, and standard VAT rates.
          </p>
        </div>

        <Link
          href="/products/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} />
          Add New Product
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-sm text-slate-500">
            Loading products...
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={products}
            currentPage={currentPage}
            totalPages={Math.ceil(products.length / itemsPerPage) || 1}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={products.length}
            itemsPerPage={itemsPerPage}
            onEdit={handleEdit}
            onView={handleView}
            onDelete={handleDelete}
          />
        )}
      </div>
    </div>
  );
}