import EndpointClass from "../../../BaseEndpoint";

class UpdateSocial extends EndpointClass {
  orgId: string = "";
  name: string = "";
  code: string = "";
  isStatus: string = "";
 // group?: string = "";

  constructor(type: string, id: string) {
    super(
      type === "feewaiver"
        ? `/school/fee-waiver-category/{{1}}`
        : `/school/${type}/{{1}}`,
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(orgId: string, name: string,) {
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
    //  g: this.group,
    };

    return data;
  }
}

export default UpdateSocial;
