import EndpointClass from "../../BaseEndpoint";

class UpdateCategory extends EndpointClass {
  orgId: string = "";
  name: string = "";
  amount: string = "";
  feeType: string = "";
  feeCategoryId: string = "";
  dates: any = [];

  constructor(id: string) {
    super("/payment/fee-category/{{1}}", EndpointClass.METHODS.PATCH, true, [
      id,
    ]);
  }

  input(
    orgId: string,
    name: string,
    amount: string,
    feeType: string,
    feeCategoryId: string,
    dates: any
  ) {
    this.orgId = orgId;
    this.name = name;
    this.amount = amount;
    this.feeType = feeType;
    this.feeCategoryId = feeCategoryId;
    this.dates = dates;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      n: this.name,
      a: this.amount,
      ft: this.feeType,
      fci: this.feeCategoryId,
      da: this.dates,
    };

    return data;
  }
}

export default UpdateCategory;
