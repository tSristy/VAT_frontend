"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import WarehouseForm from "../../../../components/forms/WarehouseForm.jsx";
import { fetchWarehouseById } from "../../../../services/warehouseApi.js";

export default function EditWarehousePage() {
  const params = useParams();
  const searchParams = useSearchParams();

  const [warehouse, setWarehouse] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadWarehouse = async () => {
      try {
        setError("");

        const data = await fetchWarehouseById(params.id);

        setWarehouse(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load warehouse");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadWarehouse();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading warehouse...</div>;
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return <WarehouseForm initialData={warehouse} isViewOnly={isViewOnly} />;
}