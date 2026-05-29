"use client";

import React, { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { fetchVatReportHtml } from "../../../services/vatReportApi";

export default function VatReportPage() {
  const [htmlContent, setHtmlContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeReport, setActiveReport] = useState(null);

  const reportList = [
    { id: 'mushak-21', name: 'Mushak 2.1' },
    { id: 'mushak-23', name: 'Mushak 2.3' },
    { id: 'vat-6-1', name: 'Mushak 6.1' },
    { id: 'vat-6-2', name: 'Mushak 6.2' },
    { id: 'vat-6-2-1', name: 'Mushak 6.2.1' },
    { id: 'vat-6-3', name: 'Mushak 6.3' },
    { id: 'vat-4-3', name: 'Mushak 4.3' },
    { id: 'vat-6-7', name: 'Mushak 6.7' },
    { id: 'vat-6-8', name: 'Mushak 6.8' },
    { id: 'vat-6-10', name: 'Mushak 6.10' },
    { id: 'mushak-9-1', name: 'Mushak 9.1' },
  ];

  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [documentNo, setDocumentNo] = useState("");

  const isRegistrationReport = activeReport === 'mushak-21' || activeReport === 'mushak-23';
  const isInvoiceReport = activeReport === 'vat-6-3';
  const disableDateAndBranch = isRegistrationReport || isInvoiceReport;

  // Fetch companies and branches on mount to get valid UUIDs
  React.useEffect(() => {
    // Load Companies
    import("../../../services/companyApi")
      .then((module) => module.fetchCompanies())
      .then((data) => {
        const companyList = Array.isArray(data) ? data : (data?.data || []);
        setCompanies(companyList);
        if (companyList.length > 0) {
          setSelectedCompanyId(companyList[0].id);
        }
      })
      .catch((err) => console.error("Failed to load companies", err));

    // Load Branches
    import("../../../services/branchApi")
      .then((module) => module.fetchBranches())
      .then((data) => {
        const branchList = Array.isArray(data) ? data : (data?.data || []);
        setBranches(branchList);
        if (branchList.length > 0) {
          setSelectedBranchId(branchList[0].id);
        }
      })
      .catch((err) => console.error("Failed to load branches", err));
  }, []);

  const handleSelectReport = (reportId) => {
    setActiveReport(reportId);
    setHtmlContent("");
    setError("");
  };

  const handleGenerateReport = async () => {
    if (!activeReport) {
      setError("Please select a report type from the sidebar first.");
      return;
    }
    if (!selectedCompanyId) {
      setError("Please select a company.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setHtmlContent("");
      
      const data = await fetchVatReportHtml(activeReport, { 
        month: selectedMonth, 
        year: selectedYear, 
        companyId: selectedCompanyId,
        ...(selectedBranchId ? { branchId: selectedBranchId } : {}),
        ...(documentNo ? { documentNo } : {})
      });
      
      setHtmlContent(data);
    } catch (err) {
      setError(err.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen pb-10">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">VAT Reports</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Generate and view various VAT and Mushak reports.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar: Report List */}
        <div className="col-span-1 border border-slate-100 rounded-xl p-4 bg-slate-50/50">
          <h2 className="font-semibold text-slate-700 mb-4 text-sm px-1">Available Reports</h2>
          <div className="space-y-1.5">
            {reportList.map(report => (
              <button
                key={report.id}
                onClick={() => handleSelectReport(report.id)}
                className={`w-full text-left px-3 py-2.5 text-xs font-medium rounded-lg transition-all flex items-center gap-2.5
                  ${activeReport === report.id 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
              >
                <FileText size={15} className={activeReport === report.id ? "text-blue-200" : "text-slate-400"} />
                {report.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content: Report Viewer */}
        <div className="col-span-3 border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm flex flex-col min-h-[600px]">
          
          {/* Top Parameter Form Bar */}
          <div className="bg-slate-50 border-b border-slate-200 p-4 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Company</label>
              <select 
                className="w-full border border-slate-200 rounded p-2 text-xs bg-white outline-none focus:border-blue-400"
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
              >
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-[10px] font-semibold uppercase mb-1 ${disableDateAndBranch ? 'text-slate-300' : 'text-slate-500'}`}>Branch</label>
              <select 
                className={`w-full border border-slate-200 rounded p-2 text-xs outline-none focus:border-blue-400 ${disableDateAndBranch ? 'bg-slate-50 text-slate-400 cursor-not-allowed opacity-60' : 'bg-white'}`}
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                disabled={disableDateAndBranch}
              >
                <option value="">All Branches</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-[10px] font-semibold uppercase mb-1 ${disableDateAndBranch ? 'text-slate-300' : 'text-slate-500'}`}>Month</label>
              <select 
                className={`w-full border border-slate-200 rounded p-2 text-xs outline-none focus:border-blue-400 ${disableDateAndBranch ? 'bg-slate-50 text-slate-400 cursor-not-allowed opacity-60' : 'bg-white'}`}
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                disabled={disableDateAndBranch}
              >
                {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-[10px] font-semibold uppercase mb-1 ${disableDateAndBranch ? 'text-slate-300' : 'text-slate-500'}`}>Year</label>
              <select 
                className={`w-full border border-slate-200 rounded p-2 text-xs outline-none focus:border-blue-400 ${disableDateAndBranch ? 'bg-slate-50 text-slate-400 cursor-not-allowed opacity-60' : 'bg-white'}`}
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                disabled={disableDateAndBranch}
              >
                {[2024, 2025, 2026, 2027, 2028, 2029].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-[10px] font-semibold uppercase mb-1 ${!isInvoiceReport ? 'text-slate-300' : 'text-slate-500'}`}>Invoice No</label>
              <input 
                type="text"
                placeholder="INV-..."
                className={`w-full border border-slate-200 rounded p-2 text-xs outline-none focus:border-blue-400 ${!isInvoiceReport ? 'bg-slate-50 text-slate-400 cursor-not-allowed opacity-60' : 'bg-white'}`}
                value={documentNo}
                onChange={(e) => setDocumentNo(e.target.value)}
                disabled={!isInvoiceReport}
              />
            </div>
            <div>
              <button 
                onClick={handleGenerateReport}
                disabled={loading || !activeReport}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium text-xs py-2 rounded transition-colors shadow-sm"
              >
                {loading ? "Generating..." : "Generate Report"}
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col relative">
          {loading ? (
            <div className="flex flex-col items-center justify-center flex-1 text-slate-500 gap-3">
              <Loader2 className="animate-spin text-blue-500" size={24} />
              <span className="text-sm font-medium">Generating Report...</span>
            </div>
          ) : htmlContent ? (
            <iframe 
              srcDoc={htmlContent} 
              title="VAT Report"
              className="w-full flex-1 border-0"
              style={{ minHeight: '600px' }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-slate-400">
              <FileText size={48} className="text-slate-200 mb-3" />
              <span className="text-sm">Select a report from the sidebar to view it here.</span>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
