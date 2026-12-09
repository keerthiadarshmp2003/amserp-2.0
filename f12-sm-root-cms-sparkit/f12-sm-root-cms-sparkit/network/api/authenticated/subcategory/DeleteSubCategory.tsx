import EndpointClass from "../../BaseEndpoint";

class DeleteSubCategory extends EndpointClass {
  constructor(id: any) {
    super(
      "/payment/delete-fee-category/{{1}}",
      EndpointClass.METHODS.DELETE,
      false,
      [id]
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

export default DeleteSubCategory;
