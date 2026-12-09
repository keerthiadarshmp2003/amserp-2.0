import EndpointClass from "../../BaseEndpoint";

class EmployeeReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  constructor() {
    super("/report/employee", EndpointClass.METHODS.GET, false, []);
  }

  input(limit: any, pageNumber: any) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
    };

    return data;
  }
}

export default EmployeeReport;
