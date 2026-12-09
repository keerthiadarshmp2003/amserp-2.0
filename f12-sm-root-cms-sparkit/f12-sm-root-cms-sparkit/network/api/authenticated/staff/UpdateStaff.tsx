import EndpointClass from "../../BaseEndpoint";

class UpdateStaff extends EndpointClass {
  orgId: string = "";
  firstName: string = "";
  phoneNumber: string = "";
  role: string = "";
  email: string = "";
  address: string = "";

  constructor(id: string) {
    super(
      "/organization/cms/organization/member/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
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

export default UpdateStaff;
