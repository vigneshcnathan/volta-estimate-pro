import * as XLSX from 'xlsx';

export const exportToExcel = (rows, clientName) => {
    // Format the data exactly as the user's Excel sheet column headers
    const data = rows.map(row => ({
        "Si.No": row.siNo,
        "Description": row.description,
        "Qty": row.qty,
        "Unit": row.unit,
        "Make": row.make,
        "Cat Number": row.catNumber,
        "List Price": row.listPrice,
        "Discount": row.discount, // Decimal e.g., 0.64
        "After Dis": row.afterDis,
        "Amount": row.amount
    }));

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    // Create an overall total row
    const totalAmount = rows.reduce((sum, r) => sum + r.amount, 0);
    XLSX.utils.sheet_add_aoa(worksheet, [['', '', '', '', '', '', '', '', 'Total', totalAmount]], { origin: -1 });

    XLSX.utils.book_append_sheet(workbook, worksheet, "Estimation");

    // Generate filename
    const filename = clientName ? `Estimation_${clientName.replace(/\s+/g, '_')}.xlsx` : 'Work_Order_Estimation.xlsx';

    // Download file
    XLSX.writeFile(workbook, filename);
};
