import EndpointClass from "../../BaseEndpoint";

class CreateFine extends EndpointClass {
  categoryId: string = "";
  subcategory: string = "";
  type: string = "";
  amount: string = "";
  fineType: string = "";
  fineIncremental: string = "";
  day: string = "";
  increamentalAmount: string = "";

  constructor() {
    super(
      "/payment/fee-category/add-fine",
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(
    categoryId: string,
    subcategory: string,
    type: string,
    amount: string,
    fineType: string,
    fineIncremental: string,
    day: string,
    increamentalAmount: string
  ) {
    this.categoryId = categoryId;
    this.subcategory = subcategory;
    this.type = type;
    this.amount = amount;
    this.fineType = fineType;
    this.fineIncremental = fineIncremental;
    this.day = day;
    this.increamentalAmount = increamentalAmount;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      i: this.subcategory,
      t: this.type,
      fa: this.amount,
      ft: this.fineType,
      fii: this.fineIncremental,
      d: Number(this.day),
      mfa: Number(this.increamentalAmount),
    };

    return data;
  }
}

export default CreateFine;
