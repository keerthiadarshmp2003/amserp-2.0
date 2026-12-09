import EndpointClass from "@/network/api/BaseEndpoint";

class PermissionList extends EndpointClass {
    name: string = "";
  constructor(roleId: any) {
    super(
      "/user/cms/role/organization/module/permission/{{1}}",
      EndpointClass.METHODS.GET,
      true,
      [roleId]
    );
  }

  input(name: string) {
    this.name = name;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
        m: this.name
    };

    return data;
  }
}

export default PermissionList;
