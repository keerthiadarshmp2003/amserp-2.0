import EndpointClass from "../../BaseEndpoint";

class CreateAcademic extends EndpointClass {
  orgId: string = "";
  name: string = "";
  startDate: string = "";
  endDate: string = "";
  isStatus: string = "";

  constructor() {
    super("/academics", EndpointClass.METHODS.POST, true, []);
  }

  input(
    orgId: string,
    name: string,
    startDate: string,
    endDate: string,
    isStatus: string
  ) {
    this.orgId = orgId;
    this.name = name;
    this.startDate = startDate;
    this.endDate = endDate;
    this.isStatus = isStatus;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
      sd: this.startDate,
      ed: this.endDate,
      i: this.isStatus,
    };

    return data;
  }
}

export default CreateAcademic;
