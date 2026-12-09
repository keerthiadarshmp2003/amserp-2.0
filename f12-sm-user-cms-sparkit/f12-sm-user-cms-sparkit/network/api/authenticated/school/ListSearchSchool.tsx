import EndpointClass from "../../../BaseEndpoint";

class ListSearchSchool extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  status: string = "";

  constructor() {
    super(
      "/organization/cms/organization/list",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(limit: number, pageNumber: number, search: string, status: string) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.status = status;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      limit: this.limit,
      pageNumber: this.pageNumber - 1,
      search: this.search,
      status: this.status,
    };

    return data;
  }
}

export default ListSearchSchool;
