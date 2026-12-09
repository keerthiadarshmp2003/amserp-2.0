import EndpointClass from "../../BaseEndpoint";

class ListClassDueReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  classId: string = "";

  constructor() {
    super("/report/course-wise-due", EndpointClass.METHODS.GET, true, []);
  }

  input(limit: number, pageNumber: number, classId: string, orgId: string) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.orgId = orgId;
    this.classId = classId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      ci: this.classId,
    };

    return data;
  }
}

export default ListClassDueReport;
