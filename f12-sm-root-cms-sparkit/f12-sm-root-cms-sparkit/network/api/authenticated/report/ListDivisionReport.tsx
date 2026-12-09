import EndpointClass from "../../BaseEndpoint";

class ListClassReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  classId: string = "";
  divisionId: string = "";

  constructor() {
    super("/report/class-wise", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    classId: string,
    divisionId: string,
    orgId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.orgId = orgId;
    this.classId = classId;
    this.divisionId = divisionId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      ci: this.classId,
      di: this.divisionId,
    };

    return data;
  }
}

export default ListClassReport;
