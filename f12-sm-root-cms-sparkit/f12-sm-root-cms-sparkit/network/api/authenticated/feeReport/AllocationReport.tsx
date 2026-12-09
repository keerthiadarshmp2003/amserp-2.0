import EndpointClass from "../../BaseEndpoint";

class FeeAllocationReport extends EndpointClass {
  classId: string = "";
  type: number = 0;
  subFeeCategory: string = "";
  divisionId: string = "";
  studentId: string = "";

  constructor() {
    super(
      "/payment/fee-allocation/report",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    classId?: string,
    type?: number,
    subFeeCategory?: string,
    divisionId?: string,
    studentId?: string
  ) {
    this.classId = classId ?? "";
    this.type = type ?? 0;
    this.divisionId = divisionId ?? "";
    this.subFeeCategory = subFeeCategory ?? "";
    this.studentId = studentId ?? "";

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      ci: this.classId,
      t: this.type,
      sfc: this.subFeeCategory,
      di: this.divisionId,
      si: this.studentId,
    };

    return data;
  }
}

export default FeeAllocationReport;
