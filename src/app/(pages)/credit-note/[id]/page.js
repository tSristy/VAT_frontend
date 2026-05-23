import CreditNoteForm from "../../../../components/forms/CreditNoteForm.jsx";

export default async function EditCreditNoteRoute({ params }) {
  const { id } = params;

  // We haven't created this yet
  // const initialData = await fetchCreditNoteRecord(id);

  const mockDbPayload = {
    creditNoteNo: "CRN-884920",
    salesId: "d3b07384-2c10-482d-88b1-36194b1bc23c",
    customerId: "c1",
    branchId: "b1",
    date: "2026-05-23",
    reason: "Defective batches returned to warehouse base.",
    totalAmount: 1250.00,
    totalVat: 187.50,
    Details: [
      { id: "1", productId: "p1", qty: 1, rate: 1250, amount: 1250, vatRate: 15, vatAmount: 187.50 }
    ]
  };

  return <CreditNoteForm initialData={mockDbPayload} isViewOnly/>;
}