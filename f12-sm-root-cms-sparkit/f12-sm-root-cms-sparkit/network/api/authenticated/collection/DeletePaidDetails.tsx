import EndpointClass from "../../BaseEndpoint";

class DeletePaidDetails extends EndpointClass {
  remark: string = "";

  constructor(receipt_id: any, studentId: string) {
    super(
      "/payment/delete/receipt/{{1}}/{{2}}",
      EndpointClass.METHODS.PATCH,
      true,
      [receipt_id, studentId]
    );
  }

  input(remark: string) {
    this.remark = remark;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      re: this.remark,
    };

    return data;
  }
}

export default DeletePaidDetails;
