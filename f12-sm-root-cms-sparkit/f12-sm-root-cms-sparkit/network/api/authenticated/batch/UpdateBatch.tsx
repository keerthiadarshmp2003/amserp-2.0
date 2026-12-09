import EndpointClass from "../../BaseEndpoint";

class UpdateClass extends EndpointClass {
  orgId: string = "";
  classId: string = "";
  name: string = "";
  startDate: string = "";
  status: string = "";
  endDate: string = "";
  minNumberStudents: string = "";
  classTeacher: string = "";

  constructor(id: string) {
    super("/class/batch/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    orgId: string,
    classId: string,
    name: string,
    startDate: string,
    endDate: string,
    minNumberStudents: string,
    classTeacher: string,
    status: string
  ) {
    this.orgId = orgId;
    this.classId = classId;
    this.name = name;
    this.startDate = startDate;
    this.status = status;
    this.endDate = endDate;
    this.minNumberStudents = minNumberStudents;
    this.classTeacher = classTeacher;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      ci: this.classId,
      n: this.name,
      sd: this.startDate,
      ed: this.endDate,
      mns: this.minNumberStudents,
      ct: this.classTeacher,
      ia: this.status,
    };

    return data;
  }
}

export default UpdateClass;
