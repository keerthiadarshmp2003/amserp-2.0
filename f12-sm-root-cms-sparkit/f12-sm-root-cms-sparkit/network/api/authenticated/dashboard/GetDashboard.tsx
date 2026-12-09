import EndpointClass from "../../BaseEndpoint";

class GetDashboard extends EndpointClass {
  constructor(isTeacher: boolean) {
    super(
      isTeacher ? "/spark-sm/cms/teacher-dashboard" : "/spark-sm/cms/dashboard",
      EndpointClass.METHODS.GET,
      false,
      []
    );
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

export default GetDashboard;
