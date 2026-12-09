import EndpointClass from "../../../BaseEndpoint";

class DeleteSocial extends EndpointClass {
  constructor(type: string, id: string) {
    super(
      type === "feewaiver"
        ? `/school/fee-waiver-category/{{1}}`
        : `/school/${type}/{{1}}`,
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

export default DeleteSocial;
