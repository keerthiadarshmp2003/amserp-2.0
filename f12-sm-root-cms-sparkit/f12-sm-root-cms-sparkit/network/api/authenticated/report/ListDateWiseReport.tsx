import EndpointClass from "../../BaseEndpoint";

class ListDateWiseReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  date: string = "";
  modeOfPay: string = "";

  constructor() {
    super("/report/fee-paid", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    date: string,
    modeOfPay: string,
    orgId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.orgId = orgId;
    this.date = date;
    this.modeOfPay = modeOfPay;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      d: this.date,
      m: this.modeOfPay,
    };

    return data;
  }
}

export default ListDateWiseReport;
