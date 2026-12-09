import EndpointClass from "../../BaseEndpoint";

class ListSearchSubject extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  isActive?: boolean = false;

  constructor() {
    super("/subject", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    isActive?: boolean
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.isActive = isActive;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      ia: this.isActive,
    };

    return data;
  }
}

export default ListSearchSubject;
