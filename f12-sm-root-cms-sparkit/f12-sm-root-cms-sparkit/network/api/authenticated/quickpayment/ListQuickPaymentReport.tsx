import EndpointClass from "../../BaseEndpoint";

class ListQuickPaymentReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  feeTypeId: string = "";
  subcategeoryId: string = "";
  classId: string = "";
  divisionId: string = "";

  constructor() {
    super(
      "/payment/students/quick-payment/report",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    feeTypeId: string,
    subcategeoryId: string,
    classId: string,
    divisionId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.feeTypeId = feeTypeId;
    this.subcategeoryId = subcategeoryId;
    this.classId = classId;
    this.divisionId = divisionId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      ci: this.classId,
      di: this.divisionId,
      sfc: this.subcategeoryId,
      fdi: this.feeTypeId,
    };

    return data;
  }
}

export default ListQuickPaymentReport;
