import EndpointClass from "../../BaseEndpoint";

class UpdateFinance extends EndpointClass {
  message: string = "";

  constructor(id: string) {
    super("/student/withdraw/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(message: string) {
    this.message = message;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      n: this.message,
    };

    return data;
  }
}

export default UpdateFinance;
