import EndpointClass from "../../BaseEndpoint";

class CreateShuffle extends EndpointClass {
  orgId: string = "";
  fromClass: string = "";
  fromDivision: string = "";
  toDivision: string = "";
  studentIds: string = "";

  constructor() {
    super("/student/shuffle/students", EndpointClass.METHODS.POST, true, []);
  }

  input(
    orgId: string,
    fromClass: string,
    fromDivision: string,
    toDivision: string,
    studentIds: string
  ) {
    this.orgId = orgId;
    this.fromClass = fromClass;
    this.fromDivision = fromDivision;
    this.toDivision = toDivision;
    this.studentIds = studentIds;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      fc: this.fromClass,
      fd: this.fromDivision,
      ai: "",
      sid: this.studentIds,
      tc: this.fromClass,
      td: this.toDivision,
    };

    return data;
  }
}

export default CreateShuffle;
