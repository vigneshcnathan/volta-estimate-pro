import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';

export default function SearchableDropdown({ catalog, value, onChange, onSelect }) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const wrapperRef = useRef(null);

    // Filter catalog based on search
    const filteredOptions = catalog
        .filter(item => item.cat_number.toLowerCase().includes(search.toLowerCase()))
        .slice(0, 50); // limit to keep UI fast

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [wrapperRef]);

    return (
        <div ref={wrapperRef} className="relative w-full">
            <div
                className="flex items-center justify-between min-w-[150px] p-2 bg-slate-50 border border-slate-200 rounded-md cursor-pointer hover:border-estimate-500 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="text-sm font-medium text-slate-700 truncate">
                    {value || 'Select/Type...'}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full min-w-[280px] mt-1 bg-white border border-slate-200 rounded-md shadow-lg animation-fade-in max-h-64 overflow-y-auto">
                    <div className="sticky top-0 bg-white p-2 border-b border-slate-100 flex items-center">
                        <Search size={14} className="text-slate-400 mr-2" />
                        <input
                            type="text"
                            autoFocus
                            className="w-full text-sm outline-none bg-transparent"
                            placeholder="Search Cat Number..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                    <div className="py-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((item) => (
                                <div
                                    key={item.cat_number}
                                    className="px-3 py-2 text-sm hover:bg-estimate-50 cursor-pointer flex flex-col justify-center"
                                    onClick={() => {
                                        onChange(item.cat_number);
                                        onSelect(item);
                                        setIsOpen(false);
                                        setSearch('');
                                    }}
                                >
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-slate-800">{item.cat_number}</span>
                                        <span className="text-xs font-bold text-estimate-600">₹{item.list_price.toLocaleString('en-IN')}</span>
                                    </div>
                                    <span className="text-xs text-slate-500 truncate">{item.description}</span>
                                </div>
                            ))
                        ) : (
                            <div className="px-3 py-2 text-sm text-slate-500 text-center">No catalog items found.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
