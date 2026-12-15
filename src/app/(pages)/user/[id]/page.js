"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import UserForm from "../../../../components/forms/UserForm.jsx";
import { fetchUserById } from "../../../../services/userApi.js";

function EditUserPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadUser = async () => {
      try {
        setError("");
        const data = await fetchUserById(params.id);
        setUser(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load user");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadUser();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading user...</div>;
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

  return <UserForm initialData={user} isViewOnly={isViewOnly} />;
}

export default function EditUserPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditUserPageContent />
    </Suspense>
  );
}
