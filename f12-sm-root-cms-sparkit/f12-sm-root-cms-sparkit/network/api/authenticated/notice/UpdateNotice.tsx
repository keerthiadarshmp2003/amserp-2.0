import EndpointClass from "../../BaseEndpoint";

class UpdateNotice extends EndpointClass {
  orgId: string = "";
  message: string = "";
  severity: string = "";
  classId: string = "";
  divisionId: string = "";
  isStatus: boolean = false;
  isPublic: boolean = false;

  constructor(id: string) {
    super("/diary/notice/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    orgId: string,
    message: string,
    severity: string,
    isStatus: boolean,
    isPublic: boolean,
    classId: string,
    divisionId: string
  ) {
    this.orgId = orgId;
    this.message = message;
    this.severity = severity;
    this.isStatus = isStatus;
    this.isPublic = isPublic;
    this.classId = classId;
    this.divisionId = divisionId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      m: this.message,
      p: this.severity,
      ia: this.isStatus,
      ip: this.isPublic,
      ci: this.classId,
      di: this.divisionId,
    };

    return data;
  }
}

export default UpdateNotice;
