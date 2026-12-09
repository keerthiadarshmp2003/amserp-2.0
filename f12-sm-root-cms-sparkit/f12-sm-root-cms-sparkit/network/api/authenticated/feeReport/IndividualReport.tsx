import EndpointClass from "../../BaseEndpoint";

class IndividualStudentReport extends EndpointClass {
  studentId: string = "";

  constructor() {
    super("/report/individual-student", EndpointClass.METHODS.GET, true, []);
  }

  input(studentId: string) {
    this.studentId = studentId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      si: this.studentId,
    };

    return data;
  }
}

export default IndividualStudentReport;
