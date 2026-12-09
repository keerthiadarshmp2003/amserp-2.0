import EndpointClass from "../../BaseEndpoint";

class EditAttendance extends EndpointClass {
  remark: string = "";
  late: string = "";
  present: string = "";

  constructor(id: string) {
    super("/student/attendance/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(remark: string, late: string, present: string) {
    this.remark = remark;
    this.late = late;
    this.present = present;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      r: this.remark,
      il: this.late,
      ip: this.present,
    };

    return data;
  }
}

export default EditAttendance;
