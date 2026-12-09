import EndpointClass from "../../BaseEndpoint";

class CreateSubCategory extends EndpointClass {
  orgId: string = "";
  name: string = "";
  amount: string = "";
  feeType: string = "";
  feeCategoryId: string = "";
  dates: any = [];

  constructor() {
    super("/payment/fee-category", EndpointClass.METHODS.POST, true, []);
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

export default CreateSubCategory;
