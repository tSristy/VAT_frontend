"use client";

import React, { useState } from "react";
import { Plus, FileText, ArrowUpRight, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";

export default function CreditNoteListPage() {
  const router = useRouter();

  // 1. Pagination State Management
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Mock master data stream matching your dynamic fields architecture
  const [creditNotes] = useState([
    {
      id: "cn-101",
      creditNoteNo: "CRN-994821",
      salesId: "INV-2026-004",
      customerName: "Apex Retailers Ltd",
      branchName: "Dhaka Core Hub",
      date: "2026-05-23",
      reason: "Damaged inventory stock units returned directly to core hub.",
      totalAmount: 1700.00,
      totalVat: 255.00,
    },
    {
      id: "cn-102",
      creditNoteNo: "CRN-994822",
      salesId: "INV-2026-089",
      customerName: "Horizon Trade Sync",
      branchName: "Chittagong Port Outlet",
      date: "2026-05-20",
      reason: "Tax adjustment due to inaccurate promo calculation.",
      totalAmount: 450.00,
      totalVat: 67.50,
    }
  ]);

 
  const columns = [
    { 
      header: "Document No",
      key: "creditNoteNo"
    },
    { 
      header: "Ref Invoice", 
      key: "salesId"
    },
    { header: "Branch Node", key: "branchName" },
    { header: "Customer Ledger", key: "customerName" },
    { header: "Posting Date", key: "date" },
    
  ];

  // 4. Connect action callback functions directly to your custom App Router paths
  const handleView = (item) => {
    router.push(`/credit-note/${item.id}`);
  };

  const handleEdit = (item) => {
    router.push(`/credit-note/${item.id}`);
  };

  const handleDelete = (item) => {
    if (confirm(`Are you sure you want to drop record ${item.creditNoteNo}?`)) {
      console.log("Delete transaction triggered for item ID:", item.id);
    }
  };

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">

      {/* TOP HEADER CONTROL SUB-BAR */}
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Credit Notes Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track, audit, and manage sales tax adjustments and commercial returns.</p>
        </div>
        
        <Link 
          href="/credit-note/create" 
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Issue Credit Note
        </Link>
      </div>


      {/* RENDER DATA TABLE COMPONENT SHEET */}
      <div className="space-y-3">

        <DataTable
          columns={columns}
          data={creditNotes}
          currentPage={currentPage}
          totalPages={Math.ceil(creditNotes.length / itemsPerPage) || 1}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={creditNotes.length}
          itemsPerPage={itemsPerPage}
          onEdit={handleEdit}
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}