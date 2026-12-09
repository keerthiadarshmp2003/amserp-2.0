import EndpointClass from "../../../BaseEndpoint";

class UpdateStudentDivision extends EndpointClass {
  division: string = "";

  constructor(id: string) {
    super("/student/update-division/{{1}}", EndpointClass.METHODS.PATCH, true, [
      id,
    ]);
  }

  input(division: string) {
    this.division = division;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      d: this.division,
    };

    return data;
  }
}

export default UpdateStudentDivision;
