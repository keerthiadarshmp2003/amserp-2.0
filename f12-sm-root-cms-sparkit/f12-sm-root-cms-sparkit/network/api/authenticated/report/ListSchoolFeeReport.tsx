import EndpointClass from "../../BaseEndpoint";

class ListSchoolFeeReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  startDate: string = "";
  endDate: string = "";

  constructor() {
    super("/report/school-fee-register", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    startDate: string,
    endDate: string,
    orgId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.orgId = orgId;
    this.startDate = startDate;
    this.endDate = endDate;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      sd: this.startDate,
      ed: this.endDate,
    };

    return data;
  }
}

export default ListSchoolFeeReport;
