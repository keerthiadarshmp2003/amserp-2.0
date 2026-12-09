import EndpointClass from "../../../BaseEndpoint";

class ListSearchStaff extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  status: string = "";
  role: string = "";
  t: string = "";

  constructor() {
    super(
      "/organization/cms/organization/member/list",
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
    status: string,
    role: string,
    t: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.status = status;
    this.role = role;
    this.t = t;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    if (this.search) {
      return {
        l: this.limit,
        pn: this.pageNumber - 1,
        af: `{"firstName":"${this.search}"}`,
        oi: this.orgId,
        s: this.status,
        r: this.role,
        t: this.t,
      };
    } else {
      return {
        l: this.limit,
        pn: this.pageNumber - 1,
        af: "",
        oi: this.orgId,
        s: this.status,
        r: this.role,
        t: this.t,
      };
    }
  }
}

export default ListSearchStaff;
