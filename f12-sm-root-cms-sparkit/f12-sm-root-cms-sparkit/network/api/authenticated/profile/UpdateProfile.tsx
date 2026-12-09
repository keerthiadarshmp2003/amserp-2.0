import EndpointClass from "../../BaseEndpoint";

class UpdateProfile extends EndpointClass {
  id: string = "";
  firstName: string = "";
  email: string = "";

  constructor(id: string) {
    super("/user/cms", EndpointClass.METHODS.PATCH, true, []);
  }

  input(firstName: string, email: string) {
    this.firstName = firstName;
    this.email = email;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      firstName: this.firstName,
      email: this.email,
    };

    return data;
  }
}

export default UpdateProfile;
