import EndpointClass from "../../BaseEndpoint";

class MakePayment extends EndpointClass {
  studentsId: any = [];
  date: string = "";
  subCategoryId: string = "";
  feeTypeId: string = "";
  classId: string = "";

  constructor() {
    super("/payment/quick-payment/save", EndpointClass.METHODS.POST, true, []);
  }

  input(
    studentsId: string,
    date: string,
    subCategoryId: string,
    feeTypeId: string,
    classId: string
  ) {
    this.studentsId = studentsId;
    this.date = date;
    this.subCategoryId = subCategoryId;
    this.feeTypeId = feeTypeId;
    this.classId = classId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      m: "cash",
      n: "",
      si: this.studentsId,
      pd: this.date,
      sfc: this.subCategoryId,
      fdi: this.feeTypeId,
      ci: this.classId,
    };

    return data;
  }
}

export default MakePayment;
