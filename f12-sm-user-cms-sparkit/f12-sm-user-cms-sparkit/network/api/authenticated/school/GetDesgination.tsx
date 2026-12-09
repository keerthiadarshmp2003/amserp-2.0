import EndpointClass from "../../../BaseEndpoint";

class GetDesgination extends EndpointClass {
  constructor() {
    super(
      "/organization/cms/organization/designation/list",
      EndpointClass.METHODS.GET,
      false,
      []
    );
  }

  input() {
    this.set_input = false;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {};

    return data;
  }
}

export default GetDesgination;
