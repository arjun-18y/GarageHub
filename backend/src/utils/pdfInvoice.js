import PDFDocument from "pdfkit";

export const streamInvoicePDF = ({ bill, res }) => {
  const doc = new PDFDocument({ margin: 40 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename=invoice-${bill._id}.pdf`);

  doc.pipe(res);

  doc.fontSize(24).text("GarageHub Invoice", { align: "center" }).moveDown();
  doc.fontSize(12).text(`Invoice ID: ${bill._id}`);
  doc.text(`Job ID: ${bill.jobId}`);
  doc.text(`Customer: ${bill.breakdown.customerName}`);
  doc.text(`Vehicle Number: ${bill.breakdown.vehicleNumber}`).moveDown();
  doc.text(`Service Details: ${bill.breakdown.serviceDetails || "General Service"}`).moveDown();
  doc.text(`Labor Charges: INR ${bill.breakdown.laborCharges.toFixed(2)}`);
  doc.text(`Spare Parts: INR ${bill.breakdown.sparePartsCost.toFixed(2)}`);
  doc.text(`GST: INR ${bill.GST.toFixed(2)}`);
  doc.fontSize(14).text(`Total: INR ${bill.totalAmount.toFixed(2)}`);
  doc.text(`Payment Status: ${bill.paymentStatus}`);
  doc.moveDown().fontSize(10).text("Thank you for choosing GarageHub.");

  doc.end();
};
