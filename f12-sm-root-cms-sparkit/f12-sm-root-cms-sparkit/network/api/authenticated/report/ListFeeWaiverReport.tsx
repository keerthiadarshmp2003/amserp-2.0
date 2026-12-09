import EndpointClass from "../../BaseEndpoint";

class ListFeeWaiverReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  orgId: string = "";
  feeWaiverId: string = "";
  feeCategoryId: string = "";
  subfeeCategoryId: string = "";

  constructor() {
    super("/report/fee-waiver", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    feeWaiverId: string,
    feeCategoryId: string,
    subfeeCategoryId: string,
    orgId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.feeWaiverId = feeWaiverId;
    this.feeCategoryId = feeCategoryId;
    this.subfeeCategoryId = subfeeCategoryId;
    this.orgId = orgId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      fwc: this.feeWaiverId,
      fc: this.feeCategoryId,
      sfc: this.subfeeCategoryId,
    };

    return data;
  }
}

export default ListFeeWaiverReport;
