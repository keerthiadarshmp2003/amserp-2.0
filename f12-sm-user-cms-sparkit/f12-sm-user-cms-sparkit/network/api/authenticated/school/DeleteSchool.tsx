import EndpointClass from "../../../BaseEndpoint";

class DeleteSchool extends EndpointClass {
  constructor(org_id: any) {
    super(
      "/organization/cms/organization/{{1}}",
      EndpointClass.METHODS.DELETE,
      false,
      [org_id]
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

export default DeleteSchool;
