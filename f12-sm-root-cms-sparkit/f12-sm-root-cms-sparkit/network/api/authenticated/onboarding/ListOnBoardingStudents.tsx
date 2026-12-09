import EndpointClass from "../../BaseEndpoint";

class ListOnBoardingStudents extends EndpointClass {
  isImported: boolean = false;

  input(isImported: boolean) {
    this.isImported = isImported;

    this.set_input = true;
  }

  constructor(id: string) {
    super("/student/import/students/{{1}}", EndpointClass.METHODS.GET, true, [
      id,
    ]);
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      isImported: this.isImported,
    };

    return data;
  }
}

export default ListOnBoardingStudents;
