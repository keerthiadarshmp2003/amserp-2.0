import EndpointClass from "../../BaseEndpoint";

class GetStudent extends EndpointClass {
  type: string = "";
  constructor(id: string) {
    super("/student/{{1}}", EndpointClass.METHODS.GET, true, [id]);
  }

  input(type: string) {
    this.type = type;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
    };

    return data;
  }
}

export default GetStudent;
