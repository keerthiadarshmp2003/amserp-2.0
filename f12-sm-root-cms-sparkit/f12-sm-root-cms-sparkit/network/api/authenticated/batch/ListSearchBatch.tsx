import EndpointClass from "../../BaseEndpoint";

class ListSearchBatch extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  classId: string = "";

  constructor(isMain: boolean) {
    super(
      isMain ? "/class/division/list" : "/class/batch/list",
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
    classId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.classId = classId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      ci: this.classId,
    };

    return data;
  }
}

export default ListSearchBatch;
