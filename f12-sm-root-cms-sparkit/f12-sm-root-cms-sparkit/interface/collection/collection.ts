export interface CollectionList {
  i: string;
  fc: string;
  sfci: string;
  sfc: string;
  ft: any;
  a: string;
  pa: string;
  da: string;
  fdc: number;
  ic: boolean;
  f: string;
  aa: string;
  fi: string;
  ip: boolean;
}

export interface CollectionPaidList {
  i: string;
  ft: string;
  sfc: string;
  f: string;
  a: string;
  pd: string;
  d: string;
  ch: string;
  n: string;
  m: string;
  dd: string;
}

export interface CollectionView {
  id: string;
  name: string;
  code: string;
  status: string;
  createdDate: string;
}

export interface CollectionFeeReportView {
  studentData: string;
  academicName: string;
  feeList: any;
  paidAmount: string;
  fineAmount: string;
  className: string;
  division: string;
  totalDiscount: any;
  totalAmount: any;
  modeofpay: string,
  receipt: string,
}

export interface CollectionListProps {
  orgId: string;
  session: any;
  academicId: string;
  classId: string;
  divisionId: string;
  studentId: string;
  studentIds: string;
  settings: any;
}

export interface CollectionPaidProps {
  orgId: string;
  session: any;
  studentId?: string | any;
  academicId?: string;
  classId?: string;
  divisionId?: string;
}

export interface FeePaidFormProps {
  studentId: string;
  selectedStatement: any;
  session: string;
  orgId: string;
  setSelectedStatement: any;
  handleClose: () => void;
  handleLoadApi: () => void;
  openReport: (selectedPaidIds: string) => void
  setIsWriteOff: any;
  settings: any;
  totalAmount: string | number | any;
}

export interface CollectionFormProps {
  orgId: string;
  collectionId: string;
  session: any;
  handleClose: () => void;
  handleLoadApi: () => void;
}

export interface DeletedReceiptsListProps {
  orgId: string;
  session: any;
  studentId: string;
  classId: string;
  divisionId: string;
  academicId: string;
}

export interface DeletedReceipts {
  i: string;
  a: string;
  sfc: string;
  r: string;
  pd: string;
  dd: string;
  db: string;
  re: string;
}
