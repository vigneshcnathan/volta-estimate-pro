import React from 'react';
import SearchableDropdown from './SearchableDropdown';
import { Plus, Trash2 } from 'lucide-react';

export default function EstimationTable({ rows, setRows, catalog }) {

    const addRow = () => {
        setRows([...rows, {
            id: Date.now(),
            siNo: rows.length + 1,
            description: '',
            qty: 1,
            unit: 'no',
            make: '',
            catNumber: '',
            listPrice: 0,
            discount: '',
            afterDis: 0,
            amount: 0
        }]);
    };

    const removeRow = (id) => {
        setRows(rows.filter(row => row.id !== id).map((r, idx) => ({ ...r, siNo: idx + 1 })));
    };

    const updateRow = (id, field, value) => {
        setRows(rows.map(row => {
            if (row.id === id) {
                const newRow = { ...row, [field]: value };
                // Recalculate values if needed
                if (field === 'qty' || field === 'discount' || field === 'listPrice') {
                    const discountAmt = newRow.listPrice * (newRow.discount || 0) / 100;
                    newRow.afterDis = newRow.listPrice - discountAmt;
                    newRow.amount = newRow.afterDis * (newRow.qty || 1);
                }
                return newRow;
            }
            return row;
        }));
    };

    const handleProductSelect = (id, product) => {
        setRows(rows.map(row => {
            if (row.id === id) {
                const newRow = {
                    ...row,
                    catNumber: product.cat_number,
                    description: product.description,
                    make: product.make,
                    listPrice: product.list_price
                };
                const discountAmt = newRow.listPrice * (newRow.discount || 0) / 100;
                newRow.afterDis = newRow.listPrice - discountAmt;
                newRow.amount = newRow.afterDis * (newRow.qty || 1);
                return newRow;
            }
            return row;
        }));
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-slate-100 flex flex-col animation-slide-up w-full">
            <div className="overflow-visible">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                            <th className="p-3 font-semibold w-12">Si.No</th>
                            <th className="p-3 font-semibold min-w-[200px]">Cat Number</th>
                            <th className="p-3 font-semibold min-w-[300px]">Description</th>
                            <th className="p-3 font-semibold min-w-[160px]">Make</th>
                            <th className="p-3 font-semibold w-20">Qty</th>
                            <th className="p-3 font-semibold w-16">Unit</th>
                            <th className="p-3 font-semibold w-28 text-right">List Price</th>
                            <th className="p-3 font-semibold w-24 text-right">Discount</th>
                            <th className="p-3 font-semibold w-28 text-right">After Dis.</th>
                            <th className="p-3 font-semibold w-32 text-right">Amount</th>
                            <th className="p-3 font-semibold w-16 text-center">Act</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rows.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="p-3 text-sm text-slate-600 font-medium">{row.siNo}</td>
                                <td className="p-3">
                                    <SearchableDropdown
                                        catalog={catalog}
                                        value={row.catNumber}
                                        onChange={(val) => updateRow(row.id, 'catNumber', val)}
                                        onSelect={(product) => handleProductSelect(row.id, product)}
                                    />
                                </td>
                                <td className="p-3">
                                    <input
                                        type="text"
                                        className="w-full text-sm bg-transparent border-none outline-none text-slate-700 placeholder-slate-300"
                                        placeholder="Auto-populated or type manually..."
                                        value={row.description}
                                        onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                                    />
                                </td>
                                <td className="p-3">
                                    <input
                                        type="text"
                                        className="w-full text-sm bg-transparent border-none outline-none text-slate-700"
                                        value={row.make}
                                        onChange={(e) => updateRow(row.id, 'make', e.target.value)}
                                    />
                                </td>
                                <td className="p-3">
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full text-sm bg-slate-50 border border-slate-200 rounded p-1.5 outline-none focus:border-estimate-400 focus:bg-white transition-colors"
                                        value={row.qty || ''}
                                        onChange={(e) => updateRow(row.id, 'qty', parseInt(e.target.value) || 0)}
                                    />
                                </td>
                                <td className="p-3">
                                    <input
                                        type="text"
                                        className="w-full text-sm text-center bg-transparent border-none outline-none text-slate-700"
                                        value={row.unit}
                                        onChange={(e) => updateRow(row.id, 'unit', e.target.value)}
                                    />
                                </td>
                                <td className="p-3 text-sm text-right font-medium text-slate-700">
                                    <div className="flex items-center justify-end">
                                        <span className="text-slate-400 mr-1">₹</span>
                                        <input
                                            type="number"
                                            className="w-20 text-right bg-transparent outline-none"
                                            value={row.listPrice || ''}
                                            onChange={(e) => updateRow(row.id, 'listPrice', parseFloat(e.target.value) || 0)}
                                        />
                                    </div>
                                </td>
                                <td className="p-3">
                                    <div className="flex items-center justify-end">
                                        <input
                                            type="number"
                                            step="0.1"
                                            className="w-16 text-sm text-right bg-slate-50 border border-slate-200 rounded px-2 py-1 outline-none focus:border-estimate-400 focus:bg-white transition-colors"
                                            value={row.discount !== undefined ? row.discount : ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                updateRow(row.id, 'discount', val === '' ? '' : parseFloat(val) || 0);
                                            }}
                                        />
                                        <span className="ml-1 text-sm text-slate-500">%</span>
                                    </div>
                                </td>
                                <td className="p-3 text-sm text-right font-semibold text-slate-800">
                                    ₹{row.afterDis ? row.afterDis.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0.00'}
                                </td>
                                <td className="p-3 text-sm text-right font-bold text-estimate-700 bg-estimate-50/30">
                                    ₹{row.amount ? row.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0.00'}
                                </td>
                                <td className="p-3 text-center">
                                    <button
                                        onClick={() => removeRow(row.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {/* Inline Add Row Action */}
                        <tr className="bg-white hover:bg-slate-50/50 transition-colors group cursor-pointer border-t border-slate-100" onClick={addRow}>
                            <td colSpan="11" className="p-3 text-center border-dashed border-2 border-slate-200 rounded-lg m-2">
                                <div className="flex items-center justify-center text-sm font-medium text-estimate-600 opacity-70 group-hover:opacity-100 transition-opacity">
                                    <Plus size={16} className="mr-2" />
                                    Add New Estimation Row
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
                <div className="text-right flex items-center bg-white px-6 py-2 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-sm text-slate-500 uppercase font-semibold mr-4">Total Estimation</div>
                    <div className="text-2xl font-bold text-slate-900">
                        ₹{rows.reduce((sum, row) => sum + (row.amount || 0), 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                </div>
            </div>
        </div>
    );
}
