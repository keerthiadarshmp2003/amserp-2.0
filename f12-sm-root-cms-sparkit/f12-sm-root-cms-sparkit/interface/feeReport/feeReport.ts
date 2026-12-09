export interface IndividualReport {
  student: StudentDetails;
  receipt: ReceiptDetails[];
}

interface StudentDetails {
  name: string;
  admissionNumber: string;
  class: string;
  division: string;
  guardianName: string;
  address: string;
  country: string;
  state: string;
  city: string;
  pin: string;
  phoneNumber: string;
  totalAmount: number;
}

export interface ReceiptDetails {
  subFeeCategory: string;
  totalAmount: string;
  receiptCount: string;
  paymentDate: string;
}

export interface DivisionFeeReport {
  n: string;
  ui: string;
  an: string;
  c: string;
  d: string;
  r: string;
  pd: string;
  a: string;
}

export interface CourseFeeReport {
  n: string;
  ui: string;
  an: string;
  c: string;
  d: string;
  a: string;
}
