import EndpointClass from "../../BaseEndpoint";

class CreateSubject extends EndpointClass {
  orgId: string = "";
  name: string = "";
  code: string = "";
  isStatus: string = "";

  constructor() {
    super("/subject", EndpointClass.METHODS.POST, true, []);
  }

  input(orgId: string, name: string, code: string, isStatus: string) {
    this.orgId = orgId;
    this.name = name;
    this.code = code;
    this.isStatus = isStatus;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
      c: this.code,
      ia: this.isStatus,
    };

    return data;
  }
}

export default CreateSubject;
