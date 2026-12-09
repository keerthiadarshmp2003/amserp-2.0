import EndpointClass from "../../BaseEndpoint";

class CreatePayment extends EndpointClass {
  modeOfPayment: string = "";
  remark: string = "";
  bankName: string = "";
  cheque: string = "";
  chequeDate: string = "";
  referenceId: string = "";
  paymentDate: string = "";
  studentId: string = "";
  receiptNo: string = "";
  data: any = [];

  constructor(isOnline: boolean) {
    super(
      `${isOnline ? "/payment/add-payment" : "/payment/fee-collection-save"}`,
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(
    modeOfPayment: string,
    remark: string,
    studentId: string,
    bankName: string,
    cheque: string,
    chequeDate: string,
    referenceId: string,
    paymentDate: string,
    receiptNo: string,
    data: any
  ) {
    this.modeOfPayment = modeOfPayment;
    this.remark = remark;
    this.studentId = studentId;
    this.bankName = bankName;
    this.cheque = cheque;
    this.chequeDate = chequeDate;
    this.referenceId = referenceId;
    this.paymentDate = paymentDate;
    this.receiptNo = receiptNo;
    this.data = data;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      m: this.modeOfPayment,
      n: this.remark,
      si: this.studentId,
      bn: this.bankName,
      ch: this.cheque,
      cd: this.chequeDate,
      ri: this.referenceId,
      pd: this.paymentDate,
      r: this.receiptNo,
      d: this.data,
    };

    return data;
  }
}

export default CreatePayment;
