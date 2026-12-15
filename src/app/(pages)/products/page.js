"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { DataTable } from "../../../components/ui/DataTable";
import { Badge } from "../../../components/ui/Badge";
import { useToast } from "../../../components/ui/Toast";
import { ui } from "../../../styles/design";

import {
  getProducts,
  deleteProduct,
} from "../../../services/productApi";

export default function ProductListPage() {
  const router = useRouter();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const loadProducts = async () => {
    try {
      setLoading(true);

      const data = await getProducts();

      setProducts(data || []);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load products");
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
    { header: "HS Code", key: "hsCode" },
    { header: "Purchase Rate", key: "purchaseRate" },
    { header: "Sales Rate", key: "salesRate" },
    { header: "VAT %", key: "vatRate" },
    {
      header: "Active",
      key: "isActive",
      render: (item) => (
        <Badge variant={item.isActive ? "success" : "neutral"}>
          {item.isActive ? "Yes" : "No"}
        </Badge>
      ),
    },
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

      toast.success("Product deleted successfully");

      loadProducts();
    } catch (error) {
      console.log(error);

      toast.error("Delete failed");
    }
  };

  return (
    <div className={ui.page}>
      <div className={ui.pageHeader}>
        <div>
          <h1 className={ui.pageTitle}>
            Products Ledger
          </h1>

          <p className={ui.pageSubtitle}>
            Manage items, services, HS codes, and standard VAT rates.
          </p>
        </div>

        <Link
          href="/products/new"
          className={ui.btnPrimary}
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