import * as XLSX from 'xlsx';

export const importFromExcel = (file, setRows, setClientName) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target.result;
                const workbook = XLSX.read(data, { type: 'binary' });

                // Assuming the first sheet is the one we want
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

                if (jsonData.length === 0) {
                    throw new Error("The Excel file appears to be empty.");
                }

                // Try to infer client name from filename if setClientName is provided
                if (setClientName && file.name) {
                    const nameParts = file.name.replace(/\.[^/.]+$/, "").split('_');
                    if (nameParts.length > 1 && nameParts[0].toLowerCase() === 'estimation') {
                        setClientName(nameParts.slice(1).join(' '));
                    }
                }

                const newRows = [];
                for (let i = 0; i < jsonData.length; i++) {
                    const rowData = jsonData[i];

                    // Skip the 'Total' row at the bottom which our export creates
                    if (rowData['After Dis'] === 'Total' || rowData['Discount'] === 'Total') {
                        continue;
                    }

                    // If it's a completely empty row, or missing core fields, we might skip it, 
                    // but let's check if it has a Cat Number or Description.
                    if (!rowData["Cat Number"] && !rowData["Description"]) {
                        continue;
                    }

                    newRows.push({
                        id: Date.now() + i,
                        siNo: parseInt(rowData["Si.No"]) || (newRows.length + 1),
                        description: rowData["Description"] || '',
                        qty: parseInt(rowData["Qty"]) || 1,
                        unit: rowData["Unit"] || 'no',
                        make: rowData["Make"] || '',
                        catNumber: rowData["Cat Number"] || '',
                        listPrice: parseFloat(rowData["List Price"]) || 0,
                        discount: parseFloat(rowData["Discount"]) || 0,
                        afterDis: parseFloat(rowData["After Dis"]) || 0,
                        amount: parseFloat(rowData["Amount"]) || 0
                    });
                }

                if (newRows.length > 0) {
                    setRows(newRows);
                    resolve(true);
                } else {
                    reject(new Error("No valid estimation data found in the Excel file."));
                }
            } catch (error) {
                console.error("Error importing Excel:", error);
                reject(error);
            }
        };

        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};
