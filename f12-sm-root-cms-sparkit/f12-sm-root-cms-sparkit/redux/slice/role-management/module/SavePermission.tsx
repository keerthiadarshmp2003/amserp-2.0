import EndpointClass from "@/network/api/BaseEndpoint";

class SavePermission extends EndpointClass {
  roleId: string = "";
  modName: string = "";
  references: string = ""; /// send reference joint with ','
  constructor() {
    super(
      "/user/cms/role/organization/module/permission",
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(roleId: string, modName: string, references: string) {
    this.roleId = roleId;
    this.modName = modName;
    this.references = references;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      i: this.roleId,
      m: this.modName,
      p: this.references,
    };

    return data;
  }
}

export default SavePermission;

// {
//   "i": "d9154608-e202-4048-91ce-ef0995022d23",
//   "m": "Organization",
//   "p": "CLASS_MANAGE,SUBJECT_MANAGE,STUDENT_MANAGE"
// }
