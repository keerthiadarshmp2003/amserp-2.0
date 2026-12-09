import EndpointClass from "../../BaseEndpoint";

class LinkTeacher extends EndpointClass {
  orgId: string = "";
  classId: string = "";
  teacherId: string = "";

  constructor(id: string) {
    super(
      "/class/batch/link-teacher/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(orgId: string, classId: string, teacherId: string) {
    this.orgId = orgId;
    this.classId = classId;
    this.teacherId = teacherId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      ci: this.classId,
      ti: this.teacherId,
    };

    return data;
  }
}

export default LinkTeacher;
