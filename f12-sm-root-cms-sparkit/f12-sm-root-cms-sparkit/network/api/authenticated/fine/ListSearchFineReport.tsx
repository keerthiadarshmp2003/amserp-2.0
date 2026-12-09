import EndpointClass from "../../BaseEndpoint";

class ListSearchFineReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  categoryId: string = "";

  constructor() {
    super(
      "/payment/fee-category/fine/list",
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
    categoryId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.categoryId = categoryId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      fci: this.categoryId,
    };

    return data;
  }
}

export default ListSearchFineReport;
