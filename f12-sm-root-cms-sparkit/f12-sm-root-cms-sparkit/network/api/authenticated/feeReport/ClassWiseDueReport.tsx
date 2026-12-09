import EndpointClass from "../../BaseEndpoint";

class ClassWiseDueFeeReport extends EndpointClass {
  classId: string = "";

  constructor() {
    super("/report/course-wise/due", EndpointClass.METHODS.GET, true, []);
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

export default ClassWiseDueFeeReport;
