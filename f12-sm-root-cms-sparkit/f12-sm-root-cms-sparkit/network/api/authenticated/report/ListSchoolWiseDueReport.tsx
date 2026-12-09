import EndpointClass from "../../BaseEndpoint";

class ListSchoolWiseDueReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  date: string = "";

  constructor() {
    super("/report/school-wise-due", EndpointClass.METHODS.GET, true, []);
  }

  input(limit: number, pageNumber: number, date: string, orgId: string) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.orgId = orgId;
    this.date = date;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      d: this.date,
    };

    return data;
  }
}

export default ListSchoolWiseDueReport;
