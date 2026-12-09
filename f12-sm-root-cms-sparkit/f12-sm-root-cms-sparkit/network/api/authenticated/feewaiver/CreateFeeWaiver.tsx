import EndpointClass from "../../BaseEndpoint";

class CreateFeeWaiver extends EndpointClass {
  orgId: string = "";
  feecategoryId: string = "";
  subfeecategoryId: string = "";
  edId: string = "";
  categoryGender: string = "";
  category: string = "";
  gender: string = "";
  deductionType: string = "";
  deductionAmount: string = "";

  constructor() {
    super("/fee-waiver", EndpointClass.METHODS.POST, true, []);
  }

  input(
    orgId: string,
    feecategoryId: string,
    subfeecategoryId: string,
    edId: string,
    categoryGender: string,
    category: string,
    gender: string,
    deductionType: string,
    deductionAmount: string
  ) {
    this.orgId = orgId;
    this.feecategoryId = feecategoryId;
    this.subfeecategoryId = subfeecategoryId;
    this.edId = edId;
    this.categoryGender = categoryGender;
    this.category = category;
    this.gender = gender;
    this.deductionType = deductionType;
    this.deductionAmount = deductionAmount;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      fci: this.feecategoryId,
      sfci: this.subfeecategoryId,
      ed: this.edId,
      cg: this.categoryGender,
      c: this.category,
      g: this.gender,
      dt: this.deductionType,
      da: this.deductionAmount,
    };

    return data;
  }
}

export default CreateFeeWaiver;
