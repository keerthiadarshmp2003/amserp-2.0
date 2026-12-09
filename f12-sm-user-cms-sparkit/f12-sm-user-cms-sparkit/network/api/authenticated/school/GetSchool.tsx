import EndpointClass from "../../../BaseEndpoint";

class GetSchool extends EndpointClass {
  constructor(organisation_id: string) {
    super(
      "/organization/cms/organization/view/{{1}}",
      EndpointClass.METHODS.GET,
      false,
      [organisation_id]
    );
  }

  input() {
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {};

    return data;
  }
}

export default GetSchool;
