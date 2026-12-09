import EndpointClass from "../../../BaseEndpoint";

class CreateSocial extends EndpointClass {
  orgId: string = "";
  name: string = "";
  code: string = "";
  isStatus: string = "";
 // group?: string = "";

  constructor(type: string) {
    super(
      type === "feewaiver" ? `/school/fee-waiver-category` : `/school/${type}`,
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(orgId: string, name: string, group?: string) {
    this.orgId = orgId;
    this.name = name;
   // this.group = group;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
    //  g: this.group
    };

    return data;
  }
}

export default CreateSocial;
