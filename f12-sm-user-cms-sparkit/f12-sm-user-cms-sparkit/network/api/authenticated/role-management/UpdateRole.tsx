import EndpointClass from "../../../BaseEndpoint";

class UpdateRole extends EndpointClass {
  name: string = "";
  reference: string = "";
  status: boolean = false;

  constructor(id: string) {
    super(
      "/user/cms/role/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(
    name: string, reference: string, status: boolean
  ) {
    this.name = name;
    this.reference = reference;
    this.status = status;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      n: this.name,
      r: this.reference,
      ia: this.status,
    };

    return data;
  }
}

export default UpdateRole;
