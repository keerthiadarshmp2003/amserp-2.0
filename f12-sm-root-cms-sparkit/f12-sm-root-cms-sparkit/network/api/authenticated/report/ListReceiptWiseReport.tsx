import EndpointClass from "../../BaseEndpoint";

class ReceiptWiseReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  startDate: string = "";
  endDate: string = "";
  methodOfPay: string = "";

  constructor() {
    super("/report/receipt", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    startDate: string,
    endDate: string,
    methodOfPay: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.startDate = startDate;
    this.endDate = endDate;
    this.methodOfPay = methodOfPay;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      t: this.methodOfPay,
      sd: this.startDate,
      ed: this.endDate,
    };

    return data;
  }
}

export default ReceiptWiseReport;
