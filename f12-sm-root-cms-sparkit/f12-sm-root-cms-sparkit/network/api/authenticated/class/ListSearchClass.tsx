import EndpointClass from "../../BaseEndpoint";

class ListSearchClass extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  academicId: string = "";

  constructor() {
    super("/class", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    academicId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.academicId = academicId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      ai: this.academicId,
    };

    return data;
  }
}

export default ListSearchClass;
