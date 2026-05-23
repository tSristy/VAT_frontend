"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit2, Eye, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export function DataTable({ 
  columns, data, currentPage, totalPages, onPageChange, totalItems, itemsPerPage, onEdit, onView, onDelete 
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);
  const hasRowActions = Boolean(onEdit || onView || onDelete);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenuId(null);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="w-full">
      <div className="overflow-x-auto h-86 overflow-y-auto rounded-xl bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-white ">
              <th className="w-10 px-4 py-4 text-left text-text-muted text-xs">#</th>
              {columns.map((col, idx) => (
                <th key={idx} className={`px-4 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider`}>{col.header}</th>
              ))}
              {hasRowActions && (
                <th className="px-4 py-4 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.map((item, index) => (
              <tr key={item.id} className="group hover:bg-slate-50/40 transition-colors">
                <td className="px-4 py-4 text-center text-xs text-slate-400 font-medium">{index + 1}</td>
                {columns.map((col, idx) => (
                  <td key={idx} className={`px-4 py-4 text-xs font-medium text-slate-600`}>
                    {col.render ? col.render(item) : item[col.key]}
                  </td>
                ))}
                {hasRowActions && (
                  <td className="px-4 py-4 text-right relative">
                    <div className="flex items-center justify-end gap-1">
                      {onEdit && (
                        <button onClick={() => onEdit(item)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors">
                          <Edit2 size={14} />
                        </button>
                      )}
                      <button onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)} className={`p-1.5 rounded-lg transition-colors ${openMenuId === item.id ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-900 hover:bg-slate-50"}`}>
                        <MoreVertical size={14} />
                      </button>
                    </div>
                    {openMenuId === item.id && (
                      <div ref={menuRef} className="absolute right-4 mt-2 w-36 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-1 text-left">
                        {onView && (
                          <button onClick={() => { onView(item); setOpenMenuId(null); }} className="w-full px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 uppercase tracking-wide">
                            <Eye size={13} className="text-slate-400" /> Details
                          </button>
                        )}
                        {onDelete && (
                          <button onClick={() => { onDelete(item); setOpenMenuId(null); }} className="w-full px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 uppercase tracking-wide border-t border-slate-100">
                            <Trash2 size={13} /> Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Engine Controls */}
      <div className="flex items-center justify-between mt-5 text-[10px] font-bold text-slate-400 px-1 uppercase tracking-wider">
        <span>Rows per page: {itemsPerPage}</span>
        <div className="flex items-center gap-6">
          <span className="tabular-nums">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}</span>
          <div className="flex items-center gap-1">
            <button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} className="p-1.5 hover:text-slate-900 disabled:opacity-30 transition-opacity"><ChevronLeft size={15} /></button>
            <button className="w-5 h-5 flex items-center justify-center bg-slate-950 text-white rounded text-[10px] font-black">{currentPage}</button>
            <button disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)} className="p-1.5 hover:text-slate-900 disabled:opacity-30 transition-opacity"><ChevronRight size={15} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}