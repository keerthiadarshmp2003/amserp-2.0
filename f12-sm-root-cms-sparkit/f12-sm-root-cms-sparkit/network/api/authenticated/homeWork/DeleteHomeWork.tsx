import EndpointClass from "../../BaseEndpoint";

class DeleteHomeWork extends EndpointClass {
  constructor(contact_id: any) {
    super("/diary/homework/{{1}}", EndpointClass.METHODS.DELETE, false, [
      contact_id,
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

export default DeleteHomeWork;
