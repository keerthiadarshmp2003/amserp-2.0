import EndpointClass from "../../BaseEndpoint";

class DivisionWiseFeeReport extends EndpointClass {
  classId: string = "";
  divisionId: string = "";

  constructor() {
    super("/report/batch-wise", EndpointClass.METHODS.GET, true, []);
  }

  input(classId: string, divisionId: string) {
    this.classId = classId;
    this.divisionId = divisionId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      ci: this.classId,
      di: this.divisionId,
    };

    return data;
  }
}

export default DivisionWiseFeeReport;
