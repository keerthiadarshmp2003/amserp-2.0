import EndpointClass from "../../BaseEndpoint";

class DeleteSetting extends EndpointClass {
  constructor(orgId: any, id: string) {
    super(
      "/organization/cms/organization/settings/{{1}}/{{2}}",
      EndpointClass.METHODS.DELETE,
      false,
      [orgId, id]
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

export default DeleteSetting;
