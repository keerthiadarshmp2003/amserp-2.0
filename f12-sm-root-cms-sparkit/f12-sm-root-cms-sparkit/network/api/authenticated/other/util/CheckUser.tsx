import EndpointClass from "@/network/api/BaseEndpoint";

class CheckUserPhoneNumber extends EndpointClass {
  mobile: string = "";

  constructor() {
    super(
      `/organization/cms/organization/check/user`,
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(mobile: string) {
    this.mobile = mobile;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      m: this.mobile,
    };

    return data;
  }
}

export default CheckUserPhoneNumber;

