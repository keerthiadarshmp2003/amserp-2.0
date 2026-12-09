import EndpointClass from "../../BaseEndpoint";

class SchoolWiseDueFeeReport extends EndpointClass {
  constructor() {
    super("/report/school-wise/due", EndpointClass.METHODS.GET, false, []);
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

export default SchoolWiseDueFeeReport;
