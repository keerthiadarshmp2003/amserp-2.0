import EndpointClass from "../../BaseEndpoint";

class MarkAttendance extends EndpointClass {
  classId: string = "";
  divisionId: string = "";
  date: string = "";
  students: any = [];

  constructor() {
    super("/student/attendance", EndpointClass.METHODS.POST, true, []);
  }

  input(classId: string, divisionId: string, date: string, students: any) {
    this.classId = classId;
    this.divisionId = divisionId;
    this.date = date;
    this.students = students;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      ci: this.classId,
      di: this.divisionId,
      d: this.date,
      s: this.students,
    };

    return data;
  }
}

export default MarkAttendance;
