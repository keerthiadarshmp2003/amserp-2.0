import EndpointClass from "../../BaseEndpoint";

class ClassWiseFeeReport extends EndpointClass {
  classId: string = "";

  constructor() {
    super("/report/course-wise", EndpointClass.METHODS.GET, true, []);
  }

  input(classId: string) {
    this.classId = classId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      ci: this.classId,
    };

    return data;
  }
}

export default ClassWiseFeeReport;
