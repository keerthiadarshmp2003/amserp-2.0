import EndpointClass from "../../../BaseEndpoint";

class GetStaff extends EndpointClass {
  constructor(userId: string, id: string) {
    super(
      "/organization/cms/organization/member/{{1}}/{{2}}",
      EndpointClass.METHODS.GET,
      false,
      [userId, id]
    );
  }

  input() {
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {};

    return data;
  }
}

export default GetStaff;
