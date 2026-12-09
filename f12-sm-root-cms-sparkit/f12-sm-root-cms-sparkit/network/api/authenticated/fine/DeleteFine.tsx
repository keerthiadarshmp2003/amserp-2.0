import EndpointClass from "../../BaseEndpoint";

class DeleteFine extends EndpointClass {
  constructor(contact_id: any) {
    super(
      "/payment/fee-category/fine/delete/{{1}}",
      EndpointClass.METHODS.DELETE,
      false,
      [contact_id]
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

export default DeleteFine;
