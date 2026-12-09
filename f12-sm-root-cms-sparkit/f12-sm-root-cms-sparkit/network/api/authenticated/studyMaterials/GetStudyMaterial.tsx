import EndpointClass from "../../BaseEndpoint";

class GetStudyMaterial extends EndpointClass {
  constructor(id: string) {
    super("/diary/study-material/{{1}}", EndpointClass.METHODS.GET, false, [
      id,
    ]);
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

export default GetStudyMaterial;
