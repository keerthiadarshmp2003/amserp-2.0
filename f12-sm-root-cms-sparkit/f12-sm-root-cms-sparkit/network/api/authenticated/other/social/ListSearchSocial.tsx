import EndpointClass from "../../../BaseEndpoint";

class ListSearchSocial extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";

  constructor(type: string) {
    super(
      type === "feewaiver" ? `/school/fee-waiver-category` : `/school/${type}`,
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(limit: number, pageNumber: number, search: string, orgId: string) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit === 0 ? "" : this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
    };

    return data;
  }
}

export default ListSearchSocial;
