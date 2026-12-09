import EndpointClass from "../../../BaseEndpoint";

class CreateStaff extends EndpointClass {
  orgId: string = "";
  firstName: string = "";
  phoneNumber: string = "";
  role: string = "";
  email: string = "";
  address: string = "";

  constructor() {
    super(
      "/organization/cms/organization/member",
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(
    orgId: string,
    firstName: string,
    phoneNumber: string,
    role: string,
    email: string,
    address: string
  ) {
    this.orgId = orgId;
    this.firstName = firstName;
    this.phoneNumber = phoneNumber;
    this.role = role;
    this.email = email;
    this.address = address;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      fn: this.firstName,
      pn: this.phoneNumber,
      r: this.role,
      e: this.email,
      a: this.address,
    };

    return data;
  }
}

export default CreateStaff;
