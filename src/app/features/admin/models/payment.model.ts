export type InvoiceStatus = 0 | 1 | 2 | 3;
export type PaymentMethod = 0 | 1;

export interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
  receiptNumber?: string | null;
  paidAt: string;
}

export interface InvoiceItem {
  id: number;
  feeItemId: number;
  description: string;
  amount: number;
}

export interface Invoice {
  id: number;
  studentId: number;
  termId: number;
  status: InvoiceStatus;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  issuedAt: string;
  cancelReason?: string | null;
  items: InvoiceItem[];
  payments: Payment[];
}

export interface AddPayment {
  amount: number;
  method: PaymentMethod;
  receiptNumber?: string | null;
}

export interface StudentBalance {
  studentId: number;
  totalInvoices: number;
  totalPayments: number;
  balance: number;
}

export interface InvoiceGenerationSkip {
  studentId: number;
  reason: string;
}

export interface InvoiceGenerationResult {
  created: Invoice[];
  skipped: InvoiceGenerationSkip[];
}

export interface GenerateInvoicesRequest {
  gradeId: number;
  termId: number;
  feeItemIds: number[];
}

export interface InvoiceReceipt {
  schoolName: string;
  studentName: string;
  parentName: string;
  invoiceNumber: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  receiptNumber?: string | null;
  date: string;
  invoiceTotal: number;
  paid: number;
  remaining: number;
}
