import EndpointClass from "../../BaseEndpoint";

class ListSearchStudentClassWork extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  studentId: string = "";
  divisionId: string = "";
  orgId: string = "";

  constructor() {
    super("/student/classwork/list", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    orgId: string,
    studentId: string,
    divisionId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.studentId = studentId;
    this.divisionId = divisionId;
    this.orgId = orgId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      si: this.studentId,
      di: this.divisionId,
      oi: this.orgId,
    };

    return data;
  }
}

export default ListSearchStudentClassWork;
