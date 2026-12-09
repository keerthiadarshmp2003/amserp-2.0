import EndpointClass from "../../BaseEndpoint";

class ListLinkedTeachers extends EndpointClass {
  limit: number = 0;

  input() {
    this.limit = 0;

    this.set_input = true;
  }

  constructor(id: string) {
    super(
      "/class/batch/linked-subject-teacher/{{1}}",
      EndpointClass.METHODS.GET,
      true,
      [id]
    );
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: string | any = "";

    return data;
  }
}

export default ListLinkedTeachers;
