import EndpointClass from "../../BaseEndpoint";

class LinkTeacherSubject extends EndpointClass {
  orgId: string = "";
  studentId: string = "";

  constructor(id: string) {
    super(
      "/class/batch/edit-linked-subject-teacher/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(orgId: string, studentId: string) {
    this.orgId = orgId;
    this.studentId = studentId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      si: this.studentId,
    };

    return data;
  }
}

export default LinkTeacherSubject;
