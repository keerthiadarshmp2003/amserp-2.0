import EndpointClass from "../../BaseEndpoint";

class GetOnboardingExport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  studentIds: string = "";
  classId: string = "";
  divisionId: string = "";
  studentFields: string = "";

  constructor() {
    super("/student/export/students", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    studentIds: string,
    classId: string,
    divisionId: string,
    studentFields: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.studentIds = studentIds;
    this.classId = classId;
    this.divisionId = divisionId;
    this.studentFields = studentFields;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: 0,
      // s: this.studentIds,
      ci: this.classId,
      di: this.divisionId,
      f: `uniqueId, ${this.studentFields}`,
    };

    return data;
  }
}

export default GetOnboardingExport;
