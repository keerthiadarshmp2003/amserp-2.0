import EndpointClass from "../../BaseEndpoint";

class GetHomeWork extends EndpointClass {
  constructor(id: string) {
    super("/diary/homework/{{1}}", EndpointClass.METHODS.GET, false, [id]);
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

export default GetHomeWork;
