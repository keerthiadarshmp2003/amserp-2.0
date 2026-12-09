import EndpointClass from "../../BaseEndpoint";

class GetSubject extends EndpointClass {
  constructor(id: string) {
    super("/subject/{{1}}", EndpointClass.METHODS.GET, false, [id]);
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

export default GetSubject;
