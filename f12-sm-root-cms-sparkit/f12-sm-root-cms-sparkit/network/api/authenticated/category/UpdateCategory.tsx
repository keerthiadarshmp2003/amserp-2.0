import EndpointClass from "../../BaseEndpoint";

class UpdateCategory extends EndpointClass {
  orgId: string = "";
  name: string = "";
  receiptNumberPrefix: string = "";
  description: string = "";
  group?: string = "";

  constructor(id: string) {
    super("/payment/fee-category/{{1}}", EndpointClass.METHODS.PATCH, true, [
      id,
    ]);
  }

  input(
    orgId: string,
    name: string,
    receiptNumberPrefix: string,
    description: string,
    group?: string,
  ) {
    this.orgId = orgId;
    this.name = name;
    this.receiptNumberPrefix = receiptNumberPrefix;
    this.description = description;
    this.group = group;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
      rnp: this.receiptNumberPrefix,
      d: this.description,
      g: this.group,
    };

    return data;
  }
}

export default UpdateCategory;
