import EndpointClass from "../../BaseEndpoint";

class UpdateFeeWaiver extends EndpointClass {
  orgId: string = "";
  feecategoryId: string = "";
  subfeecategoryId: string = "";
  edId: string = "";
  categoryGender: string = "";
  category: string = "";
  gender: string = "";
  deductionType: string = "";
  deductionAmount: string = "";
 // group?: string = "";

  constructor(id: string) {
    super("/fee-waiver/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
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
    deductionAmount: string,
  //  group: string,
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
  //  this.group = group;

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
   //   g: this.group
    };

    return data;
  }
}

export default UpdateFeeWaiver;
