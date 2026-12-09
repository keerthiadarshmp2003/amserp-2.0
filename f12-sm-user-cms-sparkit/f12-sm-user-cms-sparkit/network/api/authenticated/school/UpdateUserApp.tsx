import EndpointClass from "../../../BaseEndpoint";

class UpdateUserApp extends EndpointClass {
  constructor(organisation_id: string) {
    super(
      "/organization/cms/organization/hide/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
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

export default UpdateUserApp;
