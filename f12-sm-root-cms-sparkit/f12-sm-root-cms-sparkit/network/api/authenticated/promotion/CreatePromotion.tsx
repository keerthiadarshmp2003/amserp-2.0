import EndpointClass from "../../BaseEndpoint";

class CreatePromotion extends EndpointClass {
  orgId: string = "";
  fromClass: string = "";
  toClass: string = "";
  fromDivision: string = "";
  toDivision: string = "";
  academicId: string = "";
  studentIds: string = "";

  constructor() {
    super("/student/promote/students", EndpointClass.METHODS.POST, true, []);
  }

  input(
    orgId: string,
    fromClass: string,
    toClass: string,
    fromDivision: string,
    toDivision: string,
    academicId: string,
    studentIds: string
  ) {
    this.orgId = orgId;
    this.fromClass = fromClass;
    this.toClass = toClass;
    this.fromDivision = fromDivision;
    this.toDivision = toDivision;
    this.academicId = academicId;
    this.studentIds = studentIds;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      fc: this.fromClass,
      fd: this.fromDivision,
      ai: this.academicId,
      sid: this.studentIds,
      tc: this.toClass,
      td: this.toDivision,
    };

    return data;
  }
}

export default CreatePromotion;
