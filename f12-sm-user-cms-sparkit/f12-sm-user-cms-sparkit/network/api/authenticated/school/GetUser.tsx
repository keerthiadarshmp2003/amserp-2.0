import EndpointClass from "../../../BaseEndpoint";

class GetUser extends EndpointClass {
  phoneNumber: string = "";

  constructor() {
    super(
      "/organization/cms/organization/check/user",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(phoneNumber: string) {
    this.phoneNumber = phoneNumber;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      phoneNumber: this.phoneNumber,
    };

    return data;
  }
}

export default GetUser;
