import EndpointClass from "../../BaseEndpoint";

class UpdateAllocation extends EndpointClass {
  orgId: string = "";
  feeCategory: string = "";
  subFeeCategory: string = "";
  feeFor: string = "";
  classId: string = "";
  division: string = "";
  students: string = "";

  constructor(id: string) {
    super("/payment/allocate-fee/{{1}}", EndpointClass.METHODS.PATCH, true, [
      id,
    ]);
  }

  input(
    orgId: string,
    feeCategory: string,
    subFeeCategory: string,
    feeFor: string,
    classId: string,
    division: string,
    students: string
  ) {
    this.orgId = orgId;
    this.feeCategory = feeCategory;
    this.subFeeCategory = subFeeCategory;
    this.feeFor = feeFor;
    this.classId = classId;
    this.division = division;
    this.students = students;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      fc: this.feeCategory,
      sfc: this.subFeeCategory,
      ff: this.feeFor,
      c: this.classId,
      d: this.division,
      s: this.students,
    };

    return data;
  }
}

export default UpdateAllocation;
