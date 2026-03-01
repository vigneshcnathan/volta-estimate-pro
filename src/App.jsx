import React, { useState, useEffect, useRef } from 'react';
import { HardHat, FileDown, FileUp, Settings, ShieldAlert, BadgeCheck } from 'lucide-react';
import EstimationTable from './components/EstimationTable';
import { exportToExcel } from './utils/export';
import { importFromExcel } from './utils/import';

function App() {
  const [catalog, setCatalog] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clientName, setClientName] = useState('');
  const fileInputRef = useRef(null);

  const [rows, setRows] = useState([
    {
      id: Date.now(),
      siNo: 1,
      description: '',
      qty: 1,
      unit: 'no',
      make: '',
      catNumber: '',
      listPrice: 0,
      discount: '',
      afterDis: 0,
      amount: 0
    }
  ]);

  useEffect(() => {
    // Fetch the generated catalog.json from public directory
    fetch('/catalog.json')
      .then(res => res.json())
      .then(data => {
        setCatalog(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load catalog:", err);
        setIsLoading(false);
      });
  }, []);

  const handleExport = () => {
    exportToExcel(rows, clientName);
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      await importFromExcel(file, setRows, setClientName);
    } catch (err) {
      alert("Failed to import Excel file: " + err.message);
    }
    // Reset input so the same file can be uploaded again if needed
    e.target.value = null;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Premium Header */}
      <header className="bg-slate-900 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-estimate-600 rounded-full blur-3xl opacity-20 -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-10 -ml-20 -mb-20 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3 relative z-10 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-inner">
              <HardHat className="w-8 h-8 text-estimate-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                VoltaEstimate Pro
              </h1>
              <p className="text-xs text-slate-400 font-medium">Professional Work Order Estimation Engine</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center text-sm font-medium text-slate-300">
              <BadgeCheck className="w-5 h-5 text-estimate-500 mr-2" />
              K K Power Solution
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full px-4 sm:px-6 lg:px-8 py-4 flex flex-col space-y-4">

        {/* Project Meta Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 animation-fade-in relative overflow-hidden xl:max-w-4xl lg:max-w-2xl w-full mx-auto md:mx-0">
          <div className="absolute top-0 left-0 w-2 h-full bg-estimate-500"></div>

          <div className="flex-grow max-w-xl">
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Project / Client Name</label>
            <input
              type="text"
              placeholder="e.g. KKPS-VE-STAR BAZZAR"
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:ring-1 focus:ring-estimate-500/20 focus:border-estimate-500 transition-all font-medium text-slate-800 placeholder-slate-400"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button
              onClick={handleImportClick}
              className="flex items-center px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors border border-slate-200 text-sm"
              title="Import older downloaded sheets"
            >
              <FileUp size={14} className="mr-1.5" />
              Import
            </button>
            <button
              onClick={handleExport}
              className="flex items-center px-4 py-1.5 bg-estimate-600 hover:bg-estimate-700 text-white font-medium rounded-lg shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 text-sm"
            >
              <FileDown size={14} className="mr-1.5" />
              Export
            </button>
          </div>
        </div>

        {/* Catalog Status */}
        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center animate-pulse">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-estimate-500 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-medium">Loading Master Product Catalog...</p>
          </div>
        ) : catalog.length === 0 ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start text-red-600">
            <ShieldAlert className="w-6 h-6 mr-3 shrink-0" />
            <div>
              <h3 className="font-semibold text-lg">Catalog Missing</h3>
              <p className="text-red-500 text-sm mt-1">
                The product catalog could not be loaded. Please ensure `catalog.json` exists in the public directory and was parsed successfully.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col space-y-4 flex-grow">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">Estimation Worksheet</h2>
              <span className="text-xs font-semibold bg-estimate-100 text-estimate-700 px-3 py-1 rounded-full">
                {catalog.length.toLocaleString()} Products Indexed
              </span>
            </div>

            {/* The Core Table */}
            <EstimationTable
              rows={rows}
              setRows={setRows}
              catalog={catalog}
            />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center text-sm text-slate-500">
          Generated VoltaEstimate Pro V1.0 • ©2026 K K Power Solution
        </div>
      </footer>
    </div>
  );
}

export default App;
