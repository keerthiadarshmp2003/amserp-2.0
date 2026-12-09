import EndpointClass from "../../BaseEndpoint";

class ListSearchFeeWaiver extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  type: number = 0;
  subFeeCategoryId?: string;
  categoryId?: string;
  gender?: string;

  constructor() {
    super("/fee-waiver", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    type?: number,
    subFeeCategoryId?: string,
    categoryId?: string,
    gender?: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.type = type ?? 0;
    this.subFeeCategoryId = subFeeCategoryId;
    this.categoryId = categoryId;
    this.gender = gender;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      t: this.type,
      sfci: this.subFeeCategoryId,
      c: this.categoryId,
      g: this.gender
    };

    return data;
  }
}

export default ListSearchFeeWaiver;
