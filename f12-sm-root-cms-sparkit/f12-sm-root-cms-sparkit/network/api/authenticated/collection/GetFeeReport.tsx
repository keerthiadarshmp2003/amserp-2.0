import EndpointClass from "../../BaseEndpoint";

class GetFeeReport extends EndpointClass {
  id: string = "";
  studentId: string = "";

  constructor() {
    super("/payment/generate/report", EndpointClass.METHODS.GET, true, []);
  }

  input(id: string, studentId: string) {
    this.id = id;
    this.studentId = studentId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      i: this.id,
      si: this.studentId,
    };

    return data;
  }
}

export default GetFeeReport;
