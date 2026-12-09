import EndpointClass from "../../BaseEndpoint";

class UpdateAcademic extends EndpointClass {
  orgId: string = "";
  name: string = "";
  startDate: string = "";
  endDate: string = "";
  status: string = "";

  constructor(id: string) {
    super("/academics/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    orgId: string,
    name: string,
    startDate: string,
    endDate: string,
    status: string
  ) {
    this.orgId = orgId;
    this.name = name;
    this.startDate = startDate;
    this.endDate = endDate;
    this.status = status;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
      sd: this.startDate,
      ed: this.endDate,
      ia: this.status,
    };

    return data;
  }
}

export default UpdateAcademic;
