import EndpointClass from "@/network/api/BaseEndpoint";

class ModulesList extends EndpointClass {
  constructor(roleId: any) {
    super(
      "/user/cms/role/organization/module/list",
      EndpointClass.METHODS.GET,
      false,
      []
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

export default ModulesList;
