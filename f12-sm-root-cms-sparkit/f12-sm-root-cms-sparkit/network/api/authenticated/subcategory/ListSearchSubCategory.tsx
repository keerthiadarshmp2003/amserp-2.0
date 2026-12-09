import EndpointClass from "../../BaseEndpoint";

class ListSearchSubCategory extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  categoryId: string = "";
  type?: string = ""; // sub

  constructor() {
    super("/payment/fee-category/list", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    categoryId: string,
    type?: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.categoryId = categoryId;
    this.type = type;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      fci: this.categoryId,
      t: this.type
    };

    return data;
  }
}

export default ListSearchSubCategory;
