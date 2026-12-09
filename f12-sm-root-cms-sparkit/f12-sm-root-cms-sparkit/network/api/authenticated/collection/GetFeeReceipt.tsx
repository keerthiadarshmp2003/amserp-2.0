import EndpointClass from "../../BaseEndpoint";

class GetFeeReceipt extends EndpointClass {
  id: string = "";

  constructor() {
    super(
      "/payment/fee-collection/receipt",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(id: string) {
    this.id = id;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      i: "",
    };

    return data;
  }
}

export default GetFeeReceipt;
